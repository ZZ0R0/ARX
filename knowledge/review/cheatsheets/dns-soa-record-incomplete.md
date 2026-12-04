# DNS SOA evidence completeness — quick reference

- Distinguish a bare resource record from one complete response.
- Check the captured response status and AA flag as well as TTL, serial and timers.
- Compare serials only for the same zone and use unsigned 32-bit serial arithmetic.
- A set AA flag is a reported protocol bit, not independent proof of server role.
- Serial ordering is ambiguous at a distance of exactly 2^31.
- Timer interpretation depends on zone maintenance and caching semantics.

Completeness is not correctness or a finding.

## Documentary value validation
A repeated clause, an unsupported value or an invalid numeric/date format is unresolved, even if its label is present. Compare with the original capture. A structurally valid summary is not evidence that the underlying measurement was accurate.
