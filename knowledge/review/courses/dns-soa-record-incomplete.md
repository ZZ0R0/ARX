# DNS SOA evidence completeness

A bare SOA record preserves timer values but omits the response code and authoritative-answer flag. A response envelope is needed to review these reported fields.

## DNS record versus envelope
The SOA resource record contains a serial and timing parameters. The DNS message header separately contains the response status and authoritative-answer flag. A one-line record does not preserve those bits. The adapter intentionally omits owner and contact names from its summary, so establish the zone identity from the original capture before comparing two observations.

## Serial arithmetic
The serial is a 32-bit unsigned integer. Compute the forward difference from old to new modulo 2^32. Zero means equal, a difference strictly below 2^31 means the new serial follows the old one, and a difference strictly above 2^31 means the opposite order. At exactly 2^31 the ordering is undefined. For example, 4294967295 followed by 0 is a forward step of one. This is not a clock or an independent freshness guarantee.

## Exercise
Compare a bare fictional SOA line with a complete recorded response for the same zone. Review the AA flag and status in the latter and preserve unknowns in the former. Use the serial calculator for a documented pair of successive serials. Refresh, retry and expire concern secondary maintenance; the minimum field also has negative caching semantics under RFC 2308.

## Boundaries
No inference of authority or reachability from the mere presence of a resource record; no new network request.

## Reference
https://www.rfc-editor.org/rfc/rfc1982

## Documentary value validation
A repeated clause, an unsupported value or an invalid numeric/date format is unresolved, even if its label is present. Compare with the original capture. A structurally valid summary is not evidence that the underlying measurement was accurate.
