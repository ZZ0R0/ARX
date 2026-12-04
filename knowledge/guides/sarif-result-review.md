# Static-analysis results and false positives

## Learning objectives

Distinguish a tool result from a confirmed finding, explain how source coverage and rule configuration influence results, and preserve a review that another engineer can reproduce without trusting the scanner blindly.

## What the exchange format represents

SARIF is an interchange format for static-analysis results. A document can contain multiple runs, each with a tool driver and result records. Rule identifiers describe the producer's analysis criteria; they are not globally unique across tools. A result can contain a message, level, physical or logical locations, and other metadata. The level is the producer's classification, not a standardized CVSS score or proof of exploitability. Tool configuration, source revision, language support and build environment affect coverage.

An analyzer generally approximates the behavior of a program. A sound approximation of a property may produce false positives; an incomplete analysis may miss violations. A reported data-flow relationship may be infeasible at runtime, and an omitted result may reflect a skipped file rather than an absence of defects. Treat both positive and negative outcomes as evidence with limits.

## Review workflow

1. Identify the source repository and immutable revision, analyzer name/version, rules enabled, analysis date, language and build scope.
2. Retain the original report separately and record its digest. Confirm the source is authorized and exclude confidential snippets or identifiers before sharing.
3. Select a result and read the producer's rule documentation. Determine whether the report refers to a code property, a dependency, or a configuration rule.
4. Review the relevant source and configuration independently. Record what you can establish, which assumptions are still unverified, and whether the issue is reproducible in a controlled environment.
5. Record a disposition: verified issue, false positive with rationale, duplicate of a separately reviewed issue, accepted risk under the responsible owner's policy, or unresolved.
6. After remediation, repeat the same analysis with recorded settings and inspect the relevant code change. A missing result alone does not demonstrate that the issue is fixed.

## Example

A fictional analyzer reports a missing length limit on an input field. The relevant application applies an upstream validated length bound before the value reaches the reported function. Record the upstream rule and its coverage, including whether alternate callers bypass it. Without independent evidence of all relevant paths, the conclusion stays unresolved. This is a review of input-handling controls, not a claim about exploiting the application.

## ARX limitations

The Imported reports view extracts rule IDs, producer levels and inline messages only. It does not interpret source locations, traces, snippets, fixes, fingerprints or external property files. The displayed row identifier is a document-relative path, not a stable issue ID across runs. Saving selected rows produces a workspace-wide summary, not an automatic finding. The original source is required for detailed source review.

## Knowledge check

- Why can two tools assign different levels to the same issue? Their rules, assumptions and severity scales differ.
- Why is a report with zero results not proof of security? Coverage, supported analysis and configuration may be incomplete.
- What is needed for a defensible disposition? An identifiable source, independent evidence, reasoning and stated limitations.

Reference: OASIS Static Analysis Results Interchange Format (SARIF) Version 2.1.0; producer-specific documentation.
