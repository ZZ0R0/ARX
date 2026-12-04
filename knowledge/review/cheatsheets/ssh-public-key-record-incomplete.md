# SSH public key evidence completeness — quick reference

- Check whether the public key is a host key or a user key.
- Review algorithm, reported length and SHA-256 fingerprint from the same public source.
- Compare only independently obtained fingerprints for the intended identity.
- SSH key lengths are algorithm-dependent and not directly comparable.
- Different algorithms or rotation may produce multiple valid host keys.
- Equal digest text is not proof of trust, possession or successful authentication.

Completeness is not correctness or a finding.

## Documentary value validation
A repeated clause, an unsupported value or an invalid numeric/date format is unresolved, even if its label is present. Compare with the original capture. A structurally valid summary is not evidence that the underlying measurement was accurate.
