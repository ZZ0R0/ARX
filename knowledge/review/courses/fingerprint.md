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

## Deep dive: Service identification and uncertainty

A port number identifies a transport endpoint, not the software listening on it. Scanner labels may be inferred from a port table or obtained from a response; a product banner is self-reported and may be altered by proxies. Treat vendor, product, version, edition and operating system as separate fields.

## Worked example (synthetic)

A synthetic scan identifies `https` on TCP 443 but leaves product and version empty. A later owner-provided inventory identifies Example Gateway 2.4. The record should retain both sources, note which source asserts each field, and avoid attaching the gateway version to applications behind it.

## Interpretation and evidence quality

A version string alone does not establish exposure to a vulnerability. Check edition, build, vendor backports, affected configuration and the date of the advisory. A missing version is unknown, not evidence that the endpoint is vulnerable.

## References

- https://nmap.org/book/output-formats-xml-output.html
- Related public learning module: https://academy.hackthebox.com/course/preview/network-enumeration-with-nmap

## Capture quality

Use the offline capture structure review to document recognized packet counts, truncation and timestamp regressions within one interface and section. Keep collection scope and the source digest. A structural summary is not protocol decoding, packet-loss measurement or proof of service behavior. See the independent capture-quality guide.
