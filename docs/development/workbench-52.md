# WORKBENCH-52 — Declarative policy diagnostics

The existing literal-string baseline comparison remains available. A new offline evaluator in the SSH, Web application, database and container configuration reviews accepts an owner-approved policy (schema 1) and minimized observed settings TSV. No commands, remote requests, credentials or automatic findings are involved.

## Contract

Five operators: `present`, `exact`, `one-of`, `integer-range` (inclusive boundaries, decimal strings up to 64 digits), and `contains-all` (distinct comma-separated members). Missing values and malformed typed values are unresolved, not failures. Exact comparison preserves case and whitespace. List values are case-sensitive; the observed list is trimmed and duplicates are unresolved. Policy and settings files are each limited to 256 KiB; policy controls and observed settings are each limited to 512. Control IDs must be unique. JSON structural schema and synthetic fixtures are included in `schemas/` and `docs/examples/knowledge/`. The parser uses additional semantic constraints beyond the schema.

## Evidence workflow

The inspector requires explicit confirmation of policy approval, comparable scope, units and absence of secrets. It computes the digest over each original file. Filtering and pagination do not alter the exported control set. Attach a minimized JSON summary with both digests, policy ID/revision, reviewed scope and per-control state/reason. Values and descriptions are omitted; identifiers and scope are retained and may be sensitive. Preserve originals separately. The existing checked investigation attachment path is reused; creation of a review and attachment are separate transactions. No automatic closing or change of outcome. Synthetic demo does not permit the new attachment action.

## Reception

Compile the full application, open a configuration review, load the example policy and reviewed settings, confirm scope and expect 3 satisfied, 1 different and 2 unresolved. Verify the summary digest against original file bytes, confirm all rows are attached regardless of filtering, change a file and ensure confirmation resets. Verify the existing exact comparison remains available. No automatic launch or schema migration. This frontend evaluator does not extend native rule matching, add a collector, or determine compliance.
