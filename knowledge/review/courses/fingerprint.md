# Service fingerprinting

## Principle

A port describes a transport endpoint, not a software identity. Protocol responses, banners and inventory records each have different evidentiary value. Reverse proxies can obscure the underlying product, and vendors can backport security fixes without changing a public version string.

## Method

- Compare the existing XML service fields with the service declaration.
- Record the observation method, product, version and uncertainty separately.
- Use an authoritative inventory or vendor record to corroborate ambiguous matches.

## Interpretation

- An absent banner means unknown, not absent service.
- A version string alone is not proof of vulnerability.
- A filtered endpoint is not equivalent to a closed one.

## Limitations

Do not infer operating system, patch state or access from a port number alone.

## References

- https://nmap.org/book/output-formats-xml-output.html
- Related public learning module: https://academy.hackthebox.com/course/preview/network-enumeration-with-nmap
