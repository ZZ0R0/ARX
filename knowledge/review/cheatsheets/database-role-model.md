# Review database role and object permissions — quick reference

## Capture

- Database ownership
- Principal and role model
- Permission evidence

## Interpret

- Instance connection does not establish object access.
- Database administrative roles do not necessarily imply host administrative privileges.

## Boundary

No database connection, query or exploitation commands are generated.

## Database authorization and session context: decision checklist

- Engine, database and principal namespace
- Active role or documented membership
- Schema/object and exact operation
- Policy source and recorded decision

## Case reminder

No. Record account, role, view and authorization decision as separate facts. Compare only the documented read decision against the policy row with matching resource and action. The scope of underlying table access and other application identities remains unknown. Preserve the product, database and session context, not the contents of the view.
