# Review application resource ownership

## Principle

A file location, application ownership, storage-layer permissions and exposure through an application are distinct claims. Document each from its own source.

Data ownership describes who is responsible for a resource. Storage authorization governs filesystem or object-store actions, while application authorization governs business operations. A reverse proxy or cache adds another layer. Keep a separate source for each claim; avoid copying confidential records into ARX. Retention and deletion controls are lifecycle properties, not deductions from a file name or path.

## Why ARX suggests this review

A recorded local file-to-application ownership relationship exists on a host with HTTP. Verify its documentary scope. The rule uses an explicitly recorded local relation and the existence of an open HTTP or HTTPS service on the same host. It does not associate the application with that endpoint.

## Review procedure

1. Check the provenance and exact meaning of the ownership relationship.
2. Identify the documented owner, classification and storage layer without copying file contents.
3. Record separately any approved evidence of access; otherwise retain unknown.

## Worked documentary example

A synthetic inventory associates a monthly summary file with a reporting application. Its ownership is documented, but its storage permissions, data classification and availability over HTTP remain unresolved until supported by independent evidence.

## Interpretation

- A file that belongs to an application is not necessarily served by it.
- A storage location does not establish who can read or modify the resource.
- A relation on one machine does not establish behavior on another machine.

## Record in ARX

- Resource owner and classification
- Documented storage and application boundary
- Independent access evidence or unknown

## Limits

Review of explicitly recorded local relationships only. No access, vulnerability, route ownership or authorization inferred. No commands or automated actions.

## References

- https://csrc.nist.gov/pubs/sp/800/115/final (assessment methodology)
- HTB Academy path (topic reference only; original ARX material).
