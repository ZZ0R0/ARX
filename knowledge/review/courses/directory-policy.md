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

## Architecture and distinctions

A directory namespace organizes principals, groups and resources. LDAP communicates with a directory service, Kerberos supplies tickets, SMB exposes file resources, and RDP or WinRM provides a separate remote administration context. A directory can have multiple domains, and group membership can be nested. Domain co-location is not a trust assertion.

## Worked example — synthetic evidence

A synthetic host has LDAP and SMB, while a second host has RDP. A directory inventory names both machines in the same organizational namespace. This supports membership metadata, but not a claim that the same identity can authenticate to both hosts or that any particular resource is accessible.

## Recording the result in ARX

- Represent each domain and machine as separate nodes.
- Record explicit membership or trust relationships with provenance; distinguish documented and observed information.
- Record each permission observation with its resource, session and timestamp.

## Evidence checklist

- Directory namespace
- Machine membership evidence
- Group membership versus effective permissions
- Observed access context


## References

- https://learn.microsoft.com/en-us/openspecs/windows_protocols/
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
