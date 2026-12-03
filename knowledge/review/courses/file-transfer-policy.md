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

## Architecture and distinctions

FTP separates control and data channels; active and passive modes establish the data connection differently. FTPS is FTP with TLS and may protect the control and data channels separately. SFTP is an SSH subsystem, not FTPS. TFTP uses a simpler message model, commonly UDP, and has no built-in authentication equivalent to SSH. Do not treat all file-transfer protocols as interchangeable.

## Worked example — synthetic evidence

A synthetic inventory identifies FTP on TCP 21 and SSH on TCP 22. A configuration record describes a read-only publication folder. It does not show whether FTPS is required, whether SFTP is enabled, or whether the same identity exists in both services.

## Recording the result in ARX

- Confirm the observed protocol rather than relying solely on the port.
- Separate transport configuration, resource ownership and file permissions.
- Record read, write and listing permissions as different outcomes; retain unknown when evidence is absent.

## Evidence checklist

- Protocol and listener
- Transport protection
- Resource owner
- Specific permission outcome


## References

- https://www.rfc-editor.org/rfc/rfc959
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
