//! Deterministic projection of a documentary review DAG. No execution or access inference.
use crate::{Result, invalid};
use serde::{Deserialize, Serialize};
use std::collections::{BTreeMap, BTreeSet};

#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowNode {
    id: String,
    key: String,
    host_id: Option<String>,
    requirements: Vec<String>,
    revision_json: String,
    observed: bool,
    priority: u8,
}
#[derive(Deserialize)]
#[serde(deny_unknown_fields)]
pub struct WorkflowHistory {
    id: i64,
    host_id: Option<String>,
    marker: String,
    status: String,
    result: String,
}
#[derive(Serialize)]
struct Rank {
    bucket: u8,
    base: u8,
    unlocks: usize,
    score: usize,
    reason: String,
    order: usize,
}
#[derive(Serialize)]
struct WorkflowStep {
    id: String,
    marker: String,
    state: &'static str,
    waiting: Vec<String>,
    task_id: Option<i64>,
    previous_task_id: Option<i64>,
    rank: Rank,
}
#[derive(Serialize)]
pub struct WorkflowProjection {
    schema_version: u8,
    steps: Vec<WorkflowStep>,
}
fn terminal(state: &str) -> bool {
    matches!(state, "observed" | "completed" | "skipped")
}
fn state_for(status: &str, result: &str) -> &'static str {
    match status {
        "completed" if !result.trim().is_empty() => "completed",
        "skipped" if !result.trim().is_empty() => "skipped",
        "planned" => "planned",
        "in_progress" => "in_progress",
        _ => "inconclusive",
    }
}
// Preserve v1 JavaScript FNV-1a over UTF-16 code units; this is a change token, not a cryptographic digest.
fn signature(value: &str) -> String {
    let mut h = 2166136261u32;
    for c in value.encode_utf16() {
        h = (h ^ u32::from(c)).wrapping_mul(16777619);
    }
    format!("{h:08x}")
}
fn js_string(value: &str) -> Result<String> {
    serde_json::to_string(value).map_err(|_| invalid("Cannot serialize workflow value"))
}
fn valid_text(value: &str, max: usize) -> bool {
    !value.is_empty() && value.len() <= max && !value.contains('\0')
}

