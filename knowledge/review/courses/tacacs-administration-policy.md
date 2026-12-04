# TACACS+ device administration policy

## Principle

TACACS+ supports centralized device administration with distinct authentication, authorization and accounting concepts. Transport and policy controls must be evaluated separately.

## Evidence model

- Approved administrative policy reference
- Device owner and administration role
- Accounting evidence reference

## Review procedure

- Review an existing redacted administrative policy and its owner.
- Separate identity verification, authorization decisions and accounting records.
- Document the transport policy as recorded, not inferred from a service label.

## Interpretation

- An authentication record does not establish permission for all administrative actions.
- An accounting entry is historical evidence, not an active session.

## Worked example

A synthetic configuration lists a centralized administration service but has no retention policy. Record a documentation gap.

## Recording the result

For each observation retain the source, collection date, applicable policy revision when available, and uncertainty. Distinguish an observed fact from a claim that still needs corroboration. Record the absence of evidence separately from noncompliance.

## Scope and references

Offline review only. Protocol reference: https://www.rfc-editor.org/info/rfc8907/. Related general learning: HTB Academy Footprinting (not a claim that this protocol is covered in that module).
