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

## Deep dive: Authority, recursion and caching

An authoritative DNS server supplies records for zones it serves. A recursive resolver queries other servers and caches answers for clients. A single server can expose different roles depending on its configured interface or access policy. SOA records describe zone metadata, including a serial used in synchronization.

## Worked example (synthetic)

A synthetic SOA record mentions ns1.example.test and a serial. Record the zone and response source separately from the nameserver hostname. A cached reply can contain authoritative-looking records without the responding endpoint being authoritative.

## Interpretation and evidence quality

The AA flag, recursion settings, view and query source affect interpretation. DNS answers can change over time. Do not infer a complete inventory or network trust relationship from one DNS response.

## References

- https://www.rfc-editor.org/rfc/rfc1035
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting

## Capture quality

Use the offline capture structure review to document recognized packet counts, truncation and timestamp regressions within one interface and section. Keep collection scope and the source digest. A structural summary is not protocol decoding, packet-loss measurement or proof of service behavior. See the independent capture-quality guide.
