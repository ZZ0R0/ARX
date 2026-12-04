# Rsync synchronization and trust boundaries

## Principle

Rsync transfers file differences between endpoints. A daemon protocol and an SSH-transported invocation have different configuration and authentication boundaries. Synchronization direction and file ownership matter for data integrity.

## Investigation from existing evidence

- Distinguish the recorded daemon service from SSH-based transfer workflows.
- Record the intended synchronization direction from architecture evidence.
- Review owner-provided configuration records and retain only necessary metadata.

## Interpreting observations

- A module name does not prove access to its contents.
- A replication service does not imply that every synchronized file belongs in the report.

## Worked example (synthetic)

A synthetic backup endpoint has an rsync service in its inventory but no recorded modules. Do not infer the contents or accessible paths.

**Important:** Replication can contain confidential records even when filenames are innocuous.

## Record in ARX

- Transport and service role
- Source and destination ownership
- Documented access and retention policy

Store the original source and observation time. Use an explicit unknown when evidence is missing. Separate the facts from their interpretation; a service label is an observation, not proof of identity, authorization or compromise.

## Review questions

- Which observation supports the recorded protocol?
- Which claim is still unknown?
- Which source would support the documented policy?

## References

https://rsync.samba.org/documentation.html

Related study area: service inventory and protocol literacy. The HTB Footprinting link is a general study reference, not a claim that the module covers this specific protocol.
