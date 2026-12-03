# SMTP, submission and STARTTLS — quick reference

## Capture

- Relay or submission role (or unknown)
- TLS negotiation outcome and certificate metadata
- Observed policy, not inferred account validity

## Interpret

- Successful TLS establishes an encrypted channel, not permission to relay mail.
- A handshake failure can reflect unsupported STARTTLS, certificate validation or a different service role.
- A username obtained from another service is merely an identity observation until its namespace is verified.

## Boundary

Do not infer authentication bypass, account validity or relay authorization from a greeting, certificate or username.
