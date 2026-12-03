# Review NFS export and identity policy — quick reference

## Capture

- Export ownership
- Identity mapping policy
- Observed access evidence
- Explicit resource relationship, or documented unknown

## Interpret

- An export listing is not proof of access.
- Numeric identity values can have different meanings on different systems.

## Boundary

No mounting or filesystem operations are generated.

## Evidence checklist

- Server export path
- Client audience
- Identity mapping
- Effective permission evidence

## Example interpretation

A synthetic storage host has a documented export `/exports/reports`. An authorized configuration record identifies the intended client group. Record the export and group separately, and link them with a policy relation. Unless a permission outcome was independently recorded, the effective access remains unknown.
