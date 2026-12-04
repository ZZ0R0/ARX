# ARX — Roadmap V1

**Version du cadrage : 2026-12-03 · cible : 2026-12-31 · statut : plan de réalisation, non garantie de livraison.**

## 1. Résultat attendu

ARX est un poste d'investigation local, déterministe, sans IA et sans cloud obligatoire, pour les évaluations autorisées et l'entraînement. La valeur centrale est la boucle **faits → recommandations explicables → investigation humaine → résultats → nouveaux faits**. Un utilisateur doit pouvoir effectuer une mission de bout en bout depuis une interface principale, sans changer d'écran pour chaque observation. Un rapport se construit depuis les preuves et constats enregistrés, pas depuis des hypothèses.

La V1 vise un produit utilisable et extensible, pas une encyclopédie exhaustive de tous les labs existants. La couverture intégrale du référentiel ATT&CK Enterprise comme index documentaire est distincte de la couverture pédagogique et de la disponibilité de procédures opérationnelles. ARX ne prétend pas résoudre les machines HTB, reproduire des cours payants, fournir des chaînes d'exploitation, ou garantir son admissibilité en examen. Les scénarios embarqués sont synthétiques, sans réseau ni secrets. Les références aux compétences des formations sont distinctes des solutions de labs.

## 2. État de départ et décisions

- WORKBENCH-12 : SQLite, import Nmap XML, inventaire, graphe et historique, sessions, observations, preuves, sauvegardes, rapport Markdown/HTML, 25 règles de revue et quatre scénarios. Implémentations présentes dans les archives, état d'exécution sur le poste non confirmé ici.
- WORKBENCH-13 : 25 règles JSON versionnées, 25 cours et 25 fiches de référence Markdown, cinq scénarios JSON, collage XML, saisie structurée améliorée. Chargement au build (pas encore hot reload ni import de scénarios à chaud). Le moteur reste TypeScript ; les contrats Rust et SQLite existants sont conservés.
- Architecture cible : Rust/Tauri 2 + React/TypeScript + SQLite, pas de réécriture du stockage à ce stade. Le backend est l'autorité sur les faits et la politique, le frontend est une projection. Éviter les microservices, les bases externes, les plugins exécutables non maîtrisés et la génération autonome de commandes offensives.
- Priorité P0 : parcours d'investigation, données, ingestion, moteur, qualité des recommandations, preuves et stabilité. P1 : enrichissement et portabilité. P2 : intégrations coûteuses et exhaustivité documentaire. Une fonctionnalité ne compte comme terminée qu'après intégration au parcours utilisateur et validation observable.

## 3. Backlog ordonné et échéances

### Lot 13 — Knowledge Foundation (3 décembre) [livré, compilation locale à confirmer]

- K13-01 Externaliser les règles en fichiers JSON, avec ID et révision stables ; préserver les résultats historiques.
- K13-02 Externaliser les cours et fiches courtes en Markdown, consultables depuis l'inspecteur.
- K13-03 Externaliser les scénarios : données initiales synthétiques, validation avant création, réutilisation des IPC existantes.
- K13-04 Accepter fichiers et collage XML Nmap ; réutiliser le parseur Rust.
- K13-05 Permettre l'ajout d'entités et du niveau de confiance depuis le pipeline.
- K13-06 Documenter formats, architecture et plan de réalisation ; un seul script d'intégration et de compilation.

### Lot 14 — Unified Investigation & Ingestion (aperçu livré, compilation et réception locales à confirmer) [P0]

**Aperçu WB-14 :** carte des découvertes et progression dans la même page, file Next Tasks filtrée par sélection, saisie et révision directe des faits, aperçu et import transactionnel Nmap XML/texte, sixième scénario `Intake walkthrough` et fixtures hors ligne. Les critères complets UI14-01 à UX14-07 restent ouverts jusqu’à la réception ; formats complémentaires et gestion avancée des contradictions ne sont pas livrés.

Dépend de 13. Fusionner les interactions du graphe et du pipeline dans un espace de travail. Navigateur machines à gauche, canvas de faits au centre, Next Tasks à droite ou en bas, inspecteur à onglets. Le pipeline demeure une vue de progression, pas le stockage des faits.

