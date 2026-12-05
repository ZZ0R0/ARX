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

## Technical lesson: Remote desktop identity and session scope

RDP supports an interactive graphical session, often with a gateway or broker involved. Transport establishment, pre-session authentication, assignment to a desktop session and operating-system authorization are separate stages. Network Level Authentication concerns authentication before the full remote desktop session is established. It is not a complete access-control policy. A gateway identity need not be the same identity used on the destination system.

Session identifiers and user labels are meaningful only with the issuing host and time. A disconnected session differs from an active session; a remote desktop login does not itself establish local administrative rights. Evidence of device redirection, clipboard policy or session restrictions should identify whether it describes a configuration or an observed session.

## Practice case (synthetic, offline)

A synthetic diagram shows a gateway and two desktop servers. An approved session log shows user `training-reader` assigned to server A at 09:00 UTC. A separate configuration document lists clipboard redirection disabled on server B. Neither document contains an OS authorization decision.

Questions: Does the session establish access to B? Can the clipboard restriction on B be applied to A? Does the account name identify the issuing directory?

## Worked correction

No. Attach the session to A and the clipboard policy to B. Preserve the identity namespace as unknown unless the authentication record establishes it. Do not infer administrative rights, policy inheritance or session mobility from the gateway diagram. Compare recorded session decisions with the authorized baseline per endpoint.

## Evidence checklist

- Gateway and actual destination host
- Principal namespace, session ID and time
- Configured restrictions versus observed behavior
- OS authorization evidence for the specific resource
