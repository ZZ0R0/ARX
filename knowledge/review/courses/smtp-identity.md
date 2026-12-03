# Mail identity and authentication boundaries

## Principle

Mailboxes, SMTP submission accounts, envelope addresses and operating-system usernames may be managed by different directories. A string found in a file is not proof that the corresponding account exists or is authorized on a mail server.

## Method

- Review the original identity observation and any explicit graph relations.
- Compare local, mail and directory namespaces using authorized records.
- Record the verified relationship or retain an unknown status; preserve contradictory evidence.

## Interpretation

- Identical labels can refer to unrelated principals.
- A documented alias need not be a login identifier.
- An association with a domain is not evidence of valid credentials.

## Limitations

This review does not generate authentication attempts, candidate passwords or credential guessing lists.

## Architecture and distinctions

SMTP envelope addresses, message headers, submission authentication and mailbox ownership represent different identity layers. A local username may look identical to a mailbox local-part without corresponding to the same principal. Domain aliases and forwarding rules can alter delivery independently of authentication.

## Worked example — synthetic evidence

A synthetic FTP document names `demo-reader`, and a separate mail service is present. The text is evidence that the label occurred in the document, not that the account exists on the mail server. An authorized identity inventory may establish an explicit namespace relationship; absent that inventory the relationship remains unknown.

## Recording the result in ARX

- Record the original text and the service or document that supplied it.
- Distinguish account labels, addresses and verified principals.
- Link identities only when a reliable record supports the association; preserve conflicting observations.

## Evidence checklist

- Original identity label
- Identity namespace
- Provenance
- Explicit association or unknown


## References

- https://www.rfc-editor.org/rfc/rfc4954
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
