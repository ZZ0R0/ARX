# CoAP resource policy documentation

## Principle

CoAP is an application protocol designed for constrained devices. Resource identifiers, transport protection and the authorization policy are distinct parts of a deployment.

## Evidence model

- Device or gateway role
- Resource policy reference
- Documented transport protection

## Review procedure

- Compare a redacted device inventory to the application architecture.
- Document the gateway or device role from approved records.
- Record the policy and protection model without inferring access from the endpoint.

## Interpretation

- A service name does not prove the protection mode.
- A resource identifier is not evidence of permission to read or change it.

## Worked example

A synthetic sensor gateway inventory records CoAP but has no policy reference; mark the review incomplete.

## Recording the result

For each observation retain the source, collection date, applicable policy revision when available, and uncertainty. Distinguish an observed fact from a claim that still needs corroboration. Record the absence of evidence separately from noncompliance.

## Scope and references

Offline review only. Protocol reference: https://www.rfc-editor.org/info/rfc7252/. Related general learning: HTB Academy Footprinting (not a claim that this protocol is covered in that module).
