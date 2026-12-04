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

## Practical policy comparison in ARX

Separate instance settings from database-, role- and session-specific values. Compare documented units and scope; a configuration file does not establish a running setting.

Select the existing configuration review, then open Compare approved policy and observed settings. Prepare two minimal extracts from independently reviewed documents, not raw configuration files. Each line contains a stable setting identifier, a tab, and its non-sensitive value. Record the approved baseline revision and the observation source and timestamp. Confirm that the units, configuration layer and scope are comparable.

```text
logging.level	info
retention.days	30
```

The comparator distinguishes equal strings, different strings, settings missing from the observation and settings outside the baseline. A missing setting does not establish a disabled control. Different strings can represent equivalent values in different units; equal strings may still be stale. Review differences against effective configuration and owner policy before drawing conclusions. Copy the summary, which omits setting values, only after reviewing its identifiers and sources. Never include secrets.
