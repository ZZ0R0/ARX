# RADIUS policy and accounting context

## Principle

RADIUS supports centralized access authentication and authorization. A network access device and the policy server have separate roles; accounting evidence must be interpreted within the recorded service context.

## Evidence model

- Policy owner and approved device role
- Redacted policy decision reference
- Accounting provenance or unknown

## Review procedure

- Compare an approved access policy to an existing redacted decision record.
- Record the originating network device separately from the policy service.
- Retain the decision timestamp and applicable policy revision.

## Interpretation

- A recorded access decision is scoped to its original context.
- A server inventory entry does not prove that a particular identity was authenticated.

## Worked example

A synthetic decision record lacks a policy revision; retain the outcome but mark its policy provenance incomplete.

## Recording the result

For each observation retain the source, collection date, applicable policy revision when available, and uncertainty. Distinguish an observed fact from a claim that still needs corroboration. Record the absence of evidence separately from noncompliance.

## Scope and references

Offline review only. Protocol reference: https://www.rfc-editor.org/info/rfc2865/. Related general learning: HTB Academy Footprinting (not a claim that this protocol is covered in that module).
