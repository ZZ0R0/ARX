# Web application trust boundaries

## Learning objectives
Identify the roles of a browser, reverse proxy, application service, identity provider and data store. Distinguish authentication, authorization and input validation.

## Architecture
A request can traverse multiple components before reaching application logic. TLS termination may occur at a proxy; an application may receive a separate internal request. A certificate describes a cryptographic identity and validity interval, not the entire application's security state. HTTP response metadata is useful evidence but does not prove which internal product generated the response.

Authentication establishes an identity in a defined context. Authorization determines whether that principal may perform an operation on a resource. Input validation constrains accepted data according to expected types and rules. Each check has a different purpose. A session identifier represents a security-sensitive association and should not be copied into an ordinary report.

## Worked example
A fictional portal exposes a public landing page and a protected document view. The service inventory records HTTPS and the document owner supplies a policy description. An independently reviewed access decision is recorded for a demo role. These observations document the components and the particular decision; they do not justify claims about all routes or roles.

## In ARX
Record the service and its HTTP/TLS metadata, then create an application entity with provenance. Document observed role and resource relationships. Keep cookie values and private tokens out of ordinary notes. Use the context engine for evidence-review gaps rather than treating an HTTP header as a vulnerability finding.

## Review questions
1. Does successful authentication imply permission to every resource?
2. Does HTTPS imply that authorization is correct?
3. Can a reverse proxy obscure an application fingerprint?

## Answers
1. No. Authorization is a separate decision.
2. No. Transport security and application policy are different properties.
3. Yes. A response can reflect intermediary metadata.