- UI14-01 Sélection synchronisée machine/service/entité/session ; filtres workspace, machine, type et confiance ; groupes par machine ; navigation et disposition persistantes.
- UI14-02 Formulaires contextuels depuis le canvas : machine, endpoint, identité, domaine, ressource, configuration, session, relation, permission, observation, preuve. Modification et correction sans perte de provenance.
- DATA14-03 Observations typées, identifiants stables, déduplication et contradictions explicites ; ne jamais déduire une identité ou un service d'un numéro de port seul.
- ING14-04 Une boîte de collecte : fichier, collage, saisie manuelle ; prévisualisation des changements avant acceptation, sélection du périmètre, rapport d'erreurs et conservation des artefacts bruts. Nmap XML prioritaire. Texte console seulement pour les formats reconnus et clairement étiquetés comme moins fiables.
- ING14-05 Adaptateurs de formats structurés locaux : résultats DNS, HTTP/TLS, inventaires système et annuaire, en lecture ; provenance par champ ; inconnus et champs non extraits conservés comme texte.
- DATA14-06 Suivi des versions : produit, éditeur, version, CPE si observé, confiance et date ; version du collecteur ; contradictions conservées. Pas de correspondance CPE inférée comme preuve de vulnérabilité.
- UX14-07 Scénario complet : import → service → observation → suggestion → résultat → preuve → rapport. Critère : le graphe et Next Tasks évoluent sans quitter l'espace principal.

### Lot 15 — Native Knowledge & Context (10–16 décembre) [P0]

**Aperçu WB-15 livré :** sélection des 25 règles de revue en Rust à partir du même couple de snapshots utilisé par le canvas ; registre natif avec empreinte de contenu ; packs documentaires JSON installables localement depuis l’interface et rechargeables sans recompilation ; `allPresent` / `anyMissing` sur les métadonnées des services ; revue des relations intermachines explicitement enregistrées ; septième scénario synthétique. Le renderer et la résolution des anciens templates diagnostiques restent en TypeScript. Le contrat de snapshot transactionnel unifié, l’archivage complet du contenu des règles utilisées, la grammaire générale des prédicats et l’index STIX complet restent à terminer. Compilation et réception locales non confirmées.

Dépend de 14. Déplacer progressivement l'évaluation déterministe dans Rust ; conserver le frontend comme adaptateur. Ne pas introduire deux moteurs actifs durablement.

- K15-01 Registre de packs et schémas versionnés, manifestes, IDs stables, dépendances, contrôle des tailles, validation et import transactionnel local ; rejet des références invalides ; rollback de révision.
- K15-02 Cours Markdown, cheatsheets, références et objectifs pédagogiques indépendants des règles ; recherche plein texte ; archivage des révisions utilisées.
- K15-03 Index ATT&CK Enterprise complet depuis STIX 2.1 officiel : techniques, sous-techniques, tactiques, plateformes, relations, identifiants et dépréciations. Export d'un indicateur de couverture documentaire. Aucune correspondance automatique "technique présente = technique réalisée".
- CTX15-04 Contrat de snapshot cohérent et révision de contexte ; règles déclaratives bornées : all/any/not, existence, comparaison typée, relation explicitement observée ; inconnu distinct de faux. Traiter les contradictions comme état séparé.
- CTX15-05 Résolution des paramètres avec provenance et validation ; liaisons aux ID plutôt qu'à des labels homonymes ; commandes de diagnostic approuvées seulement, arguments structurés, valeurs manquantes ou ambiguës visibles. Pas de shell arbitraire, de moteur d'exploitation ou de listes de mots de passe ciblées.
- CTX15-06 Classement explicable (pertinence des faits, complétude, priorité éditoriale, état du travail), déduplication, invalidation ciblée, suggestions non bloquantes, mise en attente et justification. Réévaluation atomique après modification ; pas d'actions automatiques.
- CTX15-07 Contexte multi-machine : liens de domaine, réseau, dépendance, ressource, session et permissions confirmés ; conservation des zones de confiance et des limites du périmètre ; aucune inférence d'accès transitif à partir d'un nom partagé. Visualiser et documenter les chemins d'accès déjà observés, sans calculer des chaînes de compromission ni proposer des tentatives de réutilisation de secrets.
- K15-08 Référentiel de compatibilité des logiciels : importer les bulletins publics, versions affectées et corrigées ; distinguer correspondance potentielle, preuve, faux positif. Les métadonnées des outils (y compris Metasploit) sont informatives ; aucun choix ou lancement automatique de module d'exploitation à partir d'une cible.
- CTX15-09 Scénarios de validation : données manquantes, contradiction de domaine, service fermé, nouvelle révision, isolation des missions, homonymes sur deux machines, relation explicitement constatée.