pub fn evaluate_workflow(
    nodes: Vec<WorkflowNode>,
    history: Vec<WorkflowHistory>,
) -> Result<WorkflowProjection> {
    if nodes.len() > 32768 || history.len() > 65536 {
        return Err(invalid("Workflow size limit exceeded"));
    }
    let mut byte_count = 0usize;
    let mut latest = BTreeMap::<(Option<String>, String), &WorkflowHistory>::new();
    let mut history_ids = BTreeSet::new();
    for h in &history {
        byte_count = byte_count
            .saturating_add(h.marker.len())
            .saturating_add(h.result.len());
        if byte_count > 64 * 1024 * 1024
            || h.id <= 0
            || !history_ids.insert(h.id)
            || !valid_text(&h.marker, 2048)
            || h.result.len() > 131072
        {
            return Err(invalid("Invalid workflow history"));
        }
        let Some((prefix, suffix)) = h.marker.rsplit_once(':') else {
            continue;
        };
        if !prefix.starts_with("[ARX-PIPELINE:v1:")
            || suffix.len() != 9
            || !suffix.ends_with(']')
            || !suffix.as_bytes()[..8].iter().all(|b| b.is_ascii_hexdigit())
        {
            continue;
        }
        let key = (h.host_id.clone(), prefix.to_owned());
        if latest.get(&key).map_or(true, |old| old.id < h.id) {
            latest.insert(key, h);
        }
    }
    let mut expanded_bytes = 0usize;
    let mut index = BTreeMap::<String, usize>::new();
    let mut result: Vec<WorkflowStep> = Vec::with_capacity(nodes.len());
    let mut by_task = BTreeMap::new();
    for h in &history {
        by_task.insert(h.id, h);
    }
    for node in &nodes {
        byte_count = byte_count
            .saturating_add(node.revision_json.len())
            .saturating_add(node.requirements.iter().map(String::len).sum::<usize>());
        if byte_count > 64 * 1024 * 1024
            || !valid_text(&node.id, 2048)
            || !valid_text(&node.key, 1024)
            || node.priority > 100
            || node.id
                != format!(
                    "{}:{}",
                    node.host_id.as_deref().unwrap_or("workspace"),
                    node.key
                )
            || index.contains_key(&node.id)
        {
            return Err(invalid("Invalid or oversized workflow node"));
        }
        // Validate JSON without reserializing: object field order is part of the legacy marker.
        serde_json::from_str::<serde_json::Value>(&node.revision_json)
            .map_err(|_| invalid("Invalid workflow revision"))?;
        expanded_bytes = expanded_bytes.saturating_add(node.revision_json.len());
        let mut waiting = Vec::new();
        let mut dependencies = Vec::new();
        let mut seen = BTreeSet::new();
        for id in &node.requirements {
            if !seen.insert(id) {
                return Err(invalid("Duplicate workflow prerequisite"));
            }
            let Some(&pos) = index.get(id) else {
                return Err(invalid("Missing or cyclic workflow prerequisite"));
            };
            let parent = &result[pos];
            if !terminal(parent.state) {
                waiting.push(id.clone());
            }
            if nodes[pos].observed {
                dependencies.push(format!(
                    "[{},{}]",
                    js_string(&parent.id)?,
                    js_string(parent.state)?
                ));
            } else {
                let task = parent.task_id.and_then(|id| by_task.get(&id).copied());
                let id = task
                    .map(|t| t.id.to_string())
                    .unwrap_or_else(|| "null".into());
                let outcome = match task {
                    Some(t) => js_string(&t.result)?,
                    None => "null".into(),
                };
                dependencies.push(format!(
                    "[{},{},{},{}]",
                    js_string(&parent.marker)?,
                    js_string(parent.state)?,
                    id,
                    outcome
                ));
            }
            expanded_bytes =
                expanded_bytes.saturating_add(dependencies.last().map(String::len).unwrap_or(0));
            if expanded_bytes > 64 * 1024 * 1024 {
                return Err(invalid("Expanded workflow exceeds processing limit"));
            }
        }
        if expanded_bytes > 64 * 1024 * 1024 {
            return Err(invalid("Expanded workflow exceeds processing limit"));
        }
        let revision = format!("[{},[{}]]", node.revision_json, dependencies.join(","));
        let prefix = format!("[ARX-PIPELINE:v1:{}", node.key);
        let marker = format!("{}:{}]", prefix, signature(&revision));
        let old = latest.get(&(node.host_id.clone(), prefix.clone())).copied();
        let task = old.filter(|h| h.marker == marker);
        let previous = old.filter(|h| h.marker != marker);
        let state = if node.observed {
            "observed"
        } else if !waiting.is_empty() {
            "blocked"
        } else if let Some(t) = task {
            state_for(&t.status, &t.result)
        } else if previous.is_some() {
            "stale"
        } else {
            "ready"
        };
        let bucket = match state {
            "in_progress" => 0,
            "stale" => 1,
            "inconclusive" => 2,
            "planned" => 3,
            _ => 4,
        };
        index.insert(node.id.clone(), result.len());
        result.push(WorkflowStep {
            id: node.id.clone(),
            marker,
            state,
            waiting,
            task_id: task.map(|t| t.id),
            previous_task_id: previous.map(|t| t.id),
            rank: Rank {
                bucket,
                base: node.priority,
                unlocks: 0,
                score: usize::from(node.priority),
                reason: String::new(),
                order: 0,
            },
        });
    }
    let mut counts = BTreeMap::<String, usize>::new();
    for step in &result {
        if step.state == "blocked" && step.waiting.len() == 1 {
            *counts.entry(step.waiting[0].clone()).or_default() += 1;
        }
    }
    for step in &mut result {
        let count = counts.get(&step.id).copied().unwrap_or(0);
        let bonus = (count * 4).min(12);
        let label = match step.state {
            "in_progress" => "Resume current review",
            "stale" => "Refresh outdated review",
            "inconclusive" => "Resolve inconclusive review",
            "planned" => "Resume planned review",
            _ => "Available review",
        };
        let unlock = if count == 0 {
            "No direct review unlocked".into()
        } else {
            format!(
                "Last prerequisite for {count} blocked review{} (+{bonus})",
                if count == 1 { "" } else { "s" }
            )
        };
        step.rank.unlocks = count;
        step.rank.score = usize::from(step.rank.base) + bonus;
        step.rank.reason = format!(
            "{label} · Information priority {} · {unlock}",
            step.rank.base
        );
    }
    let mut order: Vec<usize> = (0..result.len()).collect();
    order.sort_by(|&a, &b| {
        result[a]
            .rank
            .bucket
            .cmp(&result[b].rank.bucket)
            .then_with(|| result[b].rank.score.cmp(&result[a].rank.score))
            .then_with(|| result[a].id.cmp(&result[b].id))
    });
    for (rank, pos) in order.into_iter().enumerate() {
        result[pos].rank.order = rank;
    }
    Ok(WorkflowProjection {
        schema_version: 1,
        steps: result,
    })
}
