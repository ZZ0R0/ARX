# Sensitive data and assessment records

## Learning objectives
- Recognize sensitive material in assessment evidence.
- Distinguish access permissions, encryption and report redaction.
- Review data handling throughout the assessment lifecycle.

## Data handling model
Collect only material necessary for the agreed assessment. Inventory data, system names, identities and configuration extracts may reveal confidential information even when they contain no credentials. Raw command output and source files can include unrelated material. Classify data according to the agreed handling policy before storing, copying or exporting it.

File permissions restrict ordinary access under the operating system's account model. They do not encrypt file contents. Authenticated encryption protects a ciphertext and detects unauthorized modification under its cryptographic assumptions; it does not protect plaintext already displayed, copied to the clipboard or captured by a compromised endpoint. Redaction modifies a particular output and does not erase the original record or its backups.

## Worked example
A synthetic source record includes an internal hostname and an unnecessary personal identifier. The assessment needs only the transport configuration and the evidence reference. A report should contain the minimum relevant excerpt and a suitable reference, not the entire source. The raw artifact requires its own access and retention decision. Copying an aggregate inventory may reduce exposure, but custom protocol labels or names can still carry sensitive information.

## In ARX
The private-note feature is distinct from the main SQLite records. Do not assume that the full database, imported artifacts or backups are encrypted. Review the destination and permissions of every export. Use the report editor to remove unnecessary sensitive information, and inspect the final artifact before distribution. Keep backup and recovery practices aligned with the agreed retention policy.

## Knowledge check
1. Does redacting a report remove the original evidence?
2. Does a private directory encrypt files?
3. Can an aggregate protocol summary still be sensitive?

## Answers
1. No. Source records and backups are separate.
2. No. Access control and encryption are different protections.
3. Yes. Labels and counts may disclose architecture or confidential names.