### Lot 16 — Acquisition & Professional Workflow (17–23 décembre) [P0/P1]

Dépend de 14 et des contrats de 15. Le choix initial est manuel + import structuré ; exécution intégrée limitée aux collecteurs d'inventaire/diagnostic explicitement autorisés. Ne pas retarder la V1 pour envelopper tous les outils Kali.

- ACQ16-01 Registre d'adaptateurs : capacité de lecture, format et version, version du binaire, limites, codes d'erreur, timeouts, taille maximale. Import hors ligne commun à toutes les sources.
- ACQ16-02 Détection locale des exécutables/version ; aucune installation silencieuse. Prévoir un adaptateur Nmap de collecte d'inventaire dans un périmètre explicitement configuré, sans balayage automatique ni scripts d'exploitation. Priorité au parseur XML si le wrapper menace l'échéance.
- ACQ16-03 Processus borné, annulation, stdout/stderr séparés, code retour, horodatage, artefact brut ; résultats proposés à validation humaine, pas enregistrés comme vérité automatique. Aucun shell générique ni chaînage d'exécution.
- ACQ16-04 Import de sorties structurées des outils retenus par format ; pour le reste, mode collage/documentation + saisie manuelle des faits. Les sessions interactives restent externes ; ARX enregistre leur contexte, preuves et permissions observées, sans agent ni pivot automatisé.
- K16-05 Catalogues de compétences : réseau, web, Windows, Linux, AD, bases de données, fichiers, messagerie, identité, permissions, virtualisation et conteneurs. Références officielles, cours originaux, variantes d'OS, interprétation et remédiation. Recherche manuelle dans les références publiques et inventaires de wordlists génériques documentaires ; pas de sélection ciblée de dictionnaires pour des attaques.
- SEC16-06 Protection des données : minimisation, masquage, permissions privées, suppression des secrets des logs et rapports ; coffre séparé avec chiffrement éprouvé si livré, sinon interdire le stockage de secrets dans la V1. Sauvegardes portables clairement étiquetées si non chiffrées.
- RPT16-07 Report Studio : brouillons persistants, plan par mission/machine/finding, preuves liées, masquage, export Markdown et HTML imprimable ; PDF local si disponible. DOCX en P1 si la qualité des exports principaux est satisfaisante.
- UX16-08 Parcours multi-machine synthétique de bout en bout ; affichage des observations non extraites et reprise après interruption ; chronologie et retour depuis le rapport vers la preuve.

### Lot 17 — V1 Release Candidate & Stabilisation (24–31 décembre) [P0]

Dépend des parcours utilisables 14–16. Gel fonctionnel dès RC1 ; corriger les défauts de fonctionnement plutôt qu'étendre les écrans.

- RC17-01 Valider réellement les cinq scénarios existants et au moins un scénario multi-machine complet ; vérifier redémarrage, imports, erreurs, mises à jour de faits, filtres, révision des suggestions, export et restauration. L'utilisateur ne lance pas l'application à chaque lot ; à RC1 le contrôle fonctionnel devient indispensable.
- RC17-02 Contrôler migrations sur copies de données, contraintes SQLite, intégrité des preuves, sauvegardes, isolation des workspaces ; traitement des fichiers invalides et volumes limites.
- RC17-03 Consolider performances : projections limitées, pagination, annulation des opérations longues, éviter recalculs/redessins du graphe global, mesures sur 100 machines/2 000 services/10 000 observations synthétiques (objectif de dimensionnement, pas résultat mesuré). Documenter les performances observées et limites.
- RC17-04 Sécurité : revue capabilities/CSP Tauri, import non fiable, bornes de fichiers, absence d'accès réseau non demandé, absence de secrets dans journaux, export, dépendances verrouillées.
- RC17-05 Profil Reference : notes, documentation statique, inventaire et preuves ; exclure moteur de recommandation et exécution. Ne jamais présenter ce profil comme certifié. Consulter les règlements applicables avant chaque examen.
- RC17-06 Packaging Linux Debian/Kali, version 1.0.0, README, guide utilisateur, guide de contribution, journal des changements, procédure de mise à jour et restauration. Windows/macOS ultérieurement si non validés.
- RC17-07 Décision release : si un P0 est manquant, publier une RC ou une V1 au périmètre réduit clairement déclaré, pas une fausse version stable.

