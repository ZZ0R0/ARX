# HTTP and TLS response analysis — quick reference

## Capture

- Response status and headers
- Observed TLS or cleartext transport
- Redirect target recorded without following it

## Interpret

- 200 indicates a successful HTTP response, not permission for other resources.
- 301 or 302 indicates redirection; the destination may be outside the assessment scope.
- 401 and 403 are access decisions, not proof of a vulnerability.
- A certificate name mismatch may be expected when connecting by IP instead of the configured DNS name.

## Boundary

A HEAD request can be unsupported or handled differently from GET; a missing header alone is not a confirmed finding.
