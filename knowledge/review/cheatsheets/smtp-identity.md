# Mail identity and authentication boundaries — quick reference

## Capture

- Identity provenance
- Explicitly documented namespace relationship or unknown
- No unverified credential claim

## Interpret

- Identical labels can refer to unrelated principals.
- A documented alias need not be a login identifier.
- An association with a domain is not evidence of valid credentials.

## Boundary

This review does not generate authentication attempts, candidate passwords or credential guessing lists.

## Evidence checklist

- Original identity label
- Identity namespace
- Provenance
- Explicit association or unknown

## Example interpretation

A synthetic FTP document names `demo-reader`, and a separate mail service is present. The text is evidence that the label occurred in the document, not that the account exists on the mail server. An authorized identity inventory may establish an explicit namespace relationship; absent that inventory the relationship remains unknown.
