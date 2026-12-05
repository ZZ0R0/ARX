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

## SPDX package declarations

An SPDX 2.2/2.3 JSON document identifies packages with document-local `SPDXID` values. Those identifiers are not globally stable. For example, two documents can both use `SPDXRef-Package-A` for unrelated software. Treat `name`, `versionInfo` and package-manager external references as separate claims. A PURL is a structured identifier, not evidence that the package is installed or loaded. `NOASSERTION` and missing values express uncertainty; they should not be converted into a guessed version.

When comparing independently produced inventories, first establish their generation scope: build inputs, resolved dependencies, installed packages, image filesystem or runtime observation. A missing row can reflect a different collection scope rather than removal. Record producer and timestamp from the original source, preserve the original document, and explain which independently verified information supports the review. ARX's subset reader does not interpret relationship graphs, file-level declarations, license expressions or download locations. It refuses duplicate package IDs and multiple distinct PURL claims within one package rather than picking one arbitrarily.

## Linking a review to an investigation

Open the existing investigation and choose **Review an imported security report**. Load the original local report, inspect selected rows and describe the scope and limitations. Save a summary as evidence linked to that investigation. This is a review attachment, not a confirmed finding, an automatic change of investigation status, or a full inventory. Review confidential text before saving. Keep the original file independently and compare its SHA-256 with the recorded digest if provenance is later questioned. Close the investigation only when the separate outcome is supported.

## Comparing two inventory snapshots

Use the earlier and later reports from the same declared collection scope. Record the producer, artifact digest and collection date separately; identical package coordinates are not identical artifact digests. ARX compares a conservative subset of plain versioned package URLs by their exact coordinate (ecosystem and path), only where the version in the URL agrees with the row's version declaration. It does not normalize encoded names, qualifiers, subpaths, ecosystem aliases or version ordering. Do not remove qualifiers to force a match: architecture and distribution can be relevant identity dimensions.

A coordinate appearing exactly once in both inventories can have equal or different declared version strings. Different does not mean newer, patched or vulnerable. A coordinate seen only in one report is not necessarily installed or removed; the generator's scope or detection behavior may have changed. Multiple declarations for a coordinate remain ambiguous, even if they happen to have identical version strings. Unsupported identities remain unresolved and are not matched by display name.

In Imported reports, choose Compare two software inventories. Load the two originals and verify the displayed SHA-256 digests. Review the category filters, select the relevant groups and document scope and limitations. The same panel is reachable from an investigation. Save the selected comparison as evidence; retain the originals. Large ambiguous groups must be reviewed in the originals rather than silently truncating the saved evidence. This review does not change inventory facts or the investigation outcome automatically.

Exercise: use the two fictional inventory fixtures. Explain why alpha's declared version changed, why beta and gamma are only seen in one report each, why the duplicate coordinate cannot be paired and why the qualified and missing identifiers remain unresolved. Identify independent evidence needed before asserting that a package was actually removed or upgraded.

## Declared dependency structure

The dependency review in Imported reports or the application dependency recommendation inspects bounded CycloneDX and SPDX JSON documents. Identifiers are local to the supplied document. Duplicate identifiers and unresolved references require review, not automatic merging. Strongly connected components identify cycles among the unambiguous resolved declarations. No inferred runtime connectivity, authorization or vulnerability follows. Only `DEPENDS_ON` and `DEPENDENCY_OF` SPDX relationships are interpreted, and external/service references remain unresolved. The original source SHA-256 and structural counts can be attached without retaining identifiers.
