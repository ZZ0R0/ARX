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

## References

- https://www.rfc-editor.org/rfc/rfc9051
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
