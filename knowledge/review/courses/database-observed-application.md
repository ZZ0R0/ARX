# Review database role and object permissions

## Principle

Database engines distinguish instance authentication, database membership, role membership and object-level privileges. A principal that can connect may still have restricted access to schemas, tables and operations. Operating-system privileges are separate from database roles.

## Method

- Identify the product and intended database application from approved inventory.
- Review documented role and object permissions for the approved assessment context.
- Record observed permissions and explicit unknowns without storing credentials.

## Interpretation

- Instance connection does not establish object access.
- Database administrative roles do not necessarily imply host administrative privileges.

## Limitations

No database connection, query or exploitation commands are generated.

## Architecture and distinctions

An application-to-database relationship is directional: the application consumes a database service, but a database listener does not prove which applications use it. A database cluster may use virtual addresses, replicas and separate administrative listeners. A service identity is distinct from the user who operates the application.

## Worked example — synthetic evidence

A synthetic application `Portal` on 192.0.2.71 has a documented dependency on `Data service` at 192.0.2.72. The inventory includes PostgreSQL on the second host. The dependency is supported by an architecture record, but the record contains no assertion about database privileges or whether the application can reach that listener at the current time.

## Recording the result in ARX

- Record the application and database separately; attach the configuration or architecture record that explicitly identifies the dependency.
- Distinguish a declared dependency from an observed successful connection. Record the date and direction of the relationship.
- Identify the database role and network context only from independent evidence.

## Evidence checklist

- Application identity and service role
- Source and target of dependency
- Evidence timestamp
- Declared versus observed connectivity


## References

- https://csrc.nist.gov/pubs/sp/800/115/final
- Related public learning module: https://academy.hackthebox.com/course/preview/footprinting
