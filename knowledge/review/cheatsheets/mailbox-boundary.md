# Review mailbox transport and storage model — quick reference

## Capture

- Protocol role
- Transport and retention policy
- Mailbox namespace provenance

## Interpret

- A mail address is not proof of a mailbox login.
- A transport result cannot establish access to a message.

## Boundary

No mailbox access or credential guessing is generated.

## Evidence checklist

- Mail protocol role
- Transport mode
- Mailbox owner
- Permission provenance

## Example interpretation

A synthetic mail host has IMAPS and SMTP submission. An administrative record says a mailbox belongs to the reporting team. This identifies a resource owner but does not demonstrate that an observed username is allowed to read it, or that mail contents can be retained in the assessment.