## 4. Définition de V1 utilisable

| Domaine | Critère observable de livraison |
|---|---|
| Mission | Créer, rouvrir, sauvegarder et restaurer sans perte constatée |
| Acquisition | Saisie manuelle et import XML, aperçu des faits et provenance |
| Canvas | Plusieurs machines, services et entités ; zoom, filtres, sélection et édition contextuelle |
| Recommandations | Évolution quand un fait change ; justification, inconnus, contradictions et révisions |
| Documentation | Cours/cheatsheets réellement consultables depuis la suggestion ; ajout par pack sans code UI |
| Référentiels | ATT&CK Enterprise indexé et versionné ; couverture indiquée séparément de l'implémentation |
| Scénarios | Démonstrations reproductibles, sans réseau, fondées sur les mêmes contrats que les vraies missions |
| Reporting | Rapport exportable fidèle aux faits et aux preuves, avec masquage et limites |
| Sécurité | Périmètre explicite ; pas d'exécution autonome ni de secrets en clair présentés comme protégés |
| Distribution | Installation locale Linux et fonctionnement hors ligne après installation |

## 5. Couverture et stratégie d'enrichissement

| Famille | V1 | Extension post-V1 |
|---|---|---|
| ATT&CK Enterprise | Index intégral STIX et liens documentaires pertinents | Suivi des versions, autres matrices sur besoin, approfondissement pédagogique |
| HTB classiques / Academy CPTS | Cartographie des compétences publiques ; exercices synthétiques réseau, web, Windows/Linux et AD | Fiches originales par thème, références licites, scénarios autorisés ; pas de reproduction des labs payants ni de solutions d'examen |
| OSCP / OSCP+ | Gestion d'une mission, preuves, rapport, référentiel statique séparé | Ajuster aux règles officielles en vigueur ; pas de garantie d'admissibilité |
| Root-Me réaliste | Modèle générique de lab, réseau et applications, notes et preuves | Scénarios originaux et couverture thématique progressive |
| Outils | Nmap XML et imports locaux prioritaires, inventaire de versions | Adaptateurs supplémentaires selon formats fiables et besoins constatés |

Il est irréaliste de garantir une couverture exhaustive de tous les labs et toutes les techniques en quatre semaines. Suivre la couverture par compétence, protocole, plateforme, technique référencée, type de donnée, cours disponible et scénario validé. Ne jamais confondre nombre de fiches et qualité de couverture. Les labs évoluent ; la base doit rester éditable sans nouvelle version du moteur à terme.

## 6. Méthode de livraison

Quatre gros lots après 13, pas de lots artificiels pour chaque crate. Un ZIP cumulatif + `apply.py` ; installation des dépendances, build frontend, formatage Rust, build release, commit ciblé et push. Arrêt au premier échec. Pas de gate sur le commit ou la propreté du dépôt, mais sauvegarder les fichiers remplacés et ne pas inclure les données de mission. `--no-push` disponible. La compilation n'établit pas la fiabilité ; réservons la validation UX et les scénarios de bout en bout à la consolidation RC, avec des vérifications ciblées du moteur lors des changements majeurs.

## 7. Références officielles

- MITRE ATT&CK data: https://attack.mitre.org/resources/attack-data-and-tools/
- Nmap XML: https://nmap.org/book/output-formats-xml-output.html
- HTB Academy: https://academy.hackthebox.com/
- HTB Help Center: https://help.hackthebox.com/
- OffSec OSCP+ Exam Guide: https://help.offsec.com/hc/en-us/articles/360040165632-OSCP-Exam-Guide
- OffSec OSCP+ FAQ: https://help.offsec.com/hc/en-us/articles/4412170923924-OSCP-Exam-FAQ
- Root-Me: https://www.root-me.org/
- OWASP WSTG: https://owasp.org/www-project-web-security-testing-guide/

