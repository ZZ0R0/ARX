# Fingerprint quality and uncertainty

## Learning objectives
- Distinguish protocol, product, version and deployment identity.
- Assess ambiguous or incomplete fingerprint evidence.
- Explain why a product banner is not a vulnerability finding.

## Metadata model
A service observation describes an endpoint at a particular time. Protocol identification, software product, product version and deployment role are separate attributes. A reverse proxy may present its own banner while the application behind it uses different software. An operator may suppress a version banner, or a distribution may apply security fixes without changing a public upstream version string. An inventory source can also lag behind the running deployment.

An unknown field is a legitimate result. Avoid replacing a blank value with an assumed value based on the conventional use of a port. Likewise, a filtered observation is not equivalent to a confirmed closed endpoint. Preserve the observed state and the source's meaning.

## Worked example
A synthetic service inventory records HTTPS, product Example Gateway, version unknown. A maintained asset register identifies the gateway release as 4.2, but the register was last updated several months ago. The observations support a distinction between the recorded protocol and an unconfirmed release label. They do not establish the running release. A later owner-reviewed configuration record may establish the deployment version, subject to its own date and scope.

## In ARX
Inspect the current fingerprint and its history. Record source and time of a corrected product or version. Keep uncertain values explicit. The knowledge coverage indicator measures whether documentary review rules exist or match; it does not measure vulnerability exposure. If the service is not represented in the catalogue, use the generic documentation review and consult a suitable authoritative source independently.

## Knowledge check
1. Is a known product enough to establish the running version?
2. Does an absent banner establish that no software is present?
3. Does a matched review rule establish a vulnerability?

## Answers
1. No. Separate version evidence is required.
2. No. Missing metadata is not proof of absence.
3. No. The match indicates an applicable review, not a finding.

## Quick reference
- Protocol, product and version are separate.
- Preserve uncertain states.
- Prefer corroborated records to assumptions.
- A catalogue match is not a vulnerability assessment.
