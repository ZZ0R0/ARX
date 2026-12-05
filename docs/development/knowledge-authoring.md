# Ajouter des connaissances à ARX (WORKBENCH-15)

## Ce qui fonctionne dès ce lot

```
knowledge/
  scenarios/*.json
  review/
    rules/*.json
    courses/*.md
    cheatsheets/*.md
```

Les règles et documents livrés avec le produit sont désormais embarqués par le build Rust (`crates/storage/build.rs`), sans modification du frontend. Les scénarios demeurent embarqués par Vite. Les packs de revue locaux, décrits dans `native-review-registry.md`, sont chargés à chaud et indépendants du dépôt. Les anciens packs Library restent distincts.

## 1. Ajouter un scénario

Copier `knowledge/scenarios/mixed-review.json` vers `knowledge/scenarios/my-example.json`. Modifier `id` en `my-example`, le titre et les machines. Les IDs de machine et d'entité sont locaux au scénario. Utiliser uniquement des adresses de documentation `192.0.2.1` à `192.0.2.254` pour ces démonstrations, des valeurs fictives et des sources commençant par `SIMULATED`. Les vraies missions sont créées depuis le logiciel et utilisent leur propre périmètre.

```json
{
  "schema_version": 1,
  "id": "my-example",
  "title": "DNS review",
  "description": "Synthetic domain observation",
  "hosts": [
    {
      "key": "dns",
      "address": "192.0.2.60",
      "label": "demo-dns",
      "os": "Linux (synthetic)",
      "services": [{"port": 53, "transport": "udp", "name": "domain", "product": "Example DNS", "version": "", "state": "open"}],
      "entities": [{"key": "zone", "kind": "domain", "label": "lab.example.test", "confidence": "observed", "notes": "Fictional zone", "provenance": "SIMULATED instructor fixture"}],
      "observations": ["SIMULATED: namespace supplied by instructor"]
    }
  ]
}
```

`review` est facultatif : par exemple `udp:53` marque la revue du service comme terminée dans la démonstration ; `session` peut référencer une identité locale et une permission simulée, voir `internal.json`. Le scénario décrit un état initial, pas des commandes à exécuter. Les démonstrations apparaissent automatiquement dans le menu Examples après reconstruction. La création utilise les IPC ordinaires ; une erreur en cours de création peut laisser une mission synthétique partielle visible, sans écrasement des autres missions.

## 2. Ajouter une règle

Copier un JSON dans `knowledge/review/rules/` et donner un nouvel ID (nom du fichier identique, sans extension). Les champs nécessaires sont :

- `id`, `revision`, `title`, `reason`, `priority` (0 à 100).
- `protocols` : alias explicites reconnus par le normaliseur ; tableau vide signifie tout protocole ouvert.
- `condition` : `open`, `missing-fingerprint`, `identity-observed` ou `entity-observed`. Le dernier exige `entityKinds`. Les entités hypothétiques et archivées n'activent pas les règles dépendant d'observations.
- `expected` : faits à documenter ; `mitre` : IDs vérifiables, éventuellement vide.
- `course` : métadonnées et résumé hérités, conserver le format présent dans un exemple. Les fichiers Markdown sont le contenu affiché. `command` : facultatif, uniquement un identifiant de diagnostic déjà pris en charge par le code ; le JSON ne contient pas de shell libre. Omettre ce champ pour une fiche documentaire.

Le moteur natif prend en charge les quatre conditions existantes et les champs `allPresent` / `anyMissing` sur les métadonnées. Les packs locaux sont limités aux revues documentaires de service. Les relations intermachines explicitement renseignées créent des revues de provenance distinctes. Modifier `revision` lors de toute évolution ; une empreinte SHA-256 du contenu entre également dans la signature de l’investigation.

## 3. Écrire un cours ou une cheatsheet

Créer `knowledge/review/courses/<id>.md` (obligatoire pour la règle) et `knowledge/review/cheatsheets/<id>.md` (facultatif). L'inspecteur ouvre le cours et la fiche courte. Le rendu prend en charge titres, paragraphes, listes à puces et blocs de code ; le HTML brut, les images distantes, les liens actifs et les extensions Markdown ne sont pas interprétés par ce premier renderer.

Structure recommandée : objectifs, principe, contexte, méthode de revue, observations à capturer, interprétation, limites/faux positifs, références officielles. La cheatsheet résume les points à vérifier et l'interprétation, sans se substituer au cours. Rédiger des contenus originaux, citer les RFC, documentations éditeurs et thèmes publics des formations. Ne pas recopier des cours propriétaires, flags, corrigés, ou sujets d'examen.

## 4. Enregistrer de nouvelles informations

- Créer une mission et déclarer la machine avec son IP ; utiliser l'inventaire pour les services et fingerprints.
- Cliquer Import Nmap : choisir un fichier XML ou coller le XML. La sortie console Nmap au format reconnu par le lot 14 est également acceptée. Seules les machines déjà enregistrées sont mises à jour ; les autres sont comptées comme ignorées. La prévisualisation avant enregistrement est disponible depuis le lot 14.
- Dans le pipeline, sélectionner une étape liée à la machine. Ouvrir Capture structured discovery : choisir le type (identité, groupe, domaine, application, partage, fichier, configuration, privilège, réseau ou autre), le nom, les détails, le niveau de confiance et la source. Pour une session, utiliser Access contexts. Les relations sont ajoutées dans Knowledge graph.
- Enregistrer la découverte. Le pipeline recalcule les suggestions à partir du snapshot courant. Une note libre reste du texte : elle ne crée pas implicitement de faits structurés. Une hypothèse ne déclenche pas une règle d'observation.
- Enregistrer le résultat de l'investigation et joindre la preuve. Une investigation terminée ne constitue pas automatiquement un finding.

