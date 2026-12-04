# Compare SSH configuration with the approved baseline

## Principle

SSH transport, server authentication and user authentication are different layers. Configuration may vary between instances.

## Why ARX suggests this review

A configuration observation exists on a machine exposing SSH. Review the provenance and intended policy.

## Review procedure

1. Determine which service instance the recorded setting describes.
2. Compare it to the owner-approved baseline.
3. Document uncertainty when the observation cannot be attributed to the endpoint.

## Interpretation

- A recorded configuration value may be stale.
- Transport encryption does not prove compliant account policy.

## Record in ARX

- Setting and documented source
- Applicable instance and baseline
- Confirmed difference or unknown

## Limits

Documentation and review of recorded observations only. No access, authorization or vulnerability is inferred.

## References

- https://www.rfc-editor.org/rfc/rfc4251
- HTB Academy Footprinting (topic reference, original ARX content; not official course material).

## Practical policy comparison in ARX

Identify whether the extract describes global server settings or an effective configuration under a specific administrative context. Compare one reviewed instance at a time; a setting in a file may be overridden or not loaded.

Select the existing configuration review, then open Compare approved policy and observed settings. Prepare two minimal extracts from independently reviewed documents, not raw configuration files. Each line contains a stable setting identifier, a tab, and its non-sensitive value. Record the approved baseline revision and the observation source and timestamp. Confirm that the units, configuration layer and scope are comparable.

```text
logging.level	info
retention.days	30
```

The comparator distinguishes equal strings, different strings, settings missing from the observation and settings outside the baseline. A missing setting does not establish a disabled control. Different strings can represent equivalent values in different units; equal strings may still be stale. Review differences against effective configuration and owner policy before drawing conclusions. Copy the summary, which omits setting values, only after reviewing its identifiers and sources. Never include secrets.
