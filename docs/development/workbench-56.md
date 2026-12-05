# WB-56 — Batch local maintenance review

Home > Local Debian package inventory > Debian security maintenance review. Collect the local computer's dpkg database, load a local tracker snapshot, select one to 100 verified archive-origin source declarations and enter the exact suite. Selection survives filtering and pagination. Changing the selection, suite or tracker invalidates approval and review. A new inventory digest resets the component. No select-all assumption about origin is made.

Run the explicit review. Source errors, unlisted sources and listed sources without CVE rows are separate; aggregate counts count source/reference pairs, not distinct CVEs. Detail views preserve the exact source name/version and distinguish maintenance states. Limits: 25,000 CVE rows per source, 50,000 total, 128 MiB source snapshot. Exceeding the total cap rejects the batch. JSON processing remains synchronous in the frontend and large snapshots may temporarily occupy significant memory.

Copy the versioned JSON review explicitly (8 MiB limit). It contains source coordinates, results, errors, counts, exact suite, inventory and tracker digests, snapshot filename and review time. It is not authenticated, does not establish a confirmed vulnerability, is not written automatically, and should be handled as local inventory data. Clipboard availability depends on the desktop environment. Snapshot origin/date and installed package archive origin are human assertions. No remote targets, automatic fetching, updates or exploit lookup. The existing single-source comparison semantics remain unchanged.

No dependency, migration, IPC or rule changes. Full frontend/native compilation and desktop reception remain pending.
