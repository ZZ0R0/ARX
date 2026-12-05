# ARX — Roadmap métier révisée (WORKBENCH-65)

Objectif: alpha exploitable sur un laboratoire autorisé, puis V1 réceptionnée. Priorité P0: coeur métier. Aucun engagement de date de livraison sans compilation et réception réelles. Le 4 décembre est la cible souhaitée pour une première utilisation, pas une certification de disponibilité. Les lots WB-34 à WB-37 sont des regroupements de travail, non des délais garantis.

## Règles de réalisation

- Geler le reporting, les sauvegardes, l'administration et les refontes visuelles hors défaut bloquant.
- Un seul moteur de décision; Rust porte les règles, les paramètres, puis le classement et la progression. React rend les résultats et ne réimplémente pas les prédicats.
- Faits enregistrés, hypothèses séparées, provenance, scope explicite. Aucun déclenchement automatique d'un outil. Pas de chaînes de compromission, de sélection de modules d'exploitation ou de dictionnaires d'attaque contextualisés.
- Les fonctionnalités sont déclarées livrées en sources, compilées, puis réceptionnées distinctement. Pas de promesse de couverture exhaustive HTB/OSCP/Root-Me.

## P0 — WB-34 : Intelligence et premier collecteur hors ligne

| Critère | Etat source WB-34 | Réception attendue |
|---|---|---|
| Matching natif + résolution des diagnostics | Livré | Vérifier trois familles de templates existantes, IPv4/IPv6, protocole, domaine manquant/ambigu |
| Revue des lacunes HTTP et TLS | Livré | Une preuve confirmée remplace le gap uniquement sur son endpoint |
| Packs de métadonnées extensibles | Livré | Installer le pack exemple sans recompilation; désactiver/réactiver |
| Acquisition locale de certificat PEM | Livré | OpenSSL fixe, délai borné, refus des clés, prévisualisation humaine |
| Registre CVE documentaire par ID | Livré, mémoire seulement | Importer un fichier JSON normalisé, rechercher un ID exact, vérifier source/remédiation |
| Classement, pipeline natifs et réévaluation incrémentale | Ouvert | Mêmes suggestions pour mêmes données; invalidation limitée aux faits réellement utilisés |
| Modèle de faits typés, association par ID d'endpoint | Ouvert | Migration, provenance et absence de collision intermachines |

## P0 — WB-35 : Knowledge Platform

- Importer et indexer ATT&CK STIX avec version et dépréciations. Mesurer la couverture documentaire sans confondre référence et technique observée.
- Référentiel de bulletins publics local, recherche explicite et remédiation. Décrire les correspondances CPE/versions, incertitudes, rétroportages et validation indépendante; aucune sélection d'exploit.
- Catalogues de compétences originaux par domaine, références officielles HTB Academy/OffSec/Root-Me; pas de copie des cours privés ou de solutions d'examens. Inventaire de couverture par objectif, pas par nombre de fichiers.
- Registre documentaire des outils, dont Metasploit, et inventaire générique de wordlists locales. Pas de recommandations d'attaque à partir des cibles, comptes ou secrets observés.
- Critère: documents et règles importables, provenance claire, recherche et revue cohérentes. Le corpus entier de chaque plateforme ne constitue pas un objectif réaliste dans la journée.

### Etat source après WB-35

- Import transactionnel des bulletins normalisés dans le catalogue SQLite, recherche et revue documentaire par ID. Conversion hors ligne de pages NVD 2.0 CVE et CPE en packs de références séparés; pas de jointure automatique avec les cibles ni d'évaluation des expressions d'applicabilité.
- Sélection des versions STIX les plus récentes avant exclusion des objets dépréciés/révoqués. La revision du pack représente le dernier `modified` actif, pas nécessairement la version officielle ATT&CK.
- Index pédagogique thématique local: 12 domaines, 55 sujets mappés, 10 guides indépendants, 8 références d'outils. Les domaines sans cours spécialisés restent affichés. Pas de couverture officielle des objectifs ou des labs.
- Inventaire de métadonnées des listes locales en CLI seulement. Pas de sélection de dictionnaires. Metasploit reste un lien documentaire et un contrôle de présence; aucun lancement de module.
- Restent ouverts: corrélation d'applicabilité CVE/CPE, enrichissement des recommandations natives, collecteurs supplémentaires et réception fonctionnelle. Les données publiques complètes ne sont pas distribuées avec ce lot.

## P0 — WB-36 : Acquisition et productivité

- Registre d'adaptateurs déclarant formats, capacités, limites, provenance, échecs et méthodes de revue.
- Collecteurs d'inventaire/diagnostic explicitement choisis dans le périmètre autorisé, avec arguments bornés, pas de shell générique, délai, annulation et séparation des sorties. Prioriser les importeurs structurés existants; aucun lancement de module d'exploitation.
- Transformer résultats en faits prévisualisés; accepter, corriger ou rejeter avant stockage. Préserver la séparation entre observations, hypothèses et findings.
- Templates diagnostiques contrôlés, liaison à l'endpoint exact, refus des ambiguïtés et paramètres invalides. Pas de génération de commandes de compromission, brute force ou sélection de wordlists ciblées.
- Critère: un parcours continu depuis l'inventaire jusqu'à l'observation, la revue et la prochaine suggestion sans navigation superflue.

### Etat source après WB-36

