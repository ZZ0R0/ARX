# Internet Printing Protocol and device roles

## Principle

IPP describes printers, jobs and operations. A device can expose printing, discovery and administration interfaces independently. Job metadata can contain personal or confidential information.

## Investigation from existing evidence

- Record the device owner and intended printing network.
- Separate job submission from administration and monitoring in the evidence record.
- Review existing policy evidence for retention and authorization.

## Interpreting observations

- An IPP endpoint does not identify a particular physical device without supporting evidence.
- Job visibility is not evidence of administrative access.

## Worked example (synthetic)

A fictional print server exposes tcp/631. No jobs or job owners are known; only the endpoint is recorded.

**Important:** Do not collect job contents to establish a printer role.

## Record in ARX

- Device ownership
- Printing and administration separation
- Documented privacy policy

Store the original source and observation time. Use an explicit unknown when evidence is missing. Separate the facts from their interpretation; a service label is an observation, not proof of identity, authorization or compromise.

## Review questions

- Which observation supports the recorded protocol?
- Which claim is still unknown?
- Which source would support the documented policy?

## References

https://www.rfc-editor.org/rfc/rfc8011

Related study area: service inventory and protocol literacy. The HTB Footprinting link is a general study reference, not a claim that the module covers this specific protocol.
