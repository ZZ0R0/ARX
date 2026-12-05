# File integrity and approved reference evidence

## Learning objectives
Distinguish byte integrity, authenticity, ownership and effective access. Compare files against a trusted reference without treating a change as evidence of compromise.

## Model
A cryptographic digest maps arbitrary bytes to a fixed-size output. SHA-256 returns 256 bits, normally written as 64 hexadecimal characters. For two explicitly supplied files, an equal length and digest provides strong practical evidence of equal bytes. Different digests establish different bytes for the supplied captures; they do not establish why they changed. Hashing does not authenticate the publisher of a manifest. A valid signature verified against an independently trusted key is a separate provenance mechanism.

File identity is a separate problem. Two files named `config.txt` in different directories need not represent the same resource. ARX's restricted manifest uses exact, case-sensitive unique file names; the reviewer must establish that both sides refer to comparable resources. It rejects duplicate selected names and paths rather than guessing the intended mapping.

## Worked example
An approved synthetic manifest describes an empty file, an example configuration copy and one other file. The supplied set contains the same empty file, a changed configuration and an unlisted file. The four results are one match, one difference, one not-supplied declaration and one unlisted selection. A subsequent reviewer must confirm whether the changed configuration is an approved update. The not-supplied file may still exist elsewhere; no disk search was performed.

## In ARX
1. Obtain the manifest from an independently approved reference and record its revision, source and capture scope.
2. Select the local copies explicitly. Do not select private keys, credentials or other sensitive materials unnecessarily.
3. Confirm comparable names and scope, then calculate SHA-256. Review all four categories.
4. Attach the summary to the relevant investigation. The original manifest and files remain external; the summary contains names, sizes, digests and context only.
5. Record a conclusion separately, including unresolved identity, provenance or intended version questions.

## Questions and answers
- Can a digest mismatch distinguish a legitimate update from tampering? No, it establishes only a difference in the selected bytes.
- Does an omitted selection establish absence on the originating host? No.
- Does a matching digest establish publisher identity? No; trust in the reference must be established independently.
- Can a matching file hash establish correct ACLs or runtime configuration? No; neither is covered by the byte comparison.

## Limits
No directory traversal, live host access, signature verification, malware verdict or permission evaluation. A reference and observations must be explicitly supplied. The scope and names may be confidential even without original bytes. The evidence register is not fully encrypted.
