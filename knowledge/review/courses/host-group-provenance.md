# Review host group membership provenance

## Concept

A recorded group relationship does not establish effective privileges. Linux UID/GID mappings, Windows SIDs, nested groups and session tokens are separate from display names.

## Method

- Identify the namespace and authority behind the recorded principal and group.
- Review membership evidence and its capture time against the approved access policy.
- Keep membership and independently documented access decisions separate.

## Worked example

A fictional local reader is documented as a member of a reporting group. The approved policy allows reading one report, but the available observation concerns a different report. The access decision remains unresolved. A group name does not fill the missing observation.

## Interpretation

- A group name is not a unique identifier across systems.
- A membership declaration may differ from the active session context.

## Record in ARX

- Identity namespace and source
- Membership provenance and capture time
- Reviewed access decision or unknown

## Access matrix review

Compare a separately approved policy and previously recorded decisions using exact pseudonymous control, principal, resource and operation aliases. Unknown or absent observations remain unresolved. Do not equate consistency with proof of security. Keep source scope, approval, capture period and policy revision explicit.

## Limits

Documentary review of explicitly recorded local relationships. No effective-access, vulnerability or endpoint-binding inference; no live access checks.

## References

- https://csrc.nist.gov/pubs/sp/800/115/final
- HTB Academy path (topic reference only; original ARX material).
