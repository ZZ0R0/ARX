# Identity, sessions and recorded access

## Learning objectives
- Distinguish an identity record from an authenticated session.
- Interpret permission observations in their specific context.
- Represent explicit relationships without inferring access.

## Model
A principal is an entity represented by an identity system. Its display name need not be unique across domains or applications. A group represents a collection or classification of principals. A session is a time-bounded context in which a particular principal interacts with a system. A permission observation describes an action, resource and recorded outcome within a relevant context.

These concepts are related but not interchangeable. An observed username is not evidence that a session exists. Group membership is not sufficient to determine effective permissions without the applicable policy and resource context. An allowed action on one resource does not establish permission on another. An earlier session may be closed or no longer representative.

## Worked example
A synthetic access-review export describes an identity named demo-reader in two independent systems. The display names are identical but the source namespaces differ. One documented session has read permission on a sample resource; another permission observation is unknown. The two identities should remain separate until their relationship is corroborated. The recorded read permission belongs to its session and resource. It must not be copied to the second system.

A later record closes the session. Preserve the historical observations and mark their context as closed rather than describing them as current access. An association on the graph is a statement about recorded evidence, not an instruction to perform an access attempt.

## In ARX
Create distinct identity records with source and namespace information. Record an observed session and its permission observations only when supported by authorized documentation or evidence. Use the context inspector to distinguish open and closed sessions and retain the original review outcomes.

## Knowledge check
1. Are identical display names sufficient to merge principals?
2. Does a session establish all permissions of a principal?
3. What does an explicit relationship on the canvas mean?

## Answers
1. No. Identity namespace and corroborating evidence matter.
2. No. Permissions depend on policy, resource and context.
3. It represents a recorded association, not inferred access.
