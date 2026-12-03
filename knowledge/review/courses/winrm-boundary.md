# Review remote management policy

## Principle

WS-Management defines a management messaging protocol. WinRM listeners, transport policy and endpoint authorization determine which management operations are available. An authenticated principal may still be constrained by the management endpoint configuration.

## Method

- Review approved listener and transport configuration evidence.
- Document the intended management audience and role restrictions.
- Reconcile recorded session information with the management policy.

## Interpretation

- A listener is not proof of authorization.
- Encrypted transport is not equivalent to unrestricted management.

## Limitations

No remote management operations are generated.

## References

- https://learn.microsoft.com/en-us/windows/win32/winrm/portal
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
