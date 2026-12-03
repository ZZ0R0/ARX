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

## Deep dive: HTTP layers and evidence

HTTP semantics describe requests and responses independently of application implementation. Reverse proxies, load balancers and gateways can add or remove headers. TLS identifies the presented transport endpoint, while the origin application may be elsewhere.

## Worked example (synthetic)

A synthetic response presents a server header and a redirect to another hostname. Record the header as self-reported response metadata, the redirect as a separate observation and the relationship as observed. Do not automatically merge the redirected hostname into the same server.

## Interpretation and evidence quality

Security headers are contextual controls. A missing header is not always a vulnerability; its significance depends on the application, response type, browser context and deployment policy.

## References

- https://www.rfc-editor.org/rfc/rfc9110
- Related public learning module: https://academy.hackthebox.com/course/preview/information-gathering---web-edition
