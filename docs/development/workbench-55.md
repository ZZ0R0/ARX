# WB-55 — Local Debian source maintenance

## Scope
Local computer running ARX only. Current inventory comes from the fixed read-only dpkg-query IPC; previously saved inventory files are available for comparison, not for advisory matching. No remote or mission parameter is accepted. No automatic network access or package changes.

## Workflow
1. Collect the local installed packages on Home > Local Debian package inventory.
2. Open Debian security maintenance review. Supply a locally obtained official Debian Security Tracker JSON snapshot. The full reference is not included in the archive.
3. Select an installed source package/version declaration, not just its binary name. Enter the exact Debian suite codename. Independently confirm the package archive origin, suite and publication origin/date. Do not apply the comparison to unsupported builds, mixed archives or unknown origins.
4. Review the filtered results and both source digests. Nothing is written to mission data or marked as a confirmed finding.

## Semantics and boundaries
The source version, not binary version, is compared. The zero fix marker has special meaning only with resolved status. Open and undetermined statuses must not be interpreted as fixed based solely on a version. Missing source or suite is inconclusive; repository versions are not fixed-version boundaries. The upstream JSON shape is not a guaranteed stable API. The parser limits input to 128 MiB and each selected source to 25,000 CVE records; JSON decoding is in the frontend and large snapshots may temporarily occupy significant memory. Digests do not authenticate the publisher. No CVE/CPE target correlation or exploit guidance.

Official references: https://www.debian.org/security/ and https://security-tracker.debian.org/tracker/data/json . Format semantics documented in the Debian tracker team's July 2025 documentation change: https://alioth-lists.debian.net/pipermail/debian-security-tracker-commits/2025-July/131195.html .

## Compatibility
Old four-field TSV baselines remain accepted; new collector output has six fields. No database or IPC signature change. Source packages with multiple versions are kept distinct. Synthetic fixture in docs/examples/knowledge/debian-maintenance-example.json uses invented package and CVE IDs and does not describe any real package.
