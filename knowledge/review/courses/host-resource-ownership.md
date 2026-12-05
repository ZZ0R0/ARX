# Review host resource ownership provenance

## Concept

Ownership of a resource is distinct from authorization to use it. File mode bits, ACLs, mandatory access controls and resource namespaces can all influence an actual access decision.

## Method

- Identify the recorded resource and its owner in a single verified namespace.
- Review the owner-approved policy and the scope of any recorded access decision.
- Document unresolved mappings and distinguish ownership from effective permission.

## Worked example

A fictional report is assigned to an accounting owner. A reviewed record establishes that a reader could view a published copy. This does not establish rights to change the original. Record the copy and original separately.

## Interpretation

- An owner label does not prove access by other principals.
- An observed decision for one operation does not generalize to another.

## Record in ARX

- Resource identity and owner provenance
- Applicable access policy
- Independent decision evidence or unknown

## Access matrix review

Compare a separately approved policy and previously recorded decisions using exact pseudonymous control, principal, resource and operation aliases. Unknown or absent observations remain unresolved. Do not equate consistency with proof of security. Keep source scope, approval, capture period and policy revision explicit.

## Limits

Documentary review of explicitly recorded local relationships. No effective-access, vulnerability or endpoint-binding inference; no live access checks.

## References

- https://csrc.nist.gov/pubs/sp/800/115/final
- HTB Academy path (topic reference only; original ARX material).

## File integrity review

Use the offline integrity diagnostic to compare explicitly selected local copies with an independently approved manifest. Match exact file names and compare byte length and SHA-256. A match supports equality with the approved reference bytes; a mismatch requires checking collection time, intended version and provenance. An omitted file is not evidence that the file is absent on a host. Ownership and authorization remain separate. Attach the minimized summary only after validating the scope.
