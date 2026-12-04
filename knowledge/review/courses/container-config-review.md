# Review management-plane configuration evidence

## Principle

Container runtime APIs and workload applications belong to different trust boundaries. Cluster configuration can vary by component and namespace.

## Why ARX suggests this review

Application and configuration observations coexist with a recorded management endpoint. Clarify the intended administrative boundary.

## Review procedure

1. Identify the configuration component from existing evidence.
2. Compare the documented administrative boundary to the intended architecture.
3. Keep observed workloads separate from management-plane authorization.

## Interpretation

- A management endpoint does not imply control of workloads.
- A configuration observation is not a verified privilege.

## Record in ARX

- Configuration ownership
- Management boundary
- Source and uncertainty

## Limits

Documentation and review of recorded observations only. No access, authorization or vulnerability is inferred.

## References

- https://kubernetes.io/docs/concepts/security/
- HTB Academy Footprinting (topic reference, original ARX content; not official course material).

## Practical policy comparison in ARX

Compare the same cluster, component, namespace and configuration generation. Separate desired state from observed state; admission policy and runtime enforcement are different layers.

Select the existing configuration review, then open Compare approved policy and observed settings. Prepare two minimal extracts from independently reviewed documents, not raw configuration files. Each line contains a stable setting identifier, a tab, and its non-sensitive value. Record the approved baseline revision and the observation source and timestamp. Confirm that the units, configuration layer and scope are comparable.

```text
logging.level	info
retention.days	30
```

The comparator distinguishes equal strings, different strings, settings missing from the observation and settings outside the baseline. A missing setting does not establish a disabled control. Different strings can represent equivalent values in different units; equal strings may still be stale. Review differences against effective configuration and owner policy before drawing conclusions. Copy the summary, which omits setting values, only after reviewing its identifiers and sources. Never include secrets.
