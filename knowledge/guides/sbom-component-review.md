# Software component inventory and version evidence

## Learning objectives

Understand the difference between a declared dependency and deployed software, interpret component coordinates, and document uncertainty without converting an inventory into a list of confirmed vulnerabilities.

## Identity and provenance

A software bill of materials (SBOM) lists components identified by a producer. CycloneDX can describe applications, libraries, operating systems, containers and other component types. A name is not necessarily unique. A package URL (PURL) captures package ecosystem and coordinates; a bom-ref identifies an object within one BOM and need not be stable across BOMs. A CPE name uses a different vocabulary designed to describe product classes. None of these identifiers is itself proof of a vulnerable installation.

A lockfile-based SBOM describes resolved dependencies, while an image-derived SBOM describes artifacts detected in a particular image. A runtime inventory may report yet another set of components. Build-only dependencies, optional modules, vendored code and dynamically loaded libraries make these scopes different. A nested component relationship does not alone establish that one component calls another, or that either is reachable in production.

## Version interpretation

Version strings are meaningful only within an ecosystem or vendor scheme. Numeric segments, prerelease identifiers, epoch values, distribution revisions and downstream patches have different ordering rules. A package manager's version comparator should be used for its own ecosystem. Do not compare arbitrary strings lexicographically or strip distribution suffixes. Distributions can backport fixes while retaining an older upstream version in the displayed package identifier. Use authoritative package records and vendor security bulletins for patch status.

## Review workflow

1. Identify the source artifact and its digest, generation tool, collection time and environment. Distinguish intended build inventory from observed deployed inventory.
2. Inspect the root component and the relevant entries. Preserve ecosystem, component coordinates and the exact declared version. Do not silently deduplicate two rows merely because they share a name.
3. Check missing versions, identifiers and scope information. Mark missing values as unknown rather than inventing defaults.
4. If a security bulletin is independently selected for review, examine the authoritative product definition, version semantics, relevant environmental constraints and vendor patch guidance. Keep the bulletin review separate from inventory claims.
5. Document which facts are independently verified and which are only producer declarations. Retain the original BOM and record the digest of the source used.
6. After rebuilding or upgrading, generate a fresh inventory and compare the underlying artifact identities, not merely display names.

## Example

A fictional library is listed twice: once with a package coordinate and once with a different bom-ref under a nested application. These may represent two copies, two declarations of one component, or different builds. The correct conclusion requires information from the generator and artifact provenance. A missing version cannot be treated as version zero or as the latest release.

## ARX limitations

Imported reports reads root and nested component identities, declared versions, types and package references. It does not resolve dependencies, verify package identity, evaluate licenses or correlate components with CVEs. It deliberately omits embedded vulnerability statements. The selected summary is partial evidence and must not be used as a complete SBOM export. Keep the original file.

Reference: CycloneDX JSON specification; Package URL specification; relevant package manager and vendor security documentation.
