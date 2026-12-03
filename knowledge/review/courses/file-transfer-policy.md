# File transfer protocols

## Principle

FTP uses distinct control and data channels. FTPS adds TLS, whereas SFTP is a different file-transfer protocol carried by SSH. TFTP has a minimal protocol and different authentication assumptions. Transport protection does not determine file permissions.

## Method

- Confirm the actual transfer protocol and intended access mode from inventory.
- Review documented encryption and access policy; identify the owners of observed resources.
- Record only observed access and preserve evidence of the intended baseline.

## Interpretation

- A transfer service may be intentionally exposed.
- A file name or user label does not prove access to any other service.
- Observed read access differs from write access.

## Limitations

No file uploads, modifications or credential attempts are proposed by this review.

## References

- https://www.rfc-editor.org/rfc/rfc959
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
