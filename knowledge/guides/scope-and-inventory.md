# Scope and asset inventory

## Learning objectives
- Distinguish authorization, asset identity and network observations.
- Explain why an endpoint and a machine are different concepts.
- Maintain a reliable inventory when aliases or addresses change.

## Model
An assessment scope is a declaration of what may be reviewed, by whom, under which constraints and during which period. The inventory describes what has actually been recorded. Neither one automatically implies the other. A DNS name may refer to a shared service, a machine may have multiple addresses, and an address may be reassigned. An endpoint consists of an address, transport and port; its observed application protocol is additional metadata, not part of its identity.

Keep the original address and timestamp in the evidence record even when the display label changes. A convenient machine name is not proof of ownership. A port number is not proof of protocol, and a protocol identification does not establish a product or version.

## Worked example
An approved synthetic assessment contains 192.0.2.10 and 192.0.2.11. An inventory report records a web listener at 192.0.2.10. A configuration document names a third address, 192.0.2.99, as a dependency. The document is evidence of a declared dependency, not proof that the third machine belongs to the authorized assessment. Record the dependency as an explicitly sourced relationship, preserve its uncertainty, and leave the third address outside the declared inventory until its scope is clarified.

A later source gives the first machine a different display name. If the records do not establish that the identifiers represent the same asset, do not merge them merely because the names are similar. Record the two observations and seek authoritative inventory information.

## In ARX
Use the mission as the scope boundary and the machine record as the inventory anchor. Use service observations for endpoint details. Record related names and configurations as distinct facts with source and confidence. The canvas represents recorded information, not an authorization decision.

## Knowledge check
1. Does a matching DNS name prove two records refer to one host?
2. Does a dependency declaration add a machine to scope?
3. What makes a port observation reproducible?

## Answers
1. No; corroborating asset identity is required.
2. No; authorization must be established separately.
3. The endpoint, timestamp, source artifact, state and interpretation should be recorded.

## Quick reference
- Scope is explicit.
- Identity is corroborated.
- Endpoint state is time-dependent.
- Unknown information remains unknown.
