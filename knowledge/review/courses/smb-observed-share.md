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

## References

- https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-smb2/
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
