# WORKBENCH-29 — Catalog quality and release integrity

## Offline audit

The bundled source validator now rejects duplicate JSON keys, nonstandard JSON constants, unknown rule/course fields, native byte-limit violations, orphan Markdown files and a catalog over the native 128-entry limit. It does not replace native validation. The installer performs the check before replacing files and again on the resulting checkout.

From the repository root:

```bash
python3 scripts/audit_knowledge.py --output /tmp/arx-catalog-audit.json
```

The report contains normalized protocol labels, rule IDs, course/cheatsheet sizes and word counts, source hashes and catalog presence for open endpoints in every bundled synthetic scenario. It does not evaluate native predicates. The deliberately unclassified endpoint in `coverage-walkthrough` remains a negative control. The report excludes private local packs and mission data.

Optional offline verification against a separately obtained local Enterprise ATT&CK STIX bundle:

```bash
python3 scripts/audit_knowledge.py --stix /path/to/enterprise-attack.json --output /tmp/arx-catalog-stix.json
```

An ID can be active, inactive (revoked/deprecated only), or missing in the supplied bundle. The bundle hash identifies the exact input. This does not prove that the file is official or current, or that a mapping is semantically correct. No reference is invented for rules without an editorial mapping.

## Library

Open Library > Courses & cheatsheets > Catalog quality. Counts reflect the active native catalog, including enabled local packs. Filter by topics with ATT&CK references; Clear filters restores the normal library. Search indexes are built once per catalog refresh rather than concatenating documents for every keystroke. For the unmodified bundled catalog, expect 51 topics, 51 cheatsheets, 65 normalized protocol labels and two topics with explicit ATT&CK IDs.

## Release integrity

After packaging and recording actual artifacts with `scripts/release_manifest.py`, verify their bytes without installing or executing them:

```bash
python3 scripts/verify_release.py /tmp/arx-build-record.json /path/to/artifacts
```

Add `--check-lockfiles` to compare both lockfile digests with the current source checkout. A missing, altered or non-regular artifact fails with a nonzero exit code. Records remain unsigned and do not authenticate distribution origin. Verify signatures independently before trusting external artifacts. See `docs/release/LINUX.md` and `docs/release/RC-ACCEPTANCE.md` for local reception.

## Limits

No dependency, database migration, new rule or collector. Static validation and offline inventory do not prove native compilation, package generation or runtime acceptance. Full curriculum, native ranking and integrated acquisition remain incomplete.

## Native evaluation cost

Rust indexes explicit protocol labels once per loaded registry and visits only generic rules and rules associated with each recorded open endpoint. Repeated aliases of one rule are deduplicated. Existing predicate validation, evidence bounds and sorted output are preserved. No benchmark or native compile has been run in the delivery environment.
