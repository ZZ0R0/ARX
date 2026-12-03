//! Embed the current versioned, data-only review catalog.
use std::{env, fs, path::PathBuf};
fn main() {
    let root = PathBuf::from(env::var_os("CARGO_MANIFEST_DIR").expect("manifest dir"))
        .join("../../knowledge/review");
    for sub in ["rules", "courses", "cheatsheets"] {
        println!("cargo:rerun-if-changed={}", root.join(sub).display());
    }
    let mut paths: Vec<_> = fs::read_dir(root.join("rules"))
        .expect("review rule directory")
        .map(|x| x.expect("rule entry").path())
        .filter(|p| p.extension().and_then(|s| s.to_str()) == Some("json"))
        .collect();
    paths.sort();
    assert!(
        !paths.is_empty() && paths.len() <= 128,
        "invalid bundled rule count"
    );
    let mut output = String::from("&[\n");
    for p in paths {
        let key = p
            .file_stem()
            .and_then(|s| s.to_str())
            .expect("UTF-8 rule filename");
        assert!(
            !key.is_empty()
                && key
                    .bytes()
                    .all(|b| b.is_ascii_lowercase() || b.is_ascii_digit() || b == b'-'),
            "invalid rule filename"
        );
        let course = root.join("courses").join(format!("{key}.md"));
        let cheat = root.join("cheatsheets").join(format!("{key}.md"));
        assert!(course.is_file(), "missing course for {key}");
        let literal = |path: PathBuf| {
            format!(
                "include_str!({:?})",
                path.canonicalize()
                    .expect("catalog path")
                    .to_str()
                    .expect("UTF-8 catalog path")
            )
        };
        let markdown = if cheat.is_file() {
            format!("Some({})", literal(cheat))
        } else {
            "None".into()
        };
        output.push_str(&format!(
            "    ({}, {}, {}),\n",
            literal(p),
            literal(course),
            markdown
        ));
    }
    output.push_str("]\n");
    fs::write(
        PathBuf::from(env::var_os("OUT_DIR").expect("output directory"))
            .join("review_registry_index.rs"),
        output,
    )
    .expect("write review catalog index");
}
