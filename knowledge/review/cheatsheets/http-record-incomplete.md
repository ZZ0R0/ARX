# HTTP response evidence completeness — quick reference

- Identify the transaction and distinguish the final response from informational responses.
- Compare the original header block with the reviewed summary, preserving the capture source.
- If the original record is available, import one complete header block; otherwise record the uncertainty.
- An explicit “not present” in a captured response differs from an unrecorded field.
- A HEAD response need not contain a body, and its Content-Length describes the corresponding representation when supplied.
- Headers may differ across routes, intermediaries and response status codes.

Completeness is not correctness or a finding.

## Documentary value validation
A repeated clause, an unsupported value or an invalid numeric/date format is unresolved, even if its label is present. Compare with the original capture. A structurally valid summary is not evidence that the underlying measurement was accurate.
