//! Explicitly reviewed report exports and investigation reference retrieval.
use super::{Result, Store, db, field, invalid, workspace};
use arx_contracts::WorkspaceId;
use rusqlite::{OptionalExtension, params};
use sha2::{Digest, Sha256};
use std::{
    fmt::Write as _,
    fs::{self, File, OpenOptions},
    io::Write as _,
    path::PathBuf,
};

impl Store {
    pub fn investigation_document(&self, w: WorkspaceId, id: i64) -> Result<Option<String>> {
        let c = self.connection()?;
        workspace(&c, w)?;
        let found: bool = c
            .query_row(
                "SELECT EXISTS(SELECT 1 FROM investigations WHERE workspace_id=?1 AND id=?2)",
                params![w.to_string(), id],
                |r| r.get(0),
            )
            .map_err(db)?;
        if !found {
            return Err(invalid("Investigation not found"));
        }
        c.query_row("SELECT body FROM investigation_references WHERE workspace_id=?1 AND investigation_id=?2", params![w.to_string(), id], |r| r.get(0)).optional().map_err(db)
    }

    pub fn export_reviewed_report(
        &self,
        w: WorkspaceId,
        title: &str,
        body: &str,
        format: &str,
    ) -> Result<arx_contracts::ReportExport> {
        let c = self.connection()?;
        workspace(&c, w)?;
        let title = field(title, 200, true)?;
        if body.trim().is_empty() || body.len() > 8 * 1024 * 1024 || body.contains('\0') {
            return Err(invalid("Report must contain text and be at most 8 MiB"));
        }
        let content = match format {
            "markdown" => body.to_owned(),
            "html" => render_html(&title, body),
            _ => return Err(invalid("Unsupported report format")),
        };
        let extension = if format == "html" { "html" } else { "md" };
        let dir = self
            .path
            .parent()
            .ok_or_else(|| invalid("Missing data directory"))?
            .join("exports");
        let mut builder = fs::DirBuilder::new();
        #[cfg(unix)]
        {
            use std::os::unix::fs::DirBuilderExt;
            builder.mode(0o700);
        }
        match builder.create(&dir) {
            Ok(()) => {}
            Err(e) if e.kind() == std::io::ErrorKind::AlreadyExists => {}
            Err(_) => return Err(invalid("Cannot create export directory")),
        }
        let meta =
            fs::symlink_metadata(&dir).map_err(|_| invalid("Cannot inspect export directory"))?;
        if !meta.is_dir() || meta.file_type().is_symlink() {
            return Err(invalid("Unsafe export directory"));
        }
        #[cfg(unix)]
        {
            use std::os::unix::fs::PermissionsExt;
            if meta.permissions().mode() & 0o077 != 0 {
                return Err(invalid("Export directory must be private"));
            }
        }
        let id = WorkspaceId::new();
        let output = dir.join(format!("arx-report-{id}.{extension}"));
        let tmp = dir.join(format!(".arx-report-{id}.tmp"));
        let mut opts = OpenOptions::new();
        opts.write(true).create_new(true);
        #[cfg(unix)]
        {
            use std::os::unix::fs::OpenOptionsExt;
            opts.mode(0o600);
        }
        let mut file = opts
            .open(&tmp)
            .map_err(|_| invalid("Cannot create report export"))?;
        struct Temp(PathBuf);
        impl Drop for Temp {
            fn drop(&mut self) {
                let _ = fs::remove_file(&self.0);
            }
        }
        let _guard = Temp(tmp.clone());
        file.write_all(content.as_bytes())
            .and_then(|_| file.sync_all())
            .map_err(|_| invalid("Cannot write report export"))?;
        drop(file);
        fs::hard_link(&tmp, &output).map_err(|_| invalid("Cannot publish report export"))?;
        #[cfg(unix)]
        {
            File::open(&dir)
                .and_then(|f| f.sync_all())
                .map_err(|_| invalid("Cannot sync report directory"))?;
        }
        Ok(arx_contracts::ReportExport {
            path: output.to_string_lossy().into_owned(),
            sha256: format!("{:x}", Sha256::digest(content.as_bytes())),
            bytes: content.len() as u64,
            format: format.to_owned(),
        })
    }
}

fn escape(text: &str) -> String {
    text.replace('&', "&amp;")
        .replace('<', "&lt;")
        .replace('>', "&gt;")
        .replace('"', "&quot;")
        .replace('\'', "&#39;")
}

// Deliberately limited renderer: headings, lists and paragraphs, no raw HTML or remote content.
fn render_html(title: &str, body: &str) -> String {
    let mut out = format!(
        "<!doctype html><html lang=\"en\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width, initial-scale=1\"><meta http-equiv=\"Content-Security-Policy\" content=\"default-src 'none'; style-src 'unsafe-inline'; base-uri 'none'; form-action 'none'\"><title>{}</title><style>body{{margin:0;color:#182230;background:#eef1f4;font:15px/1.65 system-ui,sans-serif}}main{{max-width:900px;margin:36px auto;padding:54px;background:white;box-shadow:0 2px 20px #0001}}header{{border-bottom:3px solid #334b65;margin-bottom:32px;padding-bottom:22px}}header small{{font-size:11px;letter-spacing:2px;color:#516477}}h1{{font-size:34px;line-height:1.2}}h2{{border-bottom:1px solid #ccd5de;margin-top:35px;padding-bottom:8px;font-size:23px}}h3{{font-size:18px;margin-top:24px}}h4{{font-size:15px}}p,li{{overflow-wrap:anywhere;white-space:pre-wrap}}li{{margin-bottom:5px}}footer{{border-top:1px solid #ccd5de;margin-top:36px;padding-top:12px;color:#526174;font-size:12px}}@media print{{body{{background:white}}main{{margin:0;max-width:none;padding:0;box-shadow:none}}h2,h3,h4{{break-after:avoid}}li{{break-inside:avoid}}@page{{margin:18mm}}}}</style></head><body><main><header><small>ARX / ASSESSMENT REPORT</small><h1>{}</h1><p>Manually reviewed export</p></header>",
        escape(title),
        escape(title)
    );
    let mut in_list = false;
    for line in body.lines() {
        if let Some(item) = line.strip_prefix("- ") {
            if !in_list {
                out.push_str("<ul>");
                in_list = true;
            }
            let _ = write!(out, "<li>{}</li>", escape(item));
            continue;
        }
        if in_list {
            out.push_str("</ul>");
            in_list = false;
        }
        if line.trim().is_empty() {
            continue;
        }
        let level = line.bytes().take_while(|&b| b == b'#').count();
        if (1..=4).contains(&level) && line.as_bytes().get(level) == Some(&b' ') {
            let tag = (level + 1).min(4);
            let _ = write!(out, "<h{tag}>{}</h{tag}>", escape(&line[level + 1..]));
        } else {
            let _ = write!(out, "<p>{}</p>", escape(line));
        }
    }
    if in_list {
        out.push_str("</ul>");
    }
    out.push_str("<footer>ARX — local assessment export. Handle according to the assessment's confidentiality requirements.</footer></main></body></html>");
    out
}
