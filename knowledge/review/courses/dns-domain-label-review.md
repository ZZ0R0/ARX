# Reconcile multiple DNS namespace observations

## Principle

A server can legitimately serve multiple zones. A DNS suffix, an authoritative zone, an application virtual host and a directory naming context are separate concepts.

## Why ARX suggests this review

More than one distinct domain label is recorded on this machine. Their roles must be distinguished before binding a single domain parameter.

## Review procedure

1. Compare the recorded names, their sources and observation dates.
2. Label each name by its documented role; retain multiple names if they are valid.
3. Revise or archive an observation only when the evidence supports the change.

## Interpretation

- Case differences and a final root dot do not create different DNS names.
- Several distinct names do not prove a contradiction or expanded authorization.

## Record in ARX

- Role and source for each namespace
- Any unresolved ambiguity
- Corrections backed by evidence

## Limits

Documentation and review of recorded observations only. No access, authorization or vulnerability is inferred.

## References

- https://www.rfc-editor.org/rfc/rfc1034
- HTB Academy Footprinting (topic reference, original ARX content; not official course material).
