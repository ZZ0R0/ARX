# Review local application dependency evidence

## Principle

A dependency record describes an architectural relationship, not a confirmed communication path, transitive trust, permission or shared security boundary.

Dependencies can be synchronous, asynchronous, build-time or operational. A graph edge without this distinction can be misleading. A documented interface contract defines the intended behavior; actual runtime behavior requires separate observation. Ownership changes, deployment revisions and asynchronous queues can invalidate old assumptions. Distinguish the direction of information flow from the direction of dependency, and record the time and version of the architecture evidence.

## Why ARX suggests this review

An explicit local application-to-application dependency is recorded on a host with HTTP. Review the documented interface and ownership. The rule uses an explicitly recorded local relation and the existence of an open HTTP or HTTPS service on the same host. It does not associate the application with that endpoint.

## Review procedure

1. Read the dependency source and verify the direction and intended meaning.
2. Document interface ownership, version and data classification from approved architecture records.
3. Keep independently verified communication and authorization claims separate; record uncertainties.

## Worked documentary example

A synthetic diagram records that a reporting portal depends on a calculation service. This does not establish which process owns a listener, whether the service is currently reachable, or which operations the portal may request.

## Interpretation

- Dependency does not prove a live connection.
- Transitive dependency does not establish transitive authorization.
- A recorded dependency does not justify access to another application.

## Record in ARX

- Dependency direction and source
- Interface owner and documented purpose
- Trust assumptions and unresolved boundaries

## Limits

Review of explicitly recorded local relationships only. No access, vulnerability, route ownership or authorization inferred. No commands or automated actions.

## References

- https://csrc.nist.gov/pubs/sp/800/115/final (assessment methodology)
- HTB Academy path (topic reference only; original ARX material).

## Technical lesson: Application dependencies and evidence of deployment

A dependency relation can describe source code, build-time requirements, deployed runtime components or communication between services. These are not interchangeable. A source manifest may include development-only dependencies, while an inventory produced from a built artifact describes a different scope. A package name without namespace and version is ambiguous across ecosystems.

A PURL records package coordinates and can include qualifiers or a subpath. It is not a certificate of origin. A package version and a published bulletin are distinct inputs to defensive maintenance decisions; vendor backports and distribution revisions can change the relationship between upstream versions and packaged fixes. Compare inventories only when their provenance and scope are understood.

## Practice case (synthetic, offline)

An approved build manifest lists library alpha as a development dependency. A CycloneDX report for a deployed artifact lists a package named alpha from a different ecosystem. A second inventory produced the following day omits both declarations but does not specify whether it scanned the same artifact.

Questions: Can the two alpha declarations be merged by name? Does absence from the second inventory prove removal? Does the build-time declaration prove runtime loading?

## Worked correction

No. Use the complete ecosystem and identity coordinates, separate source/build/runtime scopes, and retain the artifact identifier and collection method. In ARX, compare the inventories without treating unmatched names as identical, and classify ambiguous or missing declarations as unresolved. Record the dependency relationship only to the application or artifact supported by evidence.

## Evidence checklist

- Dependency type and artifact identity
- Ecosystem, namespace, name and version
- Source and scope of each inventory
- Independent runtime or maintenance evidence

## Review the declared dependency structure

CycloneDX identifies a component within a document using `bom-ref`. A dependency declaration associates an exact `ref` with its immediate `dependsOn` references. SPDX package identifiers are document-scoped; `A DEPENDS_ON B` has the same dependency direction as `B DEPENDENCY_OF A`. Other relationship kinds need separate interpretation. Neither document identity nor a dependency reference is an authorization statement.

Use **Review declared software dependencies** to examine an approved SBOM. The diagnostic counts distinct resolved edges, reports unresolved or ambiguous identifiers, and identifies cyclic components using strongly connected components. Duplicate source declarations are excluded from the resolved graph. An explicitly empty dependency array and the absence of an array for a component are distinct documentary states.

In the synthetic CycloneDX example alpha and beta reference one another; epsilon references itself. Gamma has an explicit empty array; delta has no declaration. Two components reuse the identifier `duplicate`, and `missing` has no matching component. There are three cyclic components, four distinct resolved edges and seven declared edges. These are structural observations only: neither cycles nor missing references establish a defect, compromise or even runtime connectivity. Review generation scope and artifact provenance before requesting corrections.

The saved summary includes source digest, counts, issue categories and reviewed scope; it does not store raw component references or create new graph facts automatically.
