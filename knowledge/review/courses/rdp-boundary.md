# Review remote desktop access policy

## Principle

RDP exposes a remote graphical session. Authentication policy, session permissions, network reachability and local privileges are independent controls. Network Level Authentication is part of an authentication boundary, not a guarantee of application authorization.

## Method

- Review the approved network and remote-access policy.
- Record existing configuration evidence about authentication and permitted principals.
- For an already documented session, distinguish session identity from the observed OS privileges.

## Interpretation

- An open RDP port does not indicate permitted login.
- A session does not imply administrator access.

## Limitations

No login or remote session commands are generated.

## References

- https://learn.microsoft.com/en-us/openspecs/windows_protocols/
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
