# Review SMB resource ownership

## Principle

SMB separates session identity, share-level permissions and filesystem permissions. The effective permissions on a resource depend on the actual principal and both layers of authorization. Signing protects message integrity; encryption protects content in transit. Neither changes the authorization decision.

## Method

- Use the approved inventory to establish which shares are intended for this service.
- Record the owner, permitted audience and documented signing/encryption requirements.
- Compare existing permission evidence with the approved access matrix and preserve its source.

## Interpretation

- Share visibility is not evidence of file access.
- Membership and effective permissions must be recorded separately.
- An unknown policy remains unknown until independently supported.

## Limitations

No share access or authentication attempts are generated.

## Deep dive: Resource and permission model

SMB exposes named resources through a server. An advertised share, the underlying filesystem object, share-level permissions and filesystem ACLs are different facts. Effective rights depend on the authenticated principal, groups and the applicable policy.

## Worked example (synthetic)

A synthetic server lists a resource named Projects in an owner-provided inventory. Record the share as observed, link it to the server and keep effective permissions unknown until reliable evidence exists. A separately recorded read permission must retain its principal and source.

## Interpretation and evidence quality

Share presence is not proof of read or write access. Permissions observed under one account or session must not be copied to another account, host or time without evidence.

## References

- https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-smb2/
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting

## Technical lesson: SMB session, share and filesystem boundaries

SMB models a network session and connections to shared resources. A share names a server-side resource; the share configuration and the underlying filesystem security descriptor are separate layers. On Windows, access evaluation depends on the security token, relevant access-control entries, requested rights and resource properties. Inheritance can affect a file differently from its parent. A network share can impose constraints in addition to the filesystem.

Signing authenticates messages and protects integrity; encryption protects content in transit. Neither changes object authorization. Negotiated protection for one session is distinct from a server policy requiring it on all sessions. The visibility of a share name or directory entry does not establish read or write access to contents.

## Practice case (synthetic, offline)

The file-service owner supplies a policy permitting the Reports group to read share Reports. A reviewed filesystem decision records that one particular principal was denied reading quarterly.csv at 12:05 UTC. The same principal was recorded as allowed to list the parent directory. A session record documents signing enabled but does not state whether signing was required.

Questions: Is the policy contradicted by the denial? Is directory listing equivalent to reading the file? Does the session record prove server-wide signing enforcement?

## Worked correction

The evidence does not establish a contradiction without the applicable filesystem permissions and actual principal context. Listing and reading are different actions on different resources. The observed negotiation does not prove a global requirement. Record each action and resource separately and retain policy, session and filesystem evidence as separate sources.

## Evidence checklist

- Exact endpoint and share identity
- Principal namespace and session timestamp
- Requested action and exact resource
- Share policy, filesystem evidence and signing/encryption scope
