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

## Deep dive: Remote desktop and session scope

Remote Desktop is an interactive remote access service. Transport security, pre-session authentication, account authorization and the desktop session are different stages. Gateways can mediate access and obscure the actual desktop endpoint.

## Worked example (synthetic)

A synthetic asset inventory lists an RDP service, and an administrator later records a session for a named training account. The session belongs to that recorded machine and account context; the open service on a second machine does not establish a session there.

## Interpretation and evidence quality

Document account namespace, endpoint, timestamps and observed rights without recording authentication secrets. Do not infer administrator privileges from remote interactive access.

## References

- https://learn.microsoft.com/en-us/openspecs/windows_protocols/
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
