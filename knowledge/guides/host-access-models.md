# Linux and Windows access-control models

## Learning objectives
Distinguish an identity from a session and a permission assignment from an observed access decision. Compare common host access-control models without assuming that two similar names identify the same principal.

## Linux
The operating system associates processes with user and group identifiers and applies permissions to resources. Traditional file mode bits describe owner, group and other classes; access control lists and mandatory policies can add further constraints. Namespace and container boundaries can change the interpretation of a numeric identity. A recorded account name alone is not evidence of its effective permissions.

## Windows
A security identifier identifies a principal. Access decisions combine the security context of a process with resource security descriptors and policy. Group membership, inheritance, explicit access entries and session characteristics can affect the decision. A domain principal and a local account with the same display name must not be automatically merged.

## Worked example
Two fictional machines each contain a principal called reader. The first is a local account; the second belongs to a directory. A documented access review shows permission to read one synthetic resource. It does not imply access to another machine, another resource or an administrative role. Record principal identity and scope separately, then attach the observed decision to the correct resource and session.

## In ARX
Create a distinct identity per verified namespace and record the provenance. Associate a session with the actual host and record permissions only when supported by evidence. Do not copy inferred access decisions between machines. Use a hypothesis when evidence is incomplete.

## Review questions
1. Are identical display names proof of identical principals?
2. Is an assigned permission equivalent to an observed successful access decision?
3. Can container boundaries change how an identity is interpreted?

## Answers
1. No. Namespaces and identifiers matter.
2. No. Effective access can depend on additional policy and context.
3. Yes. Identity mappings and resource boundaries may differ.


## Documentary access matrix

A policy matrix specifies an intended decision for an exact principal, resource and action in one scope. A second matrix records independently collected decisions. A comparison is meaningful only if both refer to the same namespace, resource identity, policy revision and observation period. Use pseudonymous aliases consistently; do not include credentials or real resource paths.

ARX classifies exact matching decisions as consistent, differing decisions as different, missing or unknown observations and mismatched tuples as unresolved, and observations without a policy control as not covered. No result grants rights, proves a vulnerability or constitutes an effective access check. The saved summary contains control IDs, documentary outcomes and both source digests, not the principal/resource aliases.
