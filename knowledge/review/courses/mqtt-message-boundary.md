# MQTT broker and topic model

## Principle

A broker decouples publishers and subscribers. Topics route messages; the broker decides which identities may publish or subscribe. QoS describes delivery semantics, not authorization or data integrity.

## Investigation from existing evidence

- Distinguish broker from client and from upstream applications.
- Compare the recorded transport to the approved architecture and classify the source of each fact.
- Use existing policy evidence to document topic ownership, without sending or subscribing to messages.

## Interpreting observations

- A topic label is not proof of permission to read it.
- QoS 0, 1 and 2 have different delivery guarantees; none gives a permission guarantee.

## Worked example (synthetic)

A synthetic sensor broker is listed on tcp/8883. Its transport is recorded but the topic policy is absent; the latter remains unknown.

**Important:** A TLS endpoint can still have an overly broad application policy.

## Record in ARX

- Broker role and ownership
- Documented topic namespace
- Recorded transport and authorization policy

Store the original source and observation time. Use an explicit unknown when evidence is missing. Separate the facts from their interpretation; a service label is an observation, not proof of identity, authorization or compromise.

## Review questions

- Which observation supports the recorded protocol?
- Which claim is still unknown?
- Which source would support the documented policy?

## References

https://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html

Related study area: service inventory and protocol literacy. The HTB Footprinting link is a general study reference, not a claim that the module covers this specific protocol.
