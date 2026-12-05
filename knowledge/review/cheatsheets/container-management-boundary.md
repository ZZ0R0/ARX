# Review container management boundary — quick reference

## Capture

- Management role
- Authorization policy
- Workload ownership and isolation evidence

## Interpret

- An API endpoint does not establish access to workloads.
- A workload identity is distinct from a host or cluster administrator.

## Boundary

No management API requests or workload operations are generated.

## Container management, workloads and isolation: decision checklist

- Image digest type, tag and observation time
- Workload and runtime identity
- Declared versus effective configuration
- Mounts, namespace and policy scope

## Case reminder

Different recorded digests do not support identical image content; verify the exact digest type if needed. The declaration for A does not apply to B. A root-filesystem setting does not establish every mount's permissions. Record image identity and workload identity separately, attach configuration sources to the correct host, and compare the same normalized fields against an approved policy.