- Registre de quatre adaptateurs de métadonnées (HTTP, certificat, DNS SOA, empreinte publique SSH), import UTF-8 ou collage, aperçu de faits et provenance. Le DNS accepte une ligne SOA ou une réponse dig unique contenant exactement une réponse SOA. Les autres résultats restent des notes manuelles.
- Quatre nouvelles règles natives, par paire lacune/revue, ciblées sur le service enregistré. Réutilisation des diagnostics HTTP et DNS depuis les règles de lacune; aucune exécution réseau automatique. Les packs locaux peuvent utiliser les deux nouveaux types de métadonnées.
- Depuis une suggestion de lacune, accès direct à l'adaptateur correspondant et validation transactionnelle. Un fait enregistré fait disparaître la lacune au prochain recalcul et peut déclencher une revue. La liaison à l'endpoint utilise toujours une convention de libellé et non une clé étrangère.
- Nouveau scénario synthétique à deux machines, 59 règles, 118 cours/cheatsheets, 10 guides et 13 scénarios. Vérification stricte des parseurs TypeScript et assertions synthétiques; moteur Rust et interface complète non exécutés.
- Ouvert: collecteurs réseau intégrés, corrélation automatique CVE/CPE, classement/pipeline natifs, vraie association des faits aux endpoints, couverture pédagogique et réception. Les templates existants restent des diagnostics bornés et le collecteur natif reste la lecture locale de certificat public.

## P0 — WB-37 : Réception fonctionnelle

- Compilation frontend + Rust release, puis profil isolé. Vérifier création, import, modifications, disparition/apparition des suggestions, réouverture et erreurs. Vérifier sauvegarde/restauration et séparation des missions.
- Rejouer les scénarios synthétiques, puis utilisation manuelle autorisée. Classer les suggestions inutiles, ambiguës, manquantes et corriger les défauts bloquants.
- Qualification du paquet Debian après compilation; ne pas prétendre stabilité sans résultats observés.
- Critère de V1: flux coeur métier exploitable, aucune perte de données connue, limitations documentées et réception réelle. Ne pas annoncer une V1 à partir d'une archive seule.

## Limites présentes

59 règles, 118 cours/cheatsheets et 10 guides, 13 scénarios. Le classement reste TypeScript. Les règles ne constituent pas une couverture complète des techniques. La résolution native couvre les diagnostics existants et ne les exécute pas. L'unique nouvelle exécution intégrée lit un certificat public local; pas de scanner intégré ou de Metasploit. Référentiels CVE/CPE documentaires persistants; pas de corrélation automatique CVE/CPE, ni sélection de wordlists. Compilation Rust/Tauri non effectuée dans l'environnement de livraison. Historique de la roadmap précédente: `docs/development/roadmap-through-wb33.md`.

## WB-37 — Association typée des preuves aux endpoints

- Migration v9: ancre vers une observation de service existante, même machine et mission, type de métadonnée explicite et immuable. Le couple transport/port reste stable après un nouveau fingerprint. Déduplication des faits par périmètre et type, plutôt que par libellé seul.
- Le graphe rattache les nouveaux faits au service correspondant, le moteur exige le type et l'endpoint explicites pour les quatre prédicats de métadonnées. Les autres prédicats restent à l'échelle machine.
- Les anciennes preuves non typées restent lisibles; réimporter via l'adaptateur pour les rendre éligibles aux règles de métadonnées. Pas de migration heuristique des faits historiques.
- Le scénario Typed endpoint evidence vérifie un libellé modifié, un libellé ressemblant à une preuve, un autre endpoint et une hypothèse.
- Sauvegardes compatibles v5 à v9. Les anciens formats sont migrés à l'ouverture.

### Critères métier encore ouverts (non réceptionnés)

| Critère | Etat source WB-37 |
|---|---|
| Association native des faits aux endpoints | Livrée, compilation/réception ouvertes |
| Matching et paramètres natifs | Partiel |
| Classement et pipeline natifs | Ouvert |
| Réévaluation incrémentale | Ouvert |
| Collecteurs intégrés de diagnostic | Partiel, certificat local |
| Bibliothèque et packs | Partiel, 59 règles/14 scénarios |
| Référentiels CVE/CPE, ATT&CK | Import documentaire, pas de rapprochement automatique |
| Référencement Metasploit | Documentation et présence locale |
| Inventaire de wordlists | CLI générique |
| Réception fonctionnelle | Ouverte |

Ne pas déclarer la clôture du coeur métier: les critères ouverts nécessitent encore du développement et une réception. Pas de génération de commandes d'exploitation, ni de sélection ciblée de dictionnaires.

## WB-38 — Native review workflow

- Les états des revues, la validation des dépendances topologiques, les marqueurs d'historique et l'ordre des Next Steps sont calculés par Rust (`review_workflow.rs`). Le frontend projette encore les descriptions de nœuds à partir du snapshot et transmet ces spécifications; ce n'est pas encore un planificateur métier entièrement natif ni une réévaluation incrémentale.
- Conservation du format v1 du marqueur et du hachage FNV-1a UTF-16, avec sérialisation des révisions historiques dans l'ordre fourni par le frontend. Compatibilité visée, à réceptionner sur une vraie base; ce marqueur n'est pas une empreinte cryptographique.
- Refus des identifiants dupliqués, prérequis absents ou cycles; plafonds de traitement. La file de suggestions ne réutilise pas un classement provenant d'un snapshot précédent. Les démos et l'enregistrement de résultats utilisent le même appel natif.
- Aucun changement des règles, des adaptateurs, des collecteurs, du schéma ou des référentiels. Le classement documentaire n'est pas un classement d'exploitabilité.
- Réception ouverte: compilation Rust/Tauri, comparaison des anciennes revues et des résultats natifs, scénario de progression et invalidation, profil isolé. Le coeur métier n'est pas terminé.


## WB-39 — Public material acquisition

