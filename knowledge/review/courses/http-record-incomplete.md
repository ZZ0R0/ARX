# HTTP response evidence completeness

A status line and the presence or absence of the five tracked response headers form the adapter’s minimal review record. A fragment of a header block does not show which fields were omitted by the collector.

## HTTP evidence model
A complete documentary record describes one transaction: protocol version, status and the observations for the tracked policy headers. This is not a proof of effective policy. A 103 Early Hints response is informational; a later final response has its own fields. A 204 has no content and a HEAD response omits content regardless of the advertised representation length. Do not mix separate response blocks into one record.

## Why missing differs from absent
For a fictional gateway, a note reading only `HTTP response observed: HTTP/1.1 status 200.` gives no evidence about the five tracked headers. In a parsed complete header block, each tracked name is explicitly recorded as present or not present. Neither outcome proves application-wide behavior. A proxy may add or remove a field, and a redirect or error page may receive a different policy.

## Review exercise
Compare a status-only note with a single complete local capture. Check the original source and transaction identity, then use the existing adapter and compare the old/new fact before accepting a revision. If the original is unavailable, state which observations remain unknown.

## Interpretation boundaries
No inference about header effectiveness, access control, vulnerability or other endpoints. Content-Type and Content-Length are optional HTTP fields and are not required by the completeness predicate.

## Reference
https://www.rfc-editor.org/rfc/rfc9110

## Documentary value validation
A repeated clause, an unsupported value or an invalid numeric/date format is unresolved, even if its label is present. Compare with the original capture. A structurally valid summary is not evidence that the underlying measurement was accurate.
