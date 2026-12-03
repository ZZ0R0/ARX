# Review time synchronization boundary

## Principle

NTP distributes time information across a hierarchy. Time synchronization affects event ordering, certificate validity and time-sensitive authentication. A time source and a client can both expose network endpoints; their roles are not inferred from port alone.

## Method

- Review the approved time-source inventory and service role.
- Compare the documented clock policy with existing synchronization evidence.
- Record timestamp uncertainty in the evidence timeline when applicable.

## Interpretation

- An exposed time endpoint does not establish that it is an authoritative source.
- Clock drift can cause inconsistent evidence timestamps.

## Limitations

No time-service requests or clock changes are generated.

## References

- https://www.rfc-editor.org/rfc/rfc5905
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