- Acquisition locale d'une clé publique OpenSSH (RSA, Ed25519, NIST ECDSA): lecture native bornée du format SSH, empreinte SHA-256 du blob, commentaire omis. Validation structurelle seulement; aucun contrôle cryptographique des points ou de la propriété de la clé. Dépendance `base64` 0.22, réutilisation de `sha2`.
- Import direct de fichier PEM dans l'adaptateur existant, passage par le lecteur OpenSSL local. Les deux parcours partagent le formulaire de revue et le stockage des faits typés, sans conserver le matériau brut. La provenance proposée reste éditable et doit être complétée par l'utilisateur.
- Template de négociation TLS manuelle pour HTTPS, SMTPS, LDAPS, IMAPS et POP3S explicites sur TCP. Pas de supposition sur FTPS, pas de SNI automatique, pas de validation de confiance. Aucun lancement réseau par ARX.
- Scénario `Public material acquisition` (deux machines, cinq endpoints chacune), fichiers publics exemples et empreinte attendue indépendante. Une preuve enregistrée ne doit modifier que le contexte du service concerné.
- 59 règles, 128 documents (118 cours/cheatsheets et 10 guides), 15 scénarios. Aucune migration SQLite.

### Critères métier restant ouverts après WB-39

| Critère | Etat source |
|---|---|
| Matching, résolution, état et classement natifs | Livrés partiellement: projection frontend et réévaluation globale |
| Profondeur des règles et couverture pédagogique | Partielle |
| Templates diagnostiques | Partiels; registre de fonctions fixes |
| Collecteurs intégrés | Lecture locale certificat et clé publique; aucun collecteur réseau |
| Référentiels CVE/CPE | Import et recherche documentaires, pas de rapprochement automatique |
| Metasploit | Documentation seulement |
| Wordlists | Inventaire générique CLI |
| Réception | Ouverte: compilation complète et parcours réels non vérifiés |

Le développement métier n'est pas terminé. L'inspection SSH est une implémentation source non compilée ici. Les fonctionnalités périphériques restent gelées.


## WB-40 — Approved diagnostic registry

- Manifest `knowledge/review/diagnostics.json`: six fixed renderers with protocols, transports, tool, optional adapter and local pack capability. Native verification against compiled renderer constraints; fail closed if descriptor manifest is inconsistent. No executable syntax loaded from JSON.
- Local packs can reference the two approved HTTP and DNS diagnostics for compatible explicit protocols and the matching `metadataMissing` predicate. Python builder, schema, native preview and installation updated. An example source pack and assembled JSON are supplied.
- Library lists renderer capabilities, linked courses and a diagnostic-only course filter. Static audit distinguishes registered capabilities from the number of rules actually referencing one.
- Built-in counts unchanged: 59 rules, 6 rules referencing 4 distinct diagnostic IDs, 6 registered renderer capabilities, 15 scenarios and 128 documents. No new network collector, command renderer, dependency or migration.
- Source validation: TypeScript syntax, Python AST, schema, catalog audit and ten invalid pack-builder cases. Native compilation and actual application behavior are unverified.

Still open: actual depth of recommendations, further acquisition integrations, native incremental evaluation, reference applicability review, broader courses, runtime qualification. Metasploit remains documentary, wordlist inventory generic; no target-adapted attack generation. The core is not finished.

## WB-41 — Reference ingestion and explicit diagnostic collection

WB-40 compilation and push confirmed by the user's terminal log (commit `1fdf0a3`, Rust release build completed). Runtime reception remains open. WB-41 supersedes the earlier requirement to use `--launch`: normal installer applies, compiles, commits and pushes only. The isolated acceptance script remains available separately; `--launch` and `--acceptance` are removed from the installer.

- Native direct import of original local NVD CVE/CPE 2.0 pages into the existing transactional reference library. Each named shard is replaced atomically. Preserve group hierarchy, operator, negate, criterion flag, version bounds and match criteria identifiers in documentary form; no inferred applicability, automated matching against mission services or exploit selection. Limits: 64 MiB input, 20,000 records, 512 groups/criteria and depth 8 per CVE, 128 KiB per reference, 64 MiB of converted documents. Unsupported or oversized records fail instead of silently dropping criteria. No duplicate-key detection in the native JSON parser.
- One explicit HTTP HEAD diagnostic for a registered, open TCP HTTP/HTTPS endpoint. Native snapshot and event check before and after the request, fixed `/usr/bin/curl`, literal address, root path, no redirects/authentication/proxy/retries, ordinary certificate verification, bounded process and output. Demonstration missions do not run the collector. No automatic execution from rules; redacted metadata returned to the existing review/preview/commit path. The permission checkbox is a user assertion, not a proof of authorization. No network inventory scanner, no arbitrary commands, no automated chaining.
- Generic local list metadata manifest visible in the course library; filenames and sizes only, no list contents, target association or attack recommendations. Original NVD configuration guide and fictional examples included.

### Business closure criteria — WB-41

| Criterion | Source state after WB-41 | Acceptance |
|---|---|---|
| Matching, template rendering, workflow state and ranking | Native; frontend still projects nodes; full recomputation | WB-41 compile and real mission progression |
| Quality of contextual suggestions | Partial: 59 rules, no new rules this lot | Use representative authorized labs and document missing safe knowledge |
| Diagnostics and acquisition | Local certificate/key inspection, one explicit HTTP collector, imports and typed review | Controlled local HTTP server; validate dataflow and errors |
| Reference platform | Native original NVD CVE/CPE and STIX import, explicit reference review | Import synthetic pages, check hierarchy and replacement |
| Automated CVE/CPE asset matching | Not delivered | No automatic exploit-oriented matching; manual review of publication conditions only |
| Tool documentation and list catalog | Documentation and generic list manifest; Metasploit documentary only | Local manifest and reference consultation |
| Courses and packs | 59 rules, 118 rule documents, 11 standalone guides, 15 scenarios | Review coverage by actual learning goals, not file count |
| V1 reception | Open | Compile locally, then perform controlled functional acceptance |

