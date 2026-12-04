# AMQP messaging boundaries: quick reference

## Record

- Broker or peer role
- Version and evidence source
- Documented message access policy

## Check

- Identify the version using already collected inventory.
- Separate messaging endpoints from management interfaces in the asset record.
- Document the access policy from approved configuration or owner-provided evidence.

## Avoid assuming

- A successful TCP connection is not an authenticated AMQP session.
- Delivery settlement and permissions are independent.

An exposed endpoint does not establish access to a queue.

Reference: https://docs.oasis-open.org/amqp/core/v1.0/amqp-core-overview-v1.0.html
