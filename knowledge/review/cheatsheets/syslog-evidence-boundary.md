# Syslog transport and evidence provenance: quick reference

## Record

- Originator, relay or collector role
- Timestamp and transport provenance
- Retention and integrity policy

## Check

- Record the source of the event and distinguish it from the transport peer.
- Compare timestamps with recorded clock information.
- Record redaction and retention policy without importing unrelated event contents.

## Avoid assuming

- A hostname inside a message is not independently verified identity.
- A collector receiving an event is not proof that the collector generated it.

Avoid joining records by hostname alone.

Reference: https://www.rfc-editor.org/rfc/rfc5424
