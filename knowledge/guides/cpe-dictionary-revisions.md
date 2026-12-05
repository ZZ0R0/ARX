# CPE dictionary identifiers and revision evidence

## Learning objectives
Read a CPE 2.3 formatted-string name, distinguish the eleven attributes, explain deprecation and replacement records, and review the limitations of a dictionary page comparison. Do not equate naming evidence with an installed product or with an affected configuration.

## Structure of a formatted name

After `cpe:2.3:`, the attributes appear in this order: part, vendor, product, version, update, edition, language, software edition, target software, target hardware, other. Part distinguishes applications (`a`), operating systems (`o`) and hardware (`h`). The remaining attributes describe a product class, not an individual device. The unescaped separator is a colon; an escaped colon inside a value must not be interpreted as a separator. A bare asterisk represents ANY; a bare hyphen represents NA (not applicable), not an empty string. An escaped asterisk is not a wildcard. Other wildcard expressions require a dedicated name-matching implementation.

For example, `cpe:2.3:a:example_training:component:1.0:*:*:*:*:*:*:*` is a synthetic declaration with a specific vendor, product and version, and ANY in the remaining seven attributes. It does not assert that version 1.0 is installed. A UUID is a dictionary record identifier, not a component's deployment identity.

## Publication changes

A record can be marked deprecated and may declare replacement names. A replacement relationship expresses a dictionary publisher's naming decision; it does not by itself establish equivalence of deployed software, version ordering or a patch. An absent replacement in a supplied page may simply occur on another page. Compare pages collected with the same filters and coverage; retain each digest, original publication metadata and retrieval scope. A page may be incomplete even if it is valid JSON.

## Worked review in ARX

Open Library > Reference catalog > CPE dictionary revision review. Supply the two fictional files in `docs/examples/knowledge/synthetic-cpe-before.json` and `synthetic-cpe-after.json`. The 1.0 component record changes from not marked deprecated to deprecated with a declared 2.0 replacement. The 2.0 name occurs only in the later page, the `other` name occurs only in the earlier page, and the `legacy` name is unchanged. The review does not conclude that a component was upgraded, removed or patched. Inspect each attribute and record separately why the original dictionary declaration was revised. The tool compares exact formatted strings, UUIDs, deprecation flags and replacement-name lists, not complete records or WFN matching semantics. Unsupported characters are rejected rather than silently normalized.

## Review questions

1. Why are ANY and NA not equivalent? ANY leaves an attribute unconstrained, while NA indicates that it is not applicable.
2. Does a declared replacement prove that two deployed components are interchangeable? No: it is dictionary evidence, not a deployment or compatibility assertion.
3. Why is an earlier-only name not evidence of deletion? Page boundaries, filters and publication coverage may have changed.
4. Why preserve the SHA-256 digests? They identify the supplied bytes, but do not authenticate the publisher.

## Sources for further study

- NIST CPE Naming Specification 2.3: https://csrc.nist.gov/pubs/ir/7695/final
- NIST CPE Name Matching Specification 2.3: https://csrc.nist.gov/pubs/ir/7696/final
- NVD Products API: https://nvd.nist.gov/developers/products
