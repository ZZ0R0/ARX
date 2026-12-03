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

## Architecture and distinctions

An SMB share maps a network-visible name to a server resource. Share permissions and filesystem permissions are different control layers, and both can constrain access. Domain and local identities are separate namespaces. A share name alone does not reveal the underlying path, owner or contents.

## Worked example — synthetic evidence

A synthetic server exposes a documented share named `Reports`. A resource inventory identifies its owner as the finance team. An authorized access record reports read allowed for one session. Store that observation for that session and resource only; write and delete rights remain unknown.

## Recording the result in ARX

- Record server, share name, owner and source separately.
- Distinguish documented policy from actual permission observations.
- Associate an observed outcome with its exact identity/session and resource, not every machine with a similar share name.

## Evidence checklist

- Share identifier
- Resource owner
- Specific session
- Read/write/delete outcomes


## References

- https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-smb2/
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