Stop adding lots when the agreed safe scope is implemented and received; do not mark the original requested exploit automation as delivered. No reporting, packaging, database migration or design work in this lot. The métier remains incomplete; the next decision should follow actual build and reception results, not an arbitrary sequence of versions.

## WB-42 — Publication condition worksheet

- Per-reference worksheet for explicitly selected original NVD CVE pages; verify the page digest against the installed revision, display nested conditions and version bounds, require independent evidence for determinate human assertions. Three-valued AND/OR/NOT aggregation per published group; no overall applicability verdict, automatic asset matching or version comparison. Save a review snapshot as an evidence attachment, explicitly anchored to the publication revision.
- No new Rust module, dependency, SQLite migration or peripheral screen. The reference catalog uses existing evidence persistence. Source must be retained locally; WebCrypto and actual desktop behavior must be qualified. The existing pack revision check and attachment write are not a single transaction.
- 59 rules, 15 scenarios, 11 guides. No expansion of the diagnostic catalog in this lot. WB-41/42 local compilation and functional reception remain unconfirmed. Stop extending peripheral infrastructure; use controlled functional acceptance to identify actual remaining safe business needs. Original requested exploit automation and target-adapted attack dictionary selection are outside this scope and must not be declared delivered.

## WB-43 — Repeatable acquisition and re-review

- Typed metadata preview now includes current revision and source. Explicit transactional replacement of one unambiguous conflicting record checks the assessment event, endpoint/type, selected ID and revision. Historical record and immutable scope preserved. Generic batches and ambiguous conflicts remain non-overwriting.
- Both gap and evidence-review recommendations expose acquisition; source is reset for each new measurement; discard draft supported. Four existing courses and quick references expanded with repeat-measurement and interpretation guidance. No new dependencies, migrations, rule IDs or diagnostic renderers.
- Remaining safe scope: further useful diagnostic/analysis capabilities where justified by actual workflow, stronger knowledge coverage and controlled functional reception. The original automated exploitation, target-adapted attack dictionary and exploit-oriented matching requests remain outside the delivered scope. No peripheral increments; no automatic launch. No claim of V1 readiness without reception. See `docs/development/workbench-43.md` for concrete acceptance criteria.

## WB-44 — Reopen reviewed evidence; feature freeze for reception

- Read-only plain UTF-8 preview of stored evidence, with native checksum verification, strict byte validation, 64 Ki-character display bound and rejection of binary/control characters. Historical condition worksheets can be located from the exact selected reference/shard/host scope; distinguish same publication digest from historical digests. The lookup follows existing attachment name/note conventions, not authenticated typed metadata. No automatic findings or target matching.
- Next gate is compilation and controlled functional reception of the existing safe scope. The latest actual local build confirmed in the conversation is WB-40; WB-41 through WB-44 remain unconfirmed. Stop adding speculative features before reviewing the existing workflow in use. Do not equate this freeze with completion of the original broader pentest specification.
- No automatic launch, new migration, dependency or native command. See `docs/development/workbench-44.md`.


## WB-45 — Offline report acquisition and business continuation

- The WB-44 blanket feature freeze is superseded by the user's correction: continue concrete unfinished business capabilities until implemented and received, without adding peripheral features. Retain the original safe scope boundaries and distinguish excluded features from completed ones. No automatic launch.
- Added offline SARIF and CycloneDX summary acquisition, search/filter, explicit row selection, source digest and review evidence persistence. Two original in-depth guides and fictional fixtures. No automatic findings or target correlation.
- Still open: richer contextual rules and diagnostic templates, stronger course coverage, additional appropriate collectors and import formats, reference review productivity, functional reception. Metasploit remains documentary, automatic target-to-advisory matching and target-adapted attack dictionary selection remain not delivered. The count of documents does not prove coverage. Last confirmed full local build remains WB-40; compile and receive subsequent lots.
- No new Rust dependency, migration, IPC or reporting/administration subsystem. See `docs/development/workbench-45.md`.

## WB-46 — Investigation-scoped report acquisition

- Offline report review (SARIF, CycloneDX, SPDX) is now reachable from the selected actionable Next Step. Existing checked investigation creation/reuse, explicit attachment with host and investigation scope, source digest, and independent outcome review. No automatic findings or target matching. Planning and attachment are separate transactions.
- Added SPDX 2.2/2.3 package subset parser, synthetic fixture and substantive extension to the existing component inventory guide. No dependency or migration. The registered rules and diagnostic renderers remain unchanged.
- Remaining business criteria unchanged: richer context and diagnostic coverage, suitable acquisition and tool integration, documentary reference review, knowledge quality, functional acceptance. Automatic exploitation, exploit-oriented target matching and targeted attack dictionary recommendations remain excluded and not delivered. Last confirmed full build remains WB-40; no feature closure asserted. No automatic launch or peripheral work.


## WB-47 — Evidence completeness and offline interpretation