## 5. Diagnostic des contributions

Le registre vérifie les identifiants, les types, les priorités, les conditions, les références de cours et la cohérence des scénarios au chargement. Les archives de développement contiennent un contrôle statique de ces fichiers. Un fichier invalide doit être corrigé avant distribution. Ne pas utiliser des identifiants réels, secrets ou données de mission dans `knowledge/` ; ce répertoire est destiné à être versionné dans Git.

Les scénarios peuvent aussi décrire des `relations` entre entités référencées par les clés de machines et d’entités ; exemple `knowledge/scenarios/relationship-review.json`. Les relations sont des faits de démonstration, pas des séquences exécutables.

## WORKBENCH-22 additions

For built-in documentation reviews, the new fields `allEntityKinds`, `anyMissingEntityKinds`, `multipleDomainLabels`, and `relation` can be used without editing Rust or React. See `native-review-registry.md`. Examples: `dns-domain-gap.json`, `web-app-configuration.json`, `directory-membership-evidence.json`. Add the matching Markdown files and rebuild. Local hot-loaded packs remain service metadata reviews. The scenario `predicate-review.json` demonstrates the difference between observed and hypothetical facts and explicit relationships; see `workbench-22.md` for the acceptance sequence.

## WB24 — Build and review a local source pack

Use `docs/examples/knowledge/source-pack/` as an editable starting point. Assemble a fresh output using `python3 scripts/build_review_pack.py SOURCE_DIR OUTPUT.json`. Keep the JSON rule and Markdown course/cheatsheet as separate source files. The builder checks metadata-only local rules against the existing contract; Rust performs authoritative validation during preview and installation. See `docs/development/workbench-24.md` for the preview/confirmation workflow and limits. No compilation or external network access is needed to assemble or install such a pack in an already running ARX build.

## WB25: gérer le cycle de vie

Dans Library → Manage local course packs, choisir Install another pack, puis prévisualiser et installer. La liste présente le nom, la révision, le nombre de règles, l'état du fichier et les avertissements. Disable désactive sans supprimer le fichier ; Enable le réactive après validation. Les règles embarquées ne peuvent pas être désactivées. Un pack désactivé conserve son identifiant ; ne pas essayer de le réinstaller. Voir `native-review-registry.md` pour les limites de concurrence, de capacité et de sauvegarde.

## Independent methodology guides (WB-31)

For conceptual material that does not require a recommendation, create a Markdown file in `knowledge/guides/` and add a corresponding entry to `index.json`. The index fields are `id`, `title`, `category`, `summary`. The filename must be `<id>.md`. Guides are bundled at frontend build time and are available without a mission. They are intentionally independent of local review packs and rule evaluation. See `workbench-31.md` for validation and reception.

### WB-33: descriptive metadata predicate

Bundled rules may specify `"metadataEvidence": "http"` or `"metadataEvidence": "certificate"`. The evaluator requires a recorded active `other` entity on the same host, with observed or confirmed confidence, nonempty notes and an exact label `HTTP response metadata (tcp:443)` or `Certificate metadata (tcp:443)` for the currently evaluated endpoint. Protocol filters and open state still apply. The label is a documentation convention rather than a verified endpoint foreign key. The predicate is not supported in local packs. See `workbench-33.md` for the reviewed intake workflow and limitations.


## WB-40 — Approved diagnostics

The embedded `knowledge/review/diagnostics.json` describes six fixed diagnostic renderers; Rust verifies the descriptor set against the compiled capabilities. Local packs may now reference `http-head` or `dns-soa` in `command`, with a nonempty explicit compatible protocol list and respectively `metadataMissing: http` or `metadataMissing: dns-soa`. This supersedes the older blanket restriction on command references. A pack cannot define shell syntax, launch a process, or add a new renderer. The native preview shows the reference. The adapter opens from a matching missing-evidence recommendation. For TLS transport handshakes, the output requires manual interpretation and is not accepted as a certificate summary by assumption.

## WB-64 — Portée explicite des faits et lacunes documentaires

Les packs locaux peuvent désormais utiliser `endpointEntityKinds` (toutes les catégories présentes sur le service exact) et `endpointMissingEntityKinds` (au moins une catégorie non documentée sur ce même service). Le second exige une condition positive disjointe. Seules les catégories `application`, `configuration`, `share`, une liste explicite de protocoles, la condition `open` et l'absence de `command` sont autorisées pour ces prédicats locaux. Les packs peuvent aussi déclarer `metadataIncomplete` pour les quatre formats existants, sans commande ni prédicat de métadonnée contradictoire. Le schéma, l'assembleur et la prévisualisation native reflètent cette extension. Voir l'exemple `docs/examples/knowledge/endpoint-review-source-pack/` et `workbench-64.md`. Les faits sans rattachement explicite et les hypothèses ne satisfont pas les conditions de présence. Une lacune documentaire ne constitue pas une vulnérabilité.
