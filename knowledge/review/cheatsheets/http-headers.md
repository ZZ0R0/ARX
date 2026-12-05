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

## Approved response policy
- Supply separately approved JSON and 1–20 comparable redacted response blocks. Preserve policy headers when redacting.
- Presence is yes/no; unsupported or ambiguous value declarations are unresolved. CSP is presence-only.
- Compare the documented policy, not an assumed universal baseline. Keep per-capture digests and scope.
- Attach the minimized review only after confirmation; record the investigation outcome separately.
