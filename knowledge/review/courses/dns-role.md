# DNS zones and authority

## Principle

DNS is a distributed namespace. An authoritative server serves records for a zone, while a recursive resolver resolves queries for clients. SOA records identify administrative metadata about a zone. A DNS response does not itself establish authorization to assess a named system.

## Method

- Use a domain explicitly observed on the selected host, not a guessed suffix.
- Inspect a non-recursive SOA response from the declared DNS endpoint.
- Record the response code, authoritative bit and returned zone metadata.

## Interpretation

- NXDOMAIN differs from an empty answer for an existing name.
- REFUSED can indicate resolver policy.
- An answer can come from cache; inspect its flags before concluding authority.

## Limitations

Do not follow returned hosts automatically or infer assessment scope from DNS records.

## References

- https://www.rfc-editor.org/rfc/rfc1035
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
