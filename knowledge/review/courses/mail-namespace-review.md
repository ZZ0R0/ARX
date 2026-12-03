# Reconcile mail identity and namespace records

## Principle

Mail addresses, authentication principals and envelope identities can differ. A domain can describe routing, administration or an application namespace.

## Why ARX suggests this review

Identity and domain observations coexist on a machine exposing a mail service. Their association is not assumed.

## Review procedure

1. Review the source of the identity and the domain separately.
2. Record an explicit relationship only when documented evidence supports it.
3. Retain aliases and ambiguities without assuming account validity.

## Interpretation

- Coexistence on one host does not establish a valid account.
- An email address is not proof of authentication permission.

## Record in ARX

- Namespace and identity provenance
- Documented association or unknown

## Limits

Documentation and review of recorded observations only. No access, authorization or vulnerability is inferred.

## References

- https://www.rfc-editor.org/rfc/rfc5321
- HTB Academy Footprinting (topic reference, original ARX content; not official course material).
