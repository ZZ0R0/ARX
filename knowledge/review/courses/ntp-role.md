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

## Architecture and distinctions

NTP synchronizes clocks using time sources and estimates offset and delay. Stratum describes distance from a reference clock, not a guarantee of accuracy. A system can temporarily diverge from its time source. Local time zone display is distinct from UTC, and timestamps from different hosts need a common interpretation.

## Worked example — synthetic evidence

Two synthetic events are recorded at 10:00:02 and 10:00:01 UTC on different machines. A monitoring record indicates one clock has an uncertainty of three seconds. The apparent order is not reliable. Keep original timestamps and record the uncertainty instead of reversing or silently normalizing the evidence.

## Recording the result in ARX

- Record the original timestamp, timezone and time-source provenance.
- Distinguish clock offset from network latency.
- Use explicit uncertainty when correlating events across hosts.

## Evidence checklist

- Observed time source
- UTC versus local display
- Offset evidence
- Chronology uncertainty


## References

- https://www.rfc-editor.org/rfc/rfc5905
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
