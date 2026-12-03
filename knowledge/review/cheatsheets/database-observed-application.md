# Review database role and object permissions — quick reference

## Capture

- Database ownership
- Principal and role model
- Permission evidence
- Explicit resource relationship, or documented unknown

## Interpret

- Instance connection does not establish object access.
- Database administrative roles do not necessarily imply host administrative privileges.

## Boundary

No database connection, query or exploitation commands are generated.

## Evidence checklist

- Application identity and service role
- Source and target of dependency
- Evidence timestamp
- Declared versus observed connectivity

## Example interpretation

A synthetic application `Portal` on 192.0.2.71 has a documented dependency on `Data service` at 192.0.2.72. The inventory includes PostgreSQL on the second host. The dependency is supported by an architecture record, but the record contains no assertion about database privileges or whether the application can reach that listener at the current time.
