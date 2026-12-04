# RFB remote display and session boundaries

## Principle

The Remote Framebuffer protocol carries display updates and input events. Display access and operating-system privileges are separate concepts. Implementations may use different transport and security negotiation mechanisms.

## Investigation from existing evidence

- Identify the intended service from the owner-approved inventory.
- Separate a remote display session from the principal logged into the host.
- Review existing session metadata and record any uncertainty.

## Interpreting observations

- A port commonly associated with VNC is not proof of an RFB implementation.
- A recorded display session is not proof of administrative privileges.

## Worked example (synthetic)

A synthetic desktop host has tcp/5900 recorded as VNC. No session is recorded, so the session state remains unknown.

**Important:** Avoid recording screenshots containing unrelated personal information.

## Record in ARX

- Intended display role
- Transport and authentication policy
- Recorded session ownership

Store the original source and observation time. Use an explicit unknown when evidence is missing. Separate the facts from their interpretation; a service label is an observation, not proof of identity, authorization or compromise.

## Review questions

- Which observation supports the recorded protocol?
- Which claim is still unknown?
- Which source would support the documented policy?

## References

https://www.rfc-editor.org/rfc/rfc6143

Related study area: service inventory and protocol literacy. The HTB Footprinting link is a general study reference, not a claim that the module covers this specific protocol.
