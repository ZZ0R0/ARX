# Rsync synchronization and trust boundaries: quick reference

## Record

- Transport and service role
- Source and destination ownership
- Documented access and retention policy

## Check

- Distinguish the recorded daemon service from SSH-based transfer workflows.
- Record the intended synchronization direction from architecture evidence.
- Review owner-provided configuration records and retain only necessary metadata.

## Avoid assuming

- A module name does not prove access to its contents.
- A replication service does not imply that every synchronized file belongs in the report.

Replication can contain confidential records even when filenames are innocuous.

Reference: https://rsync.samba.org/documentation.html
