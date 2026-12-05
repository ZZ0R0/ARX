# Review container management boundary

## Principle

Container management services control workload lifecycle, while workloads expose their own application endpoints. Authentication, API authorization, resource isolation and host-level privileges are separate controls. A management endpoint alone establishes no effective permission.

## Method

- Identify the management product and intended administrative audience.
- Review approved authorization and workload isolation configuration evidence.
- Record only observed roles, resources and permissions with their provenance.

## Interpretation

- An API endpoint does not establish access to workloads.
- A workload identity is distinct from a host or cluster administrator.

## Limitations

No management API requests or workload operations are generated.

## Deep dive: Workloads and management planes

A container workload is not the same entity as its host or orchestrator. Management endpoints, namespaces, service accounts and workload identities have separate boundaries. An exposed API may be behind a proxy or require independent authentication.

## Worked example (synthetic)

A synthetic inventory lists a workload, a node and a management service. Model them as separate objects and add only documented ownership or scheduling relations. A service label is not evidence that an API accepts administrative operations.

## Interpretation and evidence quality

Distinguish network reachability, authentication and authorization. Never infer host-level authority from a workload name or the presence of a container-related endpoint.

## References

- https://kubernetes.io/docs/concepts/security/
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting

## Technical lesson: Container management, workloads and isolation

A container runtime, image, running workload and management API have different identities. An image digest identifies a content-addressed image representation, while a mutable tag can refer to different content over time. Runtime settings determine the workload configuration, including mounted resources, namespaces and process privileges. A manifest is a declaration; deployed settings can differ from it.

The management plane controls lifecycle operations, whereas application traffic reaches the workload through separate interfaces. A workload process may have a different identity inside its namespace from the host identity used by the runtime. Security controls such as read-only filesystems, reduced capabilities and resource isolation need interpretation against the actual platform and deployment configuration.

## Practice case (synthetic, offline)

An approved inventory lists image tag `report:stable` on two hosts. Their recorded image digests differ. A manifest for host A requests a read-only root filesystem. A runtime report for host B records a writable root filesystem. Neither report documents the other host's effective settings.

Questions: Are the two deployed images identical? Does A's manifest establish the effective policy on B? Does a read-only root filesystem prove all mounted resources are read-only?

## Worked correction

Different recorded digests do not support identical image content; verify the exact digest type if needed. The declaration for A does not apply to B. A root-filesystem setting does not establish every mount's permissions. Record image identity and workload identity separately, attach configuration sources to the correct host, and compare the same normalized fields against an approved policy.

## Evidence checklist

- Image digest type, tag and observation time
- Workload and runtime identity
- Declared versus effective configuration
- Mounts, namespace and policy scope
