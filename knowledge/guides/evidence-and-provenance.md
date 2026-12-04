# Evidence and provenance

## Learning objectives
- Distinguish raw evidence, normalized facts and interpretations.
- Explain what a cryptographic digest can and cannot prove.
- Record evidence in a form another reviewer can understand.

## Evidence model
Raw evidence is the original captured material. A normalized observation is a structured interpretation of part of that material. A conclusion combines observations under stated assumptions. Each layer should preserve a link to the previous one, rather than replacing it. This makes later corrections possible without rewriting history.

SHA-256 can help establish whether the same sequence of bytes is still available. It does not prove that the contents are truthful, complete or produced by an authorized source. A source may be stale, incomplete or fabricated before it is hashed. The surrounding collection record therefore matters as much as the digest.

A reproducible evidence entry records the mission, relevant machine or service, collection time, source, applicable tool or document version, and any transformations. Retain the original when permitted, but do not collect unrelated personal or sensitive material merely for completeness.

## Worked example
Two synthetic inventory records describe the same HTTPS endpoint. The first records version 2.0; the second records version 2.1. Both files have distinct hashes. The hashes demonstrate that the files differ, not that 2.1 is correct. The second may be newer, may represent a reverse proxy, or may use a different identification method. Preserve both records and explain which interpretation is current and why.

## In ARX
Import a structured inventory and inspect the service history. Review the original input where available. If a parsed field is incorrect, enter a new sourced observation rather than modifying the original artifact. Attach supporting evidence to the corresponding review. A review result should identify its limitations and refer to supporting observations.

## Knowledge check
1. Can equal SHA-256 digests establish source authenticity by themselves?
2. Why should a normalized field retain source information?
3. What should happen when a later observation contradicts an earlier one?

## Answers
1. No. They support byte integrity, not the identity or truthfulness of the source.
2. To enable verification and correction without losing the original context.
3. Preserve both observations and document the reason for the current interpretation.

## Quick reference
- Preserve the original when authorized.
- Record time and provenance.
- Distinguish observation from conclusion.
- Explain transformations and limitations.
