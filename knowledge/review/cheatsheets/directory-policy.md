# Directory and remote-access services — quick reference

## Capture

- Role and namespace
- Documented access boundary
- Observed group or resource relationship

## Interpret

- Group membership and effective resource access are different facts.
- A domain label does not establish a trust relationship.
- An open RDP port does not imply permission to log in.

## Boundary

Do not infer credentials, lateral access or elevated privileges from co-location.

## Evidence checklist

- Directory namespace
- Machine membership evidence
- Group membership versus effective permissions
- Observed access context

## Example interpretation

A synthetic host has LDAP and SMB, while a second host has RDP. A directory inventory names both machines in the same organizational namespace. This supports membership metadata, but not a claim that the same identity can authenticate to both hosts or that any particular resource is accessible.
