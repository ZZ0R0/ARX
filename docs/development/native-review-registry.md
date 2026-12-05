# Native Review Registry — WORKBENCH-15

## Parcours de réception

1. Ouvrir ARX et créer une démonstration `Cross-machine evidence review` dans Examples.
2. Deux machines et leurs services apparaissent. La relation `depends_on` est une donnée synthétique explicite. La liste de progression contient une revue de cette relation, attribuée à la machine source. Aucun accès n'est déduit.
3. Ouvrir `Native knowledge registry` dans le canvas. Installer `docs/examples/knowledge/inventory-quality-example.json` via le sélecteur de fichier. Le registre passe de 25 à 26 règles si aucun autre pack n'est installé.
4. Sélectionner la machine DEMO-FRONTEND et son HTTPS. La nouvelle revue de version apparaît car le produit et la source sont présents mais la version manque. Enregistrer une version fictive dans l'inspecteur : la règle n'est plus applicable, alors que les autres revues restent dans leur contexte. Les résultats passés ne sont pas supprimés.
5. Vérifier la revue de relation dans la progression. Si une entité liée est archivée ou requalifiée en hypothèse, cette relation n'est plus retenue dans la projection native. Les observations et le journal demeurent conservés.

Aucun accès réseau nécessaire. Ce parcours est un scénario de réception à effectuer localement, pas un résultat de test Tauri attesté.

## Formats et installation

- Les 25 règles embarquées proviennent de `knowledge/review/rules/*.json`. Les cours et cheatsheets associés sont embarqués en Rust par `crates/storage/build.rs`.
- Un pack local est un document JSON unique contenant `schema_version: 1`, `id`, `revision`, `entries`. Chaque entrée contient `rule`, `course_markdown` et éventuellement `cheatsheet_markdown`. Voir l'exemple ci-dessus et `schemas/review-pack-v1.schema.json`.
- Le JSON local doit avoir des IDs de règle uniques commençant par `local-`. Le nom de fichier installé est `<pack-id>.json`. Il ne peut pas écraser un pack existant. Les packs sont des revues documentaires de métadonnées, ne contiennent ni moteur de script ni template de commande extensible.
- `condition: open` correspond à un endpoint ouvert ; `missing-fingerprint` examine les métadonnées nom/produit/version. `protocols: []` signifie tout protocole ouvert. Les alias explicites sont normalisés côté Rust.
- `allPresent` exige tous les champs de la liste ; `anyMissing`, lorsqu'il n'est pas vide, exige au moins un champ manquant. Les seuls champs sont `protocol`, `product`, `version`, `source`. Une valeur vide ou `unknown` est considérée inconnue. Les deux prédicats se combinent avec la condition de base.
- Les règles locales ne peuvent pas ajouter des commandes ni des règles fondées sur une identité. Les anciennes commandes diagnostiques embarquées restent des identifiants prédéfinis résolus côté TypeScript.
- Une installation réussie publie atomiquement un fichier privé sans remplacement. Le répertoire est celui affiché dans l'interface, normalement `~/.config/arx/review-packs`. Pour modifier un pack déjà installé, éditer ce fichier localement puis cliquer Reload knowledge packs. Ne pas mettre des informations de mission ou secrets dans les packs.
- Les packs non valides ou en conflit sont signalés et ignorés. Les limites sont 32 packs, 1 MiB par pack, 128 règles totales, 32 entrées par pack et 4096 correspondances ou relations. Les fichiers non JSON sont ignorés.

## Contrat et limites

`review_context` est une fonction de projection pure côté Rust, recevant les snapshots inventaire/graphe déjà chargés par le frontend. Elle retourne un registre versionné, des correspondances par machine et endpoint, et les revues de relations explicites. Elle ne modifie aucun fait et n'exécute aucun outil. La sélection des règles n'est plus effectuée en TypeScript. Le frontend conserve le classement des suggestions, le rendu des templates prédéfinis et l'orchestration de la progression.

Le résultat est invalidé côté UI dès que le snapshot ou la génération de packs change. Avant d'enregistrer un résultat, les faits et le registre sont relus et la signature de l'étape est recalculée. La cohérence transactionnelle entre les deux lectures SQLite reste un chantier distinct. Le registre utilise SHA-256 pour détecter les évolutions de contenu : certaines anciennes revues contextuelles seront marquées à revoir une fois après la migration. Ce digest n'est pas une signature de confiance ; les packs locaux restent des documents fournis par l'utilisateur.

Les relations intermachines sont des revues de preuve de liens explicitement enregistrés entre deux entités non archivées et observées. Elles ne constituent ni une inférence d'accès, ni une recherche de chemin de compromission. Le moteur ne synthétise pas de commandes offensives. Les packs locaux n'ont pas accès aux processus, secrets, réseau ou stockage de mission.

