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

## References

- https://www.rfc-editor.org/rfc/rfc4954
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
