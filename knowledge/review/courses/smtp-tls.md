# SMTP, submission and STARTTLS

## Principle

SMTP transfers messages between mail systems. Submission is a distinct client-to-server role, commonly on port 587; implicit TLS submission commonly uses port 465. STARTTLS upgrades an existing plaintext session, whereas implicit TLS begins with a TLS handshake. SMTP identity, envelope sender and authenticated account are different concepts.

## Method

- Identify the observed service name and intended relay or submission role.
- Inspect one transport handshake, using the documented TLS mode.
- Record certificate identity, negotiated protocol and any error without transmitting credentials or messages.
- Compare observed behavior to the owner's documented encryption and authentication policy.

## Interpretation

- Successful TLS establishes an encrypted channel, not permission to relay mail.
- A handshake failure can reflect unsupported STARTTLS, certificate validation or a different service role.
- A username obtained from another service is merely an identity observation until its namespace is verified.

## Limitations

Do not infer authentication bypass, account validity or relay authorization from a greeting, certificate or username.

## References

- https://www.rfc-editor.org/rfc/rfc3207
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
