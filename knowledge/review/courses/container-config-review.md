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

## Container management and operational policy

An image, running workload, namespace and cluster control plane are distinct objects. Policy checks on deployment metadata should use the deployed revision, not just a template from a repository. Example documentary checks include a required ownership record, approved logging categories, and retention intervals. Review effective admission and runtime policy separately: an approved declaration may be overridden, or may not have been applied. Do not infer access to the management plane or workload from the documentary results.

In the investigation inspector, open Evaluate approved policy controls. Load an owner-approved JSON policy and a reviewed TSV of declared settings, confirm the comparable scope, units and sources, and review each result. The five operators cover presence, exact strings, approved values, inclusive integer intervals and required list members. Unknown or invalid values stay unresolved. Keep the two original files; ARX attaches a summary with both SHA-256 digests and omits the input values. This is a documentary comparison, not a compliance certificate or an automatic vulnerability verdict.
