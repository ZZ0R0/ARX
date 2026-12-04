# MQTT broker and topic model: quick reference

## Record

- Broker role and ownership
- Documented topic namespace
- Recorded transport and authorization policy

## Check

- Distinguish broker from client and from upstream applications.
- Compare the recorded transport to the approved architecture and classify the source of each fact.
- Use existing policy evidence to document topic ownership, without sending or subscribing to messages.

## Avoid assuming

- A topic label is not proof of permission to read it.
- QoS 0, 1 and 2 have different delivery guarantees; none gives a permission guarantee.

A TLS endpoint can still have an overly broad application policy.

Reference: https://docs.oasis-open.org/mqtt/mqtt/v5.0/mqtt-v5.0.html
