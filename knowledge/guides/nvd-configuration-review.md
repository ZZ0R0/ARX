# Reading a published CVE configuration

A public CVE record identifies a reported vulnerability. NVD enrichment can add configuration criteria. A CPE dictionary record identifies a product naming entry, not proof of installation. These objects answer different questions. ARX retains the original publication criteria as documentary references, not verified findings.

## Understand the fields

The group operator describes a logical relationship between child statements. An AND group generally requires evidence of every necessary condition; an OR group offers alternatives. A negated condition changes that logic. The `vulnerable` flag distinguishes the component identified by the publisher as vulnerable from a component that may describe a required environment. It does not assert that a recorded service is affected.

Version boundaries must retain their inclusive or exclusive semantics. Do not compare arbitrary vendor version strings lexicographically or assume they all follow semantic versioning. Distribution packages can carry backported security fixes while preserving the original upstream version in a banner. An edition, build, operating system, module or deployment configuration can matter independently of the visible version.

## Synthetic example

The fictional `CVE-2099-900003` bundled for ARX describes a component between 1.0 inclusive and 2.0 exclusive, and separately names a fictional platform. The top-level group is AND. The example is fabricated; it is not an actual published advisory. The platform flag is false because it represents environmental context. The component flag is true in the publication. Neither flag is an assessment result. A review of a package on an unrelated platform cannot establish all conditions just because the component version looks similar.

## Document a defensible decision

1. Record the publisher, revision and identifier of the selected reference.
2. Confirm product identity from an independent authorized inventory or package record. Preserve uncertainty when only a banner is available.
3. Read the full configuration tree; identify platform, edition and dependency assumptions.
4. Check the vendor security bulletin, distribution patch notes and applicable build information before reaching a conclusion.
5. Record the decision, the evidence supporting it and any unresolved conditions. Missing data is not evidence that a system is safe or affected.

## ARX exercise

Import `docs/examples/knowledge/nvd-configuration-example.json` as an original NVD CVE 2.0 page with shard `training`. Search the exact fictional CVE identifier. Inspect group C1 and its two child nodes. Verify that both boundary names and the two different criterion flags appear. Add a reference review to the journal if desired; the reference alone must not create a finding.

## Check your understanding

- Why is a CPE name not proof of installation?
- Why can a package with an older upstream version already contain a fix?
- What is the distinction between an environmental criterion and an affected component?

Sources: NVD Vulnerability APIs (https://nvd.nist.gov/developers/vulnerabilities), NVD Product APIs (https://nvd.nist.gov/developers/products), and NVD Vulnerability Detail Pages (https://nvd.nist.gov/vuln/Vulnerability-Detail-Pages).