Les règles d'examen peuvent changer ; la roadmap n'est ni une autorisation d'usage ni une certification de compatibilité.

## UX correction — WORKBENCH-16

The user-prioritized Calm Workspace delivery precedes the remaining Acquisition & Professional Workflow work. Home, simplified navigation, the selection-based inspector and short recommendation list are implemented in this delivery. The earlier WB-16 acquisition, security and professional workflow acceptance criteria remain pending. This change does not constitute a V1 release.

## Delivery WB-17 — Persistent Report Studio

RPT16-07: explicit revision-controlled SQLite report drafts, reopen/reload, exact literal redaction of the editable report, and portable backup compatibility through schema 7. Manual review remains mandatory for export. This does not constitute RC1: release acceptance, encryption, collector integration, full ATT&CK indexing, substantive course coverage, PDF/DOCX and native packaging remain open. Next prioritize RC readiness and user feedback on the actual desktop, with remaining feature gaps explicitly tracked rather than marked complete.

## Delivery WB-18 — Knowledge Library

Independent native course registry, searchable course and cheatsheet reading surface, 12 expanded protocol lessons, imported reference facets and exact-ID-first ranking. Enterprise STIX objects with explicit non-Enterprise domain metadata are excluded on new imports. No new schema or dependencies. The complete official Enterprise bundle must still be supplied locally and imported by the user; coverage of labs, native recommendation ranking, collectors, vault, exports and RC acceptance remain open.

### WORKBENCH-19 — Inventory Review (increment)

- DATA14-03 / DATA14-06: expose existing append-only endpoint history with source artifact metadata, pagination and field-level comparisons.
- ING14-04: classify scan preview against recorded inventory; warn on repeated endpoints. Preview remains advisory rather than an atomic revision check.
- Remaining: typed observations beyond endpoint fingerprints, unified context revision, broader import adapters and acceptance testing. No new schema migration.

### WORKBENCH-20 — Consolidated acquisition and documentation

- ING14-04: native revision-checked preview/commit and comparison against a consistent snapshot; same raw digest and format required.
- Acquisition: JSON and TSV interchange adapters alongside both Nmap formats, current inventory exchange and raw source review with bounded pagination. New schema contract and offline drift fixtures.
- Security: private SQLite file permissions and startup sidecar checks, not encryption. Existing backups/exports remain plaintext.
- Knowledge: expand the 13 remaining introductory topics and cheatsheets, bump related revisions; total remains 25 rules/topics. No change to rule matching coverage.
- RC blockers: Rust/Tauri compilation and end-to-end UX acceptance, native distribution, vault/secret handling, expanded context evaluation, larger curriculum and full external reference import. Explicitly defer collectors/advanced exports rather than label incomplete capabilities as complete.

### WORKBENCH-21 — Security and release preparation

- SEC16-06: isolated encrypted private text per mission (schema 8), authenticated revision replacement, bounded KDF, explicit unlock/save, short editor lease. Backups preserve ciphertext. General mission storage and exports remain plaintext; feature requires independent review and local acceptance.
- RC17-04: production CSP with local IPC, separate Vite development policy; actual WebView validation outstanding.
- RC17-06: optional native Debian package build path, no signing, no artifact bundled here. Add Linux distribution guide and release acceptance checklist.
- P0 remaining: actual Rust/Tauri compilation and desktop/package acceptance, expanded native context evaluation, curriculum and reference coverage. Do not mark stable before acceptance. No automatic collector or exploit execution added; PDF/DOCX remain deferred.

### WORKBENCH-22 — Evidence-driven context

- CTX15-04: bounded bundled conjunctions over observed entity kinds, missing kinds, distinct namespace labels and typed direct local relations. Match reasons and exact evidence IDs originate in Rust; the UI validates these against its snapshots. Partial grammar only; no transactionally unified snapshot.
- CTX15-06: explicit missing-information filter and evidence-dependent invalidation; current frontend scoring remains. Existing review change tokens may invalidate once after update.
- K16-05: 12 new review topics (37 total) and corresponding original Markdown courses/cheatsheets; eighth synthetic scenario with explicit positive/negative acceptance steps. This is not exhaustive certification coverage.
- Next P0: run the existing acceptance sequence locally, resolve compilation/runtime defects, then prioritize remaining native context performance and acquisition. P1: distribution build and independent security review. No stable release claim.

