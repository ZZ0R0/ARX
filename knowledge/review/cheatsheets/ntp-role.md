# Review time synchronization boundary — quick reference

## Capture

- Intended time source
- Synchronization policy
- Timestamp limitations

## Interpret

- An exposed time endpoint does not establish that it is an authoritative source.
- Clock drift can cause inconsistent evidence timestamps.

## Boundary

No time-service requests or clock changes are generated.

## Evidence checklist

- Observed time source
- UTC versus local display
- Offset evidence
- Chronology uncertainty

## Example interpretation

Two synthetic events are recorded at 10:00:02 and 10:00:01 UTC on different machines. A monitoring record indicates one clock has an uncertainty of three seconds. The apparent order is not reliable. Keep original timestamps and record the uncertainty instead of reversing or silently normalizing the evidence.
