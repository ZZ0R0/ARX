# Review SMB resource ownership — quick reference

## Capture

- Share ownership and intended audience
- Transport protection baseline
- Evidence-backed access decisions
- Explicit resource relationship, or documented unknown

## Interpret

- Share visibility is not evidence of file access.
- Membership and effective permissions must be recorded separately.
- An unknown policy remains unknown until independently supported.

## Boundary

No share access or authentication attempts are generated.

## Evidence checklist

- Share identifier
- Resource owner
- Specific session
- Read/write/delete outcomes

## Example interpretation

A synthetic server exposes a documented share named `Reports`. A resource inventory identifies its owner as the finance team. An authorized access record reports read allowed for one session. Store that observation for that session and resource only; write and delete rights remain unknown.
