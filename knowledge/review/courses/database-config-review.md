# Review database configuration attribution

## Principle

Database listeners, schemas, applications and access roles have separate lifecycles and administrative owners.

## Why ARX suggests this review

Application and configuration observations are present on a database host. Clarify which component each observation describes.

## Review procedure

1. Compare saved application and database architecture records.
2. Identify the relevant configuration layer and intended baseline.
3. Record documented differences and explicitly note unverified relationships.

## Interpretation

- Co-location does not establish application connectivity.
- Configuration metadata does not prove access or affected software versions.

## Record in ARX

- Ownership and boundary
- Baseline and source
- Documented relationship or unknown

## Limits

Documentation and review of recorded observations only. No access, authorization or vulnerability is inferred.

## References

- https://www.postgresql.org/docs/current/runtime-config.html
- HTB Academy Footprinting (topic reference, original ARX content; not official course material).
