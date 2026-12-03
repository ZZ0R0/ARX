# Directory and remote-access services

## Principle

LDAP represents directory objects and attributes; Kerberos issues tickets for authentication; SMB provides resource sharing; remote administration protocols expose separate session boundaries. Their presence does not prove a shared directory or domain trust.

## Method

- Record the protocol role and whether the domain is supported by explicit evidence.
- Review the graph's identity, group and resource relationships with their provenance.
- Compare authorized permission observations against expected least privilege.

## Interpretation

- Group membership and effective resource access are different facts.
- A domain label does not establish a trust relationship.
- An open RDP port does not imply permission to log in.

## Limitations

Do not infer credentials, lateral access or elevated privileges from co-location.

## References

- https://learn.microsoft.com/en-us/openspecs/windows_protocols/
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
