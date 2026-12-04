# From observation to finding

## Learning objectives
- Distinguish a fact, a review conclusion and a finding.
- Separate severity from confidence and evidence quality.
- Produce remediation that can be validated.

## Finding structure
A finding describes an evidenced weakness within a defined scope and the consequences that matter in that environment. It is not simply a product name, an unusual port or an unmatched catalogue entry. A useful finding identifies its affected assets, evidence, technical condition, impact, confidence, limitations and remediation. A reader should be able to understand the reasoning without guessing which observations were used.

Severity estimates the potential impact in context; confidence reflects the strength of the evidence. A potentially severe concern with incomplete evidence is not a confirmed severe finding. Keep the distinction explicit. When a conclusion is inconclusive, document the reason instead of closing it as verified.

## Worked example
A synthetic owner-provided policy states that an internal application must encrypt its transport. A review record indicates the policy is implemented for one endpoint but supplies no configuration evidence for a second endpoint. The second is an evidence gap, not an established policy violation. A defensible report states the exact limitation and identifies the documentation required to resolve it. A confirmed noncompliance finding would require reliable evidence that the actual condition differs from the policy.

A remediation should describe the desired secure state, the affected owner or system, and the acceptance condition. Avoid vague recommendations that cannot be checked. Retain historical conclusions when a correction is recorded so that the report's change history remains understandable.

## In ARX
Use the review result for the outcome of an investigation and attach relevant evidence. Use findings only for evidenced conditions. Review the source references before publishing the report. Remove unnecessary sensitive data and inspect the final exported document independently.

## Knowledge check
1. Does a missing source establish a policy violation?
2. Are high severity and high confidence the same thing?
3. What makes remediation verifiable?

## Answers
1. No; it establishes a limitation or evidence gap.
2. No; potential impact and evidentiary certainty are distinct.
3. A specific desired state and observable acceptance criteria.
