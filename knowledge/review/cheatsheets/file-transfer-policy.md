# File transfer protocols — quick reference

## Capture

- Protocol and encryption mode
- Intended audience and file access policy
- Provenance of resource or identity observations

## Interpret

- A transfer service may be intentionally exposed.
- A file name or user label does not prove access to any other service.
- Observed read access differs from write access.

## Boundary

No file uploads, modifications or credential attempts are proposed by this review.

## Evidence checklist

- Protocol and listener
- Transport protection
- Resource owner
- Specific permission outcome

## Example interpretation

A synthetic inventory identifies FTP on TCP 21 and SSH on TCP 22. A configuration record describes a read-only publication folder. It does not show whether FTPS is required, whether SFTP is enabled, or whether the same identity exists in both services.