### WORKBENCH-23 — Consistent assessment and release acceptance

- One transactional read model for inventory, knowledge graph and recorded access contexts. CLI and desktop use the same report snapshot for all four sections. No migration.
- Access review change tokens include permission records and closure state; archived/hypothetical identities cannot be selected as verified observations for new access records.
- Avoid out-of-order UI refreshes; retain a consistent view on failure and require retry before canvas writes. Reduce redundant projection work.
- Add isolated XDG acceptance launcher and session/permission walkthrough. Full local compilation, packaging, security and functional acceptance remain mandatory. No stable release declaration.

### WORKBENCH-24 — Scoped acquisition and local knowledge authoring

- ING14: selected-host import, native match classifications, manual atomic batch registration, and full-paste format detection. Existing digest and revision protections apply. Source artifact remains unfiltered.
- CTX15 / K16: author a local source pack from JSON rules and Markdown using a standalone builder; preview and confirm native installation from both UI entry points. Local metadata-only rule policy unchanged. No new bundled rules or scenarios.
- RC: add explicit synthetic acceptance procedures for scope selection, registration, cancellation and repeated pack installation. No schema migration or new dependency. Native compile, real UI validation, full packaging and further curriculum work remain open. No live collector or automatic command execution added.

### WORKBENCH-25 — Knowledge lifecycle and infrastructure curriculum

- CTX15 / K16: list local pack files, expose invalid files and registry warnings, and enable/disable canonical packs with a raw SHA-256 confirmation and conflict checks. No change to the pack schema or local rule policy. Installed content is not deleted. Writer serialization is process-local; use one desktop instance for pack management.
- K16: 45 bundled review topics, 90 Markdown documents, nine synthetic scenarios. New infrastructure protocols: MQTT, AMQP, IPP, rsync, VNC/RFB, SIP, syslog and RPC. The new courses cover service roles, observation interpretation and evidence handling, not full certification labs.
- RC: extend the isolated reception workflow with pack state transitions and a closed-service negative control. No migration or dependency. Remaining: Rust/Tauri compilation, local end-to-end reception, native packaging, complete certification curriculum, and further context evaluation.

### WORKBENCH-26 — Review continuity

- CTX15 / UX: scoped Available/Blocked/Reviewed queue with search, resume-first ordering, counts and historical outcome display. No new navigation surface.
- CTX15: newest investigation is authoritative; prevent reactivation of older outcomes after an intervening review. Blank skipped/completed outcomes are inconclusive. Machine triage includes full finding content in its change token. Existing triage/report reviews may need a new validation. Frontend freshness checks remain non-atomic with backend writes.
- RC: document synthetic reception and prioritize actual desktop compilation and packaging. No new rule or dependency, no database migration. Catalog remains 45 topics; no integrated collector execution.


### WORKBENCH-27 — Transactional review outcomes and reception workflow

- CTX15: re-evaluate the selected review against the latest coherent snapshot and compare displayed outcome/state. Commit an outcome in one SQLite transaction with a workspace event watermark; concurrent recorded changes reject the write. New review creation and outcome use the same transaction. The native store checks workspace and host identity. This is optimistic consistency, not a native authorization gate for rule semantics. Knowledge pack edits, external database changes and evidence attachment are not fully covered.
- UX / ING14: add a machine observation notebook inside the existing fact inspector, with a single-note or reviewed batch mode (100 items max), common source and transactional persistence, plus search and pagination over the coherent snapshot. Plain-text notes are not inferred facts.
- RC17: add direct binary launch in a separate XDG profile and unsigned build manifest generation. No compiled package is delivered here. Complete actual local build and reception before V1.
- No new migration, dependency or rule. Remain at 45 topics and nine scenarios. Integrated collectors, certification coverage, runtime verification and native packaging remain open.

### WORKBENCH-28 — Explainable review and coverage

