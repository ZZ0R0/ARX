# WORKBENCH-51 — Local package inventory and Debian release review

## User value

- The home view can explicitly acquire the local ARX workstation's package declarations rather than requiring a manually prepared inventory. A prior local inventory can be compared after confirming scope. This is not a remote collector and is never attributed to a mission machine.
- Release-order calculations now accept reviewed Debian versions, including epochs, numeric runs, prerelease and distribution suffixes. The same manual calculator is visible in the fingerprint provenance review and NVD worksheet. It neither links a CVE to a target nor establishes patch status.

## Boundaries

- The native worker uses the absolute dpkg-query executable and fixed arguments against the local package database. No user-controlled command, file path, shell or network access. One concurrent collection; eight-second deadline; output bound 4 MiB. No elevation. Only installed declarations appear in the table; the raw TSV also includes package status records. Copying is explicit; nothing is persisted in the workspace.
- Earlier TSV is UTF-8, four tab-separated columns in the same format (status, package name, architecture, full version), no header. Source digest is calculated over UTF-8 bytes. Duplicates and invalid installed records are rejected. At most 25,000 declarations. Both snapshots must describe comparable scope; this is a user assertion, not a verified identity check.
- Debian comparator deliberately rejects malformed and oversized inputs rather than guessing; epoch limited to signed 32-bit range. No universal vendor comparator. Version order alone does not establish a security fix or a running component. Clipboard access depends on desktop WebView support.

## Local validation performed before delivery

The exact fixed dpkg-query arguments were executed on the build environment, producing 1,398 installed declarations successfully parsed by the TypeScript module. Strict TypeScript compilation of the pure modules succeeded. All 576 ordered pairs of 24 sample version strings matched the local dpkg comparator. Additional checks covered the inventory difference categories, an interval boundary and invalid input rejection. Native Rust/Tauri compilation and desktop behavior are not verified here.

## Reception criteria

Compile the complete application. In a Debian-family environment, explicitly enable local collection on the home screen and verify the source digest, pagination and filter. Copy the TSV to a private local file and load it as an earlier baseline; confirm scope and expect equal strings only if nothing changed. Check that the local inventory does not appear in any mission. Open the version provenance or publication worksheet and check Debian ordering with supplied fictional version strings. No automatic launch, network diagnostic or package modification is expected.