- Four bundled native completeness rules differentiate missing records, incomplete documentary summaries and complete summary shapes. Evidence is indexed by exact endpoint and type within each host; no cross-record combination, no security finding or automatic execution. Existing gap/review rules and user pack behavior preserved.
- Three explicitly supplied-value calculators in Next Steps (certificate time interval, DNS serial arithmetic, SSH fingerprint comparison), plus four original courses and four quick references. New fictional scenario with partial/complete records. 63 rules, 126 rule documents, 13 guides, 16 scenarios.
- Still open: broader useful diagnostics and collectors, depth of contextual recommendations and pedagogy, reference review productivity, functional acceptance. Automatic exploitation, exploit-oriented target matching and targeted dictionary recommendations remain excluded and not delivered. No freeze on realizable business gaps; stop only when the agreed realizable business criteria are met and received. No automatic launch or peripheral work. Latest confirmed complete build in the conversation remains WB-40.

## WB-48 — Inventory comparison and evidence reuse

- Compare two explicitly provided CycloneDX/SPDX snapshots with exact plain versioned PURL coordinates and consistent declared versions. Distinguish later-only, earlier-only, changed strings, equal declarations, ambiguous duplicates and unresolved identities. No automatic asset matching, vulnerability inference, version ordering or inferred installation/removal. Save only reviewed groups with both original byte digests and context, including from the existing investigation attachment path.
- Existing TLS/DNS/SSH calculators can reuse explicitly selected current typed observations included in the native rule match, with record ID, revision and provenance. Manual comparison values remain necessary; nothing is written automatically.
- Open: richer diagnostic execution and contextual recommendations, meaningful knowledge depth and reference review, functional reception. The excluded offensive automation remains undelivered. No peripheral work or automatic launch; do not close remaining realizable business gaps. Latest confirmed full local build remains WB-40.


## WB-49 — Documentary value validation and historical comparison

- Four existing completeness predicates now reject duplicate clauses and malformed values, including out-of-range DNS serials and timers, invalid UTC dates and inverted intervals, malformed public fingerprint strings, unsupported HTTP status and header summary values. These are checks on documentary shape, not verification of the underlying service. Existing native rule revisions incremented. The existing synthetic completeness scenario includes a third host with invalid values.
- From the selected Next Step or typed entity, explicitly load earlier observed/confirmed revisions of the same record, choose one, and confirm comparable capture context. Compare recognized fields as equal, different or unresolved, with both sources visible. Never mix records or infer a finding. No automatic write.
- Remaining realizable business gaps: diagnostic and collector breadth, depth of knowledge and recommendations, reference review productivity, functional reception. The excluded offensive automation remains undelivered. No automatic launch or peripheral work. The native changes are not compiled in the delivery environment.


## WB-50 — Contextual offline policy and release-order review

- Existing SSH, web, database and management-plane configuration reviews expose a bounded two-extract policy comparison. Exact documentary equality, difference, missing observation and not-covered values are separate; duplicate keys are rejected. Compare only explicitly reviewed non-sensitive extracts from the same layer and scope. No automatic finding or compliance verdict. Copy a minimized summary for the investigation; raw values are not persisted by the comparator.
- Manual release-order helper in published condition worksheets: SemVer 2.0 precedence and explicitly selected decimal dotted ordering, inclusive/exclusive boundaries, invalid/empty ranges rejected. No automatic advisory selection, target correlation, patch inference or worksheet verdict.
- Four existing courses and quick references revised, one independent guide extended. No new rule count, dependency, migration, IPC or network collector.
- Remaining realizable business gaps: diagnostic and collector breadth, depth of knowledge and recommendations, reference review productivity, functional reception. The excluded offensive automation remains undelivered. No peripheral work or automatic launch; do not close remaining realizable business gaps.

## WB-51 — Local package inventory and Debian release review

- A fixed read-only `/usr/bin/dpkg-query` collector reads the package database of the computer running ARX. No shell, remote machine selector, package modifications or network activity. Explicit consent, single native worker, eight-second process timeout, 4 MiB output and bounded frontend rows. The home screen allows local filtering, paginated inspection and explicit copying of the source TSV with its SHA-256 digest. No mission attachment or automatic persistence.
- Optional earlier TSV of the same local computer: compare exact package name and architecture, distinguish equal/different strings and earlier/later-only declarations, show Debian precedence for changed versions. No inferred uninstall, remediation or vulnerability status. No CVE matching or relation to remote mission endpoints.
- Manual Debian release arithmetic (epoch, upstream, Debian revision) is supported alongside the existing two conventions in CVE condition worksheets and the fingerprint-provenance review. Original provenance course, quick reference and CVE/CPE guide expanded; no new rule or template count.
- Remaining realizable business gaps: diagnostic and collector breadth for authorized review, depth of contextual recommendations and education, reference review productivity, functional reception. The excluded offensive automation remains undelivered. No peripheral work or automatic launch; do not close remaining realizable business gaps. Latest confirmed complete build in the conversation remains WB-40; native WB-51 compilation not available here.

## WB-52 — Declarative policy diagnostics

- Five offline policy operators: presence, exact, one-of, inclusive integer range, required list members. Owner-approved JSON policy and reviewed TSV settings, with explicit scope and unit confirmation. Unknown inputs remain unresolved; no live configuration inference.
- Four existing configuration recommendations expose the evaluator. Attach a minimized summary with both source digests via the existing checked investigation workflow. No automatic outcome update.
- Four contextual courses and quick references expanded; examples and structural schema included. This is an analysis tool, not a seventh command template or new native rule.
- Remaining realizable P0 gaps: richer contextual recommendations, more approved diagnostic templates and collectors, broader course coverage, documentary tool-result review (including Metasploit), defensive reference review and functional reception. Wordlist inventory is available; targeted attack selection and automatic exploitation remain excluded. Latest confirmed complete build in the conversation remains WB-40. No peripheral work or automatic launch.


## WB-53 — Application relationship and tool transcript review