- CTX15: review queue score incorporates direct last-prerequisite dependencies, with bounded bonus and explicit rationale. Resume-first ordering and stable tie breaks retained. This is workflow review ranking, not a risk or access calculation.
- K16: coverage audit for open recorded endpoints, distinguishing specialized native matches, available but unmatched specialized rules and generic-only endpoints. Six original infrastructure policy courses and matching rules; 51 rules, 102 documents, ten scenarios. No assertion of exhaustive certification coverage.
- ING14: bounded UTF-8 file intake into the existing observation notebook, explicit human review and source required before atomic save. No automatic fact extraction or live collector.
- RC: synthetic coverage walkthrough and documented expected results. No migration or dependency; full local native build, functional reception, distribution and security review remain open.

### WORKBENCH-29 — Catalog quality and release integrity

- K16: deterministic source audit with protocol inventory, document metrics, exact source hashes, synthetic scenario catalog gaps and optional offline STIX ID verification. Active native catalog metrics and reference filtering in the existing library. No claim of semantic ATT&CK or certification coverage.
- CTX15: stronger bundled-source validation before application, aligned with native field and byte bounds. Memoized course search index; no change to rule selection or ranking.
- RC: independent unsigned artifact verification and optional lockfile comparison; update reception documentation. Full native compile and functional reception still required. 51 rules, 102 documents, ten scenarios; integrated collectors and complete curriculum remain open.
- Native review evaluation now indexes candidates by canonical protocol and deduplicates aliases. Existing limits and match semantics remain; benchmark and native compilation outstanding.

### WB-30 — Structured fact intake (sources delivered; native reception pending)

- DATA14-03 / ING14-04: host-scoped TSV batch intake with native preview, exact duplicate detection, conflict rejection, revision-checked atomic commit, common provenance and human confirmation.
- UI14-02: expose entity revision history directly in the existing fact inspector.
- Remaining: canonical identity reconciliation, typed service links, broader acquisition adapters, native integration verification, and V1 reception. This does not increase the contextual rule count or certification coverage.

### WB-31 — Contextual learning and knowledge coverage (sources delivered; native reception pending)

- UX / K16: read protocol-specific courses and cheatsheets directly from the service inspector, including inactive or closed endpoints with relevant catalog entries. Distinguish current native matches from editorial references.
- K16: searchable independent methodology guides accessible before creating a mission; six original guides with synthetic examples and questions/answers. Extend static catalog audit. Guides are bundled at build time.
- K16: filter coverage by machine, status, protocol and rule identifier; consult corresponding documentation and copy aggregated JSON counts without host identifiers or raw evidence. Custom labels may still contain sensitive information. Coverage is not certification or technique coverage.
- RC: remove an unintentionally nested archive from the delivery. No new rule, dependency or migration. Native build and real application acceptance remain outstanding.

### WB-32 — Unified search and local intake readiness (sources delivered; native reception pending)

- UX: redirect active host, service and fact search results into the primary discoveries canvas, selecting the matching inspector and machine filter. Reuse the coherent graph snapshot; evidence remains fetched separately. Archived facts stay accessible in the secondary graph.
- ING14: offline preparation of manually collected HTTP response metadata into the existing observation notebook. Only selected metadata, not arbitrary header values or bodies, is retained in the generated draft; user reviews and provides provenance before saving. No network request, new fact inference or tool execution.
- RC: optional local executable availability view on Home and standalone Linux preflight for basic build dependencies and Debian package versions. No automatic installation or new build gate. Full compilation, packaging, security review and actual reception remain open.
- No new dependency, database migration or rule. Integrated collection, broader training coverage and advanced contextual evaluation remain incomplete.

### WB-33 — Reviewed metadata evidence (sources delivered; native reception pending)

- ING14: shared offline HTTP and certificate metadata adapter, preparation of reviewed note or structured fact drafts; native preview, conflict review, explicit source and transaction remain mandatory.
- CTX15: bundled `metadataEvidence` predicate binds observed descriptive metadata to the exact recorded host and endpoint label. Two documentary reviews, with provenance and revision-sensitive review status. Endpoint linkage is label-based, not a schema-level foreign key.
- K16: two original course/cheatsheet pairs and an eleventh synthetic scenario covering endpoint isolation and hypothetical observations. 53 rules, 106 course/cheatsheet documents and six independent guides.
- RC: local compilation and real reception remain required. No migration, dependency or network collector; certificate trust is not evaluated and local packs do not support the new predicate.
