# Syslog transport and evidence provenance

## Principle

Syslog messages carry event metadata. A collector may relay records from several originators, and transport identity is distinct from the hostname inside a message. Clock accuracy and retention affect evidentiary value.

## Investigation from existing evidence

- Record the source of the event and distinguish it from the transport peer.
- Compare timestamps with recorded clock information.
- Record redaction and retention policy without importing unrelated event contents.

## Interpreting observations

- A hostname inside a message is not independently verified identity.
- A collector receiving an event is not proof that the collector generated it.

## Worked example (synthetic)

A synthetic collector has a UDP syslog endpoint. An event contains an origin name, but no verified mapping to a registered machine.

**Important:** Avoid joining records by hostname alone.

## Record in ARX

- Originator, relay or collector role
- Timestamp and transport provenance
- Retention and integrity policy

Store the original source and observation time. Use an explicit unknown when evidence is missing. Separate the facts from their interpretation; a service label is an observation, not proof of identity, authorization or compromise.

## Review questions

- Which observation supports the recorded protocol?
- Which claim is still unknown?
- Which source would support the documented policy?

## References

https://www.rfc-editor.org/rfc/rfc5424

Related study area: service inventory and protocol literacy. The HTB Footprinting link is a general study reference, not a claim that the module covers this specific protocol.
