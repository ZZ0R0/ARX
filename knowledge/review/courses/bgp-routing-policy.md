# BGP routing policy documentation

## Principle

BGP exchanges network reachability information between routing peers. A routing advertisement describes a path claim, not an authorization decision.

## Evidence model

- Documented routing role
- Approved peer inventory reference
- Routing policy owner

## Review procedure

- Compare an existing redacted routing policy with its approved baseline.
- Record whether the peer role is documented or unknown.
- Record exceptions separately from ordinary routing changes.

## Interpretation

- A route is not evidence that an application is accessible.
- A change in a route record is not by itself proof of a security incident.

## Worked example

A synthetic network diagram records a routing service but contains no approved peer record; mark the policy evidence incomplete.

## Recording the result

For each observation retain the source, collection date, applicable policy revision when available, and uncertainty. Distinguish an observed fact from a claim that still needs corroboration. Record the absence of evidence separately from noncompliance.

## Scope and references

Offline review only. Protocol reference: https://www.rfc-editor.org/info/rfc4271/. Related general learning: HTB Academy Footprinting (not a claim that this protocol is covered in that module).