- Three application-security rules reuse the native explicit-local-relation predicate: observed identity in application, file belonging to application, application dependency. An open HTTP(S) service is required; the rule does not establish an application-to-endpoint association. Each rule has an original course, quick reference, and documentary worked example. Synthetic scenario distinguishes observed relations from relations involving hypotheses.
- Redacted Metasploit plain-text transcript import from Library > Imported reports or the existing investigation attachment flow. Explicit format selection, 2 MiB / 10,000 line bound, literal status-marker preview, selection, SHA-256 of supplied redacted excerpt. Persist selected line references, literal marker categories and reviewer context; omit message bodies. No module execution, automatic finding or interpretation of target/credential data. Unmarked lines excluded; not a complete log parser. New methodology guide.
- Source catalog: 66 rules, 132 course/cheatsheet documents, 14 independent guides, 17 scenarios, 6 diagnostic capabilities. Tool-result documentary integration is partial, not module integration.
- Remaining realizable P0 gaps: broader diagnostics and collectors, depth and coverage of contextual recommendations and education, defensive reference review, actual functional acceptance. Automatic exploitation and targeted attack-dictionary selection remain excluded and undelivered. No peripheral work or automatic launch; do not close remaining realizable business gaps. Latest confirmed complete build in the conversation remains WB-40; native execution and full frontend build of WB-53 are unverified here.


## WB-54 — Offline certificate trust diagnostic

- Integrated OpenSSL 3 verification of an explicitly supplied public server certificate, approved trust-anchor bundle, optional intermediates, DNS name or IP and UTC reference instant. Linux only; no default trust store, network, revocation checking or live endpoint authentication. Fixed arguments, private temporary directory, bounded inputs/output and timeout. Authentication security level 2, server purpose and maximum chain depth 12.
- Available in certificate-related Next Steps. Attach a minimized review summary containing result, policy, identity, instant and SHA-256 source digests. No automatic finding or rule outcome. The certificate metadata rules still evaluate documentary facts; they do not infer trust.
- Existing certificate review course and quick reference expanded. Six registered network templates remain unchanged; this is a separate offline diagnostic.
- Remaining realizable P0 gaps: broader diagnostics and collectors, depth and coverage of contextual recommendations and education, defensive reference review, actual functional acceptance. Automatic exploitation and targeted attack-dictionary selection remain excluded and undelivered. No peripheral work or automatic launch. Latest confirmed complete build in the conversation remains WB-40; native WB-54 compilation and full frontend build are unverified here.


## WB-55 — Local Debian source package maintenance review

- The fixed local dpkg collector adds source package name and source version; four-column historical baselines remain accepted. Distinct source versions are kept separately, even when binary packages share a source name.
- Home > Local Debian package inventory > Debian security maintenance review. Load a local official tracker snapshot, choose an installed source declaration and exact suite codename, confirm archive origin and snapshot date independently. Compare source version to published fixed version using Debian ordering. Distinguish the zero marker, open/undetermined records, missing suite, version below a documented fix and at/after a fix. No absence-as-security inference; no use of repository version as a fixed boundary.
- Results are local and transient with both SHA-256 digests; the snapshot is not bundled or fetched automatically. No mission/HTB linkage, target CVE/CPE matching, exploit lookup or package modification. No new rule, template, migration or dependency.
- Remaining realizable P0 gaps: broader diagnostics and collectors, depth and coverage of contextual recommendations and education, defensive reference review beyond the local Debian package scope, actual functional acceptance. Automatic exploitation and targeted attack-dictionary selection remain excluded and undelivered. No peripheral work or automatic launch. Latest confirmed complete build in the conversation remains WB-40; native WB-55 compilation and full frontend build are unverified here.

## WB-56 — Batch local maintenance review

- One to 100 explicitly selected local source declarations, filtered/paginated selection, origin/suite confirmation, invalidation of the review on source/selection/suite changes. Aggregate source/reference counts, per-source detail, explicit distinction of errors and absent/empty references. Total cap 50,000 records; no automatic package changes or target correlation.
- Explicit JSON copy with both input digests, review time, per-source results and limitations. Local only; no automatic persistence or mission attachment. This improves the existing maintenance diagnostic, not native Next Steps breadth.
- P0 remains open: diagnostic/collector breadth, contextual rule depth and educational coverage, defensive reference review and functional reception. The excluded offensive automation remains undelivered. No peripheral work or automatic launch; do not close remaining realizable business gaps. Latest confirmed complete build remains WB-40; WB-56 full build and runtime unverified.

## WB-57 — Host access policy evidence reconciliation

- Three native catalog rules fill the previously empty host security track: explicit identity-to-group membership, file-to-identity ownership and configuration-to-application ownership. Only observed/confirmed active local entities and a compatible open service qualify; the relationship is host-scoped, not endpoint-bound. Six original rule documents and one fictional scenario.
- Five contextual review inspectors expose a bounded offline comparison of separately supplied owner-approved access policy and independently documented decisions. Exact control ID and principal/resource/action aliases required, duplicate IDs and tuples rejected. Missing, unknown and mismatched observations remain unresolved; extra observations are not covered. Attach a minimized summary with both source digests and reviewed scope; no access attempt, inference, automatic finding or outcome mutation.
- Remaining realizable P0 gaps: diagnostic and collector breadth, contextual depth and educational coverage, defensive reference review, actual functional acceptance. Automatic exploitation, exploit-oriented target matching and target-adapted attack dictionaries remain excluded and undelivered. No peripheral work or automatic launch. Latest confirmed complete build in the conversation remains WB-40; native WB-57 and full frontend build unverified.

## WB-58 — Systemd service policy diagnostics

