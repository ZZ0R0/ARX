# Review file and share evidence

## Principle

A share exposes a namespace while the underlying filesystem retains its own access policy. A file record and its parent share are distinct resources.

## Why ARX suggests this review

A recorded file-to-share relationship exists locally. Review the documented resource boundary.

## Review procedure

1. Reconcile the recorded path and share with the documented resource inventory.
2. Identify the source of the ownership or location evidence.
3. Record permission observations separately from location.

## Interpretation

- A recorded file path does not prove readability or write access.
- A share can contain objects with different permissions.

## Record in ARX

- Resource relationship provenance
- Documented ownership
- Any verified access outcome separately recorded

## Limits

Documentation and review of recorded observations only. No access, authorization or vulnerability is inferred.

## References

- https://learn.microsoft.com/en-us/openspecs/windows_protocols/ms-smb2/
- HTB Academy Footprinting (topic reference, original ARX content; not official course material).

## File integrity review

Use the offline integrity diagnostic to compare explicitly selected local copies with an independently approved manifest. Match exact file names and compare byte length and SHA-256. A match supports equality with the approved reference bytes; a mismatch requires checking collection time, intended version and provenance. An omitted file is not evidence that the file is absent on a host. Ownership and authorization remain separate. Attach the minimized summary only after validating the scope.
