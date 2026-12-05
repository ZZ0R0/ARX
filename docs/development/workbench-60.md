# WB-60 — Capture evidence intelligence

New standalone TypeScript parser of classic PCAP 2.4 (both byte orders, microsecond and nanosecond variants) and PCAPNG 1.0 section, interface, enhanced and simple packet blocks. Bounds: 16 MiB input, 250,000 records/blocks, 256 interfaces. Checks framing, packet lengths, timestamp fractions and interface references, counts recognized records and original/captured lengths. PCAPNG other blocks and options are not interpreted; section length declaration and link-layer payload are not validated. No live capture, packet decoding, external program invocation, automatic finding or automatic context update.

## Reception

- Compile and open Imported reports or one of four advice inspectors (fingerprint, DNS role, RPC service boundary, recorded HTTP metadata). Confirm scope before selecting a capture. Try the synthetic capture fixtures in `docs/examples/ingestion`.
- Classic PCAP: 3 records, one truncated and one timestamp regression. PCAPNG: two sections, two interfaces, three recognized packets, one truncated, one untimed. Check both source digests and per-interface counters; do not compare timestamps across sections.
- Verify truncated file framing, invalid timestamp fractions, unknown interface references and invalid block trailer lengths are rejected. No raw bytes or payload are attached. Explicit review context is required before copy/attach. The library stores a workspace-wide summary; advice attachment reuses the existing checked investigation workflow.
- The original file is not retained. Structural review is not a full PCAPNG validator, packet loss measurement or Wireshark replacement. Current release pipeline remains compilation, commit and push only. Full frontend/native compilation and UI reception remain local.