Les schémas SQLite et les sauvegardes ne sont pas modifiés dans ce lot. Les scénarios JSON sont toujours chargés au build ; les packs documentaires sont chargés à chaud. La couverture complète ATT&CK/STIX, la gestion avancée des contradictions, la conservation de chaque contenu de revue utilisé et les exports avancés restent ouverts dans ROADMAP.md.

## WORKBENCH-22 — Declarative evidence predicates

The bundled catalog contains 37 rules. Every native match now includes `entity_ids`, `relation_ids`, and `reasons`. The frontend checks the returned IDs against the same snapshot and includes the reasons and evidence revisions in the investigation change token. The matching scope is a registered machine, not a particular service: a rule never establishes that an entity belongs to a service simply because it appears on the same host. Cross-machine review remains a separate projection. Existing context reviews may become stale once because their change-token format has evolved.

New bundled rule fields (combined by AND with the existing condition):

| Field | Semantics |
|---|---|
| `allEntityKinds` | All listed types have at least one observed or confirmed, non-archived entity on the host. |
| `anyMissingEntityKinds` | At least one listed type lacks such an entity; absence of evidence only. |
| `multipleDomainLabels` | `true` requires at least two distinct normalized domain labels, ignoring case and trailing dots. This signals ambiguity, not a proven contradiction. |
| `relation` | A direct, explicitly recorded same-host edge matching `kind`, `sourceKind` and `targetKind`; direction matters. Both endpoints must be observed or confirmed and non-archived. |

These are bounded built-in review predicates, not a general expression language. Local installable packs retain their metadata-only policy. No changes to the local pack schema. At most 128 entity IDs and 128 relation IDs per match; exceeding this bound fails the projection explicitly. No graph traversal or access inference. The two input snapshots are not yet a unified database transaction.

## WB24 — Reviewed pack installation

Both desktop entry points use a common preview-confirm workflow. `review_pack_preview` returns bounded metadata and original Markdown for human inspection, plus the digest of the submitted JSON. `review_pack_install_checked` verifies the digest and reruns the original validation and publication checks. The old metadata-only contract and limits are unchanged; no automatic execution or additional predicates are enabled for local packs. See `workbench-24.md` for source authoring and acceptance.

## WB25 — Local pack lifecycle

The shared manager in Library and Investigation lists `.json` (enabled files) and `.disabled` (disabled files), including invalid manifests. A disabled pack does not participate in the active registry. Canonical filename `<pack-id>.<extension>` and valid JSON are required for an enable/disable action. No content is deleted. A SHA-256 of exact file bytes is checked before change; enable additionally verifies the currently active rule IDs and capacity. The installation refuses reuse of a disabled pack ID.

A pack marked as an enabled file may be ignored by the registry due to conflict; the warnings identify these cases. Invalid or noncanonical files are visible but require manual correction. The manager does not provide in-place update or deletion. One process serializes pack writers; external edits and multiple app instances are not covered by that mutex. Close other instances before managing files. Existing investigations are not removed when the rule disappears. The content of the pack is global configuration, not part of mission SQLite backups. Keep original authored packs separately.


## WB-40 — Approved diagnostics

The embedded `knowledge/review/diagnostics.json` describes six fixed diagnostic renderers; Rust verifies the descriptor set against the compiled capabilities. Local packs may now reference `http-head` or `dns-soa` in `command`, with a nonempty explicit compatible protocol list and respectively `metadataMissing: http` or `metadataMissing: dns-soa`. This supersedes the older blanket restriction on command references. A pack cannot define shell syntax, launch a process, or add a new renderer. The native preview shows the reference. The adapter opens from a matching missing-evidence recommendation. For TLS transport handshakes, the output requires manual interpretation and is not accepted as a certificate summary by assumption.

## Endpoint-aware evidence (WB-62)

See `workbench-62.md`. Entity predicates now evaluate host-wide and exact-endpoint facts; cross-endpoint local relations are not single-endpoint evidence. Bundled `endpointEntityKinds` requires all listed observed/confirmed kinds to be explicitly linked to the endpoint. Local packs cannot declare it.

## WB-64 — Documentary gap predicates

The new `endpointMissingEntityKinds` predicate is an exact-endpoint documentary gap, activated only in combination with disjoint positive `endpointEntityKinds`. See `workbench-64.md`. Local packs now support both predicates for application, configuration and share facts, plus the existing metadata completeness predicate, subject to explicit protocols, open condition and no command. This supersedes the earlier bundled-only restrictions for these particular fields. Existing limits, exclusions and human confirmation remain unchanged. The native preview lists all three predicates.
