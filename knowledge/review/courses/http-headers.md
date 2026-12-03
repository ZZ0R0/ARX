# HTTP and TLS response analysis

## Principle

HTTP carries request and response metadata. A reverse proxy may return headers that describe the proxy rather than the application. HTTPS authenticates a server name through a certificate and protects the transport; the application must still enforce authorization independently.

## Method

- Inspect a single HEAD response on the declared endpoint.
- Record status, server metadata, redirect location and relevant policy headers.
- Compare the result with the intended application and transport configuration.

## Interpretation

- 200 indicates a successful HTTP response, not permission for other resources.
- 301 or 302 indicates redirection; the destination may be outside the assessment scope.
- 401 and 403 are access decisions, not proof of a vulnerability.
- A certificate name mismatch may be expected when connecting by IP instead of the configured DNS name.

## Limitations

A HEAD request can be unsupported or handled differently from GET; a missing header alone is not a confirmed finding.

## References

- https://www.rfc-editor.org/rfc/rfc9110
- Related public learning module: https://academy.hackthebox.com/course/preview/information-gathering---web-edition