- One additional native local read-only collector: exact named systemd service, fixed property allowlist (15 security properties plus identity/load state), no shell or remote access. Home review and three contextual offline import entry points reuse the owner-approved policy evaluator; compare declared modes only. Missing or unsupported modes stay unresolved. Explicit source hashes and minimized summary; local collection cannot be attached to mission hosts. One original technical guide and two synthetic examples.
- Remaining realizable P0 gaps unchanged: depth of native recommendations, breadth of diagnostics and templates, acquisition, educational coverage, defensive reference review and functional acceptance. Automatic exploitation, exploit-oriented target matching and target-adapted attack dictionaries remain excluded and undelivered. No peripheral work or automatic launch. Latest confirmed complete build remains WB-40; WB-58 native build and live systemd collection unverified in delivery environment.

## WB-59 — HTTP documentary policy review

- Three existing HTTP/application recommendations expose a bounded batch review of owner-approved controls against explicitly supplied redacted response blocks (up to 20 captures and 32 controls, 15 normalized keys). Ambiguous/unsupported values unresolved; presence in the supplied block is not effectiveness. No automatic target findings, request generation or default baseline. Separate source digests and minimized summary via the existing investigation attachment path. Three courses and quick references updated, rule revisions incremented.
- P0 remains open: diagnostic/template breadth, contextual depth, educational coverage, defensive reference review and actual functional reception. The excluded offensive automation remains undelivered. No peripheral work or automatic launch; do not close remaining realizable business gaps. Latest confirmed complete build remains WB-40; WB-59 full build and UI unverified.

## WB-60 — Capture evidence intelligence

- Offline structural PCAP/PCAPNG inspection (16 MiB, 250,000 records/blocks, 256 interfaces). Count supported records, declared bytes, truncation and timestamp regressions scoped to an interface and section. Unknown block types and options are not interpreted. No packet decoding, host inference, capture execution or automatic findings. Explicit file authorization, source digest and minimized review attachment through the existing investigation path. Available in imported reports and four existing recommendations. New independent guide and four contextual document pairs revised.
- P0 gaps remain: native recommendation depth, diagnostic and template breadth, educational coverage, defensive reference review and functional reception. The excluded offensive automation remains undelivered. No peripheral work or automatic launch. Latest confirmed complete build remains WB-40; full WB-60 build and UI reception unverified.

## WB-61 — Learning reference retrieval

- Local course and guide retrieval ranks title matches above labels and document-body matches, with accent-insensitive matching, stable tie breaking and course excerpts. Tool documentation can be filtered by name, purpose and actual integration status. No mission inference or tool execution.
- Remaining P0 gaps unchanged: depth of native recommendations, breadth of diagnostics and templates, substantive educational coverage, defensive reference review and actual functional reception. The excluded offensive automation remains undelivered. No peripheral work or automatic launch. Latest confirmed complete build remains WB-40; WB-61 full build and UI unverified.

## WB-62 — Endpoint-aware contextual intelligence

- Index active observed/confirmed facts into host-wide and endpoint-specific buckets once per snapshot. Generic entity predicates see only host-wide facts and facts on the current service. A local relation with one explicitly scoped entity is available only on that endpoint; relations spanning two explicitly different endpoints remain in the graph but do not satisfy single-endpoint predicates. Cross-host relation review remains unchanged.
- Introduce the bundled-only `endpointEntityKinds` predicate (all specified kinds present on the exact endpoint). Three rules cover application, share and configuration documentation. Explicit endpoint facts are necessary; host-wide context cannot satisfy these rules. No command bindings or local pack extension for this predicate. Existing metadata predicates keep their exact endpoint association.
- Inspectors display the scope of each native evidence binding. The configuration rule opens the existing baseline and declarative policy tools; application and share rules open the existing access-policy evidence comparator. No access inference or automatic finding.
- Scenario `endpoint-scope-review`: application match only on scope-a tcp:443; share only on scope-a tcp:445; configuration only on scope-a tcp:22. Hypothesis at 8443, closed port 2222, unbound application on scope-b, and cross-endpoint file/share relation must not activate the corresponding endpoint reviews. The legacy SMB file relation must not match either listener from that cross-endpoint relation. Confirm in native reception; static fixture checks are not a Rust execution.
- Existing rules now deliberately exclude facts explicitly assigned to other endpoints. Historical investigations remain; affected evidence IDs or reasons change the basis and trigger review as appropriate. Rules using host-wide context still do not establish service membership.
- No new dependency, IPC, migration, collector or network template. Native compile and runtime are not verified in the delivery environment.

Remaining realizable P0 gaps: broader diagnostics and collectors, depth of contextual recommendations and education, defensive reference review and functional reception. The excluded offensive automation remains undelivered. No peripheral work or automatic launch; do not close remaining realizable business gaps. Latest confirmed complete build in the conversation remains WB-40.

## WB-63 — Integrated DNS SOA diagnostic

- Connect the existing DNS SOA template to an explicitly approved native acquisition. Resolve the service and a unique observed/confirmed domain in one assessment snapshot. Host-wide/current-endpoint observations only, no hypotheses or other-endpoint facts. Require literal unicast address and exact recorded transport/port. Reject stale or demo assessments before acquisition and changed event revision afterward.
- Fixed `/usr/bin/dig`, no shell or user command, single non-recursive SOA request with no retry or UDP-to-TCP fallback. Five-second outer deadline, 8 KiB output bound, exact single answer owner, numeric bounds and non-truncation checks. Unsupported or negative answers remain unresolved. Review the resulting excerpt before inserting/revising a typed fact; provenance includes acquisition timestamp and context. No automatic finding or follow-up.
- Existing DNS rule, course, quick reference, tool catalog and environment description updated. Six command capabilities, 72 rules, 19 scenarios unchanged. Runtime requires dig installed; native compilation and network execution unverified in delivery environment.
- Remaining realizable P0 gaps: broader diagnostics and collectors, depth of contextual recommendations and education, defensive reference review and functional reception. The excluded offensive automation remains undelivered. No peripheral work or automatic launch; do not close remaining realizable business gaps. Latest confirmed complete build in the conversation remains WB-40.

