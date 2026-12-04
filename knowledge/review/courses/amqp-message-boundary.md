# AMQP messaging boundaries

## Principle

AMQP defines a messaging protocol with links, transfers and settlement. Brokers and application clients can have distinct roles. Implementations and versions differ in their terminology and policy models.

## Investigation from existing evidence

- Identify the version using already collected inventory.
- Separate messaging endpoints from management interfaces in the asset record.
- Document the access policy from approved configuration or owner-provided evidence.

## Interpreting observations

- A successful TCP connection is not an authenticated AMQP session.
- Delivery settlement and permissions are independent.

## Worked example (synthetic)

A synthetic message service is listed with no version. Its application protocol and administrative interface are not assumed to be the same.

**Important:** An exposed endpoint does not establish access to a queue.

## Record in ARX

- Broker or peer role
- Version and evidence source
- Documented message access policy

Store the original source and observation time. Use an explicit unknown when evidence is missing. Separate the facts from their interpretation; a service label is an observation, not proof of identity, authorization or compromise.

## Review questions

- Which observation supports the recorded protocol?
- Which claim is still unknown?
- Which source would support the documented policy?

## References

https://docs.oasis-open.org/amqp/core/v1.0/amqp-core-overview-v1.0.html

Related study area: service inventory and protocol literacy. The HTB Footprinting link is a general study reference, not a claim that the module covers this specific protocol.
