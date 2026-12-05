# Recover missing fingerprint provenance — quick reference

- Source or explicit unknown
- Observation date
- Version confidence

## Avoid unsupported conclusions

- An unknown source reduces confidence, not necessarily accuracy.
- Version strings alone do not prove vulnerability.

Reference: https://csrc.nist.gov/pubs/sp/800/115/final

## Debian package review

- Record name, architecture, full package version, distribution and source.
- Preserve the epoch and Debian revision; do not strip a backport suffix.
- `1.0~rc1` sorts before `1.0`; `1:1.0` sorts after `9.0` in Debian order.
- Use the explicit release-order helper only with reviewed inputs.
- Confirm installed-versus-running component identity and the distribution's published fix status separately.