## WB-64 — Endpoint documentary gaps and local rules

- New exact-endpoint gap predicate, with explicit positive facts and disjoint missing kinds, marked as an information gap rather than a finding. Two built-in reviews cover application/configuration and share/configuration documentary scope; four contextual documents and one synthetic scenario. 74 bundled rules, 20 scenarios, 16 independent guides.
- Structured discovery capture from a recommendation or service review now requires choosing the actual scope (machine-wide or exact endpoint), using the existing native graph insertion. Previous unbound facts are not rewritten. Existing metadata intake remains unchanged.
- Local documentation packs may now use bounded endpoint predicates for application/configuration/share and the existing four metadata completeness checks. Explicit protocol, open condition and no command for these new local predicates. Additive schema, Python assembly and native preview support. Two-rule demonstration pack; not automatically installed. No added collector, command template, dependency, IPC or migration.
- Validation: source catalog, schema, assembler and independently evaluated fixture; native/full frontend build and functional reception still unverified in delivery environment. Latest confirmed complete build in the conversation remains WB-40.
- Remaining realizable P0 gaps: broader diagnostics and collectors, depth of contextual recommendations and education, defensive reference review and functional reception. The excluded offensive automation remains undelivered. No peripheral work or automatic launch; do not close remaining realizable business gaps.

## WB-65 — File integrity evidence

- Offline SHA-256 and length comparison of explicitly supplied local copies and an owner-approved JSON manifest. Exact unique file names; bounded reads, no directory traversal or remote collection. Distinguish matches, differences, unlisted selections and not-supplied declarations. Existing investigation attachment workflow, no automatic finding. New independent guide, two revised contextual document pairs and synthetic examples.
- No new native rule, template, collector, dependency, IPC or migration. Full frontend/native build and Tauri reception remain unverified in the delivery environment. Latest confirmed complete build in the conversation remains WB-40.
- Remaining realizable P0 gaps: broader diagnostics and collectors, depth of contextual recommendations and education, defensive reference review and functional reception. The excluded offensive automation remains undelivered. No peripheral work or automatic launch; do not close remaining realizable business gaps.

## WB-66 — CPE dictionary revision review

- Library > Reference catalog includes offline comparison of two explicitly supplied NVD CPE 2.0 pages. Exact names, dictionary UUIDs, deprecation and replacement-name declarations; display eleven formatted-string attributes while preserving escaping and distinguishing ANY/NA/literal/pattern. SHA-256 of both input files, bounded reads, paginated filters and unresolved in-page replacement counts. Earlier/later-only records are not interpreted as deletion or creation. No target matching, CVE selection, wildcard evaluation, automatic applicability or persistence.
- Original guide with worked synthetic before/after pages and expanded CVE/CPE guide. No new dependency, IPC, migration, collector or native rule. This is reference quality review, not automatic CVE/CPE correlation.
- Remaining realizable P0 gaps: broader diagnostics and collectors, depth of contextual recommendations and education, defensive reference review and functional reception. The excluded offensive automation remains undelivered. No peripheral work or automatic launch; do not close remaining realizable business gaps. Latest confirmed complete build in the conversation remains WB-40; native and full frontend build of WB-66 unverified here.

## WB-67 — Contextual technical curriculum

- Ten existing contextual course/cheatsheet pairs expanded with distinct technical lessons, worked synthetic documentary exercises and decision checklists. Six affected thematic tracks describe remaining gaps accurately. No rule inflation or certification equivalence claim.
- No new native rule, template, collector, dependency, IPC or migration. Content digest changes may invalidate investigation bases on affected topics; existing rule definitions unchanged.
- Remaining realizable P0 gaps: broader diagnostics and collectors, depth of contextual recommendations and education, defensive reference review and functional reception. The excluded offensive automation remains undelivered. No peripheral work or automatic launch; do not close remaining realizable business gaps. Latest confirmed complete build in the conversation remains WB-40; native and full frontend build of WB-67 unverified here.


## WB-68 — Declared software dependency diagnostics

- Offline structural review of CycloneDX JSON 1.4–1.7 and SPDX JSON 2.2/2.3, explicit dependency edges, exact local identifiers, ambiguity/missing-reference/duplicate diagnostics and iterative strongly connected component detection. Bounds: 8 MiB, 10,000 component declarations, 50,000 dependency edges. CycloneDX requires explicit `dependsOn` arrays for dependency rows in this supported subset; only SPDX DEPENDS_ON and DEPENDENCY_OF package relations are interpreted. No automatic runtime or vulnerability inference.
- Integrated into Imported reports and app-dependency-boundary review. Filter and paginate structural issues; explicitly attach summary counts, issue categories, source digest and reviewed scope. No raw identifiers are retained by the summary or transferred into the knowledge graph. Updated course/quick reference and SBOM guide, two synthetic example files.
- Remaining realizable P0 gaps: broader diagnostics and collectors, depth of contextual recommendations and education, defensive reference review and functional reception. The excluded offensive automation remains undelivered. No peripheral work or automatic launch; do not close remaining realizable business gaps. Latest confirmed complete build in the conversation remains WB-40; native and full frontend build of WB-68 unverified here.
