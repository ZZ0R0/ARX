# Review mailbox transport and storage model

## Principle

IMAP maintains server-side mailbox state and supports synchronization; POP3 is primarily a retrieval protocol. TLS protects the connection, while authentication and mailbox ownership determine access. Mail delivery and mailbox retrieval are separate services.

## Method

- Identify the recorded protocol and its intended client population.
- Review existing TLS and retention configuration evidence.
- Document mailbox namespace and the policy governing access to stored messages.

## Interpretation

- A mail address is not proof of a mailbox login.
- A transport result cannot establish access to a message.

## Limitations

No mailbox access or credential guessing is generated.

## Architecture and distinctions

SMTP transports messages, while IMAP exposes mailbox state and POP3 primarily retrieves mail. Mail access can use identities different from SMTP submission identities. IMAP folders and flags represent server-side state; POP3 does not expose the same folder model. Transport protection, mailbox authorization, and message content sensitivity are separate concerns.

## Worked example — synthetic evidence

A synthetic mail host has IMAPS and SMTP submission. An administrative record says a mailbox belongs to the reporting team. This identifies a resource owner but does not demonstrate that an observed username is allowed to read it, or that mail contents can be retained in the assessment.

## Recording the result in ARX

- Document each service role and transport mode separately.
- Treat mailbox identifiers, aliases and login principals as distinct entities.
- Attach only authorized, minimized evidence of mailbox ownership or permissions.

## Evidence checklist

- Mail protocol role
- Transport mode
- Mailbox owner
- Permission provenance


## References

- https://www.rfc-editor.org/rfc/rfc9051
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
