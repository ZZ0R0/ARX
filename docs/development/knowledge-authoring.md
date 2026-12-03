# Ajouter des connaissances à ARX (WORKBENCH-13)

## Ce qui fonctionne dès ce lot

```
knowledge/
  scenarios/*.json
  review/
    rules/*.json
    courses/*.md
    cheatsheets/*.md
```

Les fichiers sont embarqués par Vite lors de la compilation. Après ajout/modification, reconstruire le frontend (`npm run build:frontend`) puis l'application selon le workflow habituel. Pas besoin de modifier les composants React. L'import à chaud de ces formats et le registre Rust sont prévus au lot 15. Les anciens packs JSON importés depuis Library et les fichiers de ce nouveau catalogue sont deux mécanismes distincts pour l'instant.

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

Le moteur actuel reste limité aux quatre conditions existantes et aux faits locaux à une machine. De nouveaux prédicats nécessitent encore une modification du moteur ; la roadmap prévoit un langage déclaratif plus expressif. Modifier `revision` lors de tout changement de sémantique ou de contenu : la révision entre dans la signature de l'investigation. La révision n'est pas déduite automatiquement d'un hash au lot 13.

## 3. Écrire un cours ou une cheatsheet

Créer `knowledge/review/courses/<id>.md` (obligatoire pour la règle) et `knowledge/review/cheatsheets/<id>.md` (facultatif). L'inspecteur ouvre le cours et la fiche courte. Le rendu prend en charge titres, paragraphes, listes à puces et blocs de code ; le HTML brut, les images distantes, les liens actifs et les extensions Markdown ne sont pas interprétés par ce premier renderer.

Structure recommandée : objectifs, principe, contexte, méthode de revue, observations à capturer, interprétation, limites/faux positifs, références officielles. La cheatsheet résume les points à vérifier et l'interprétation, sans se substituer au cours. Rédiger des contenus originaux, citer les RFC, documentations éditeurs et thèmes publics des formations. Ne pas recopier des cours propriétaires, flags, corrigés, ou sujets d'examen.

## 4. Enregistrer de nouvelles informations

- Créer une mission et déclarer la machine avec son IP ; utiliser l'inventaire pour les services et fingerprints.
- Cliquer Import Nmap : choisir un fichier XML ou coller le XML. La sortie console ordinaire n'est pas reconnue. Seules les machines déjà enregistrées sont mises à jour ; les autres sont comptées comme ignorées. La prévisualisation avant enregistrement est prévue au lot 14.
- Dans le pipeline, sélectionner une étape liée à la machine. Ouvrir Capture structured discovery : choisir le type (identité, groupe, domaine, application, partage, fichier, configuration, privilège, réseau ou autre), le nom, les détails, le niveau de confiance et la source. Pour une session, utiliser Access contexts. Les relations sont ajoutées dans Knowledge graph.
- Enregistrer la découverte. Le pipeline recalcule les suggestions à partir du snapshot courant. Une note libre reste du texte : elle ne crée pas implicitement de faits structurés. Une hypothèse ne déclenche pas une règle d'observation.
- Enregistrer le résultat de l'investigation et joindre la preuve. Une investigation terminée ne constitue pas automatiquement un finding.

## 5. Diagnostic des contributions

Le registre vérifie les identifiants, les types, les priorités, les conditions, les références de cours et la cohérence des scénarios au chargement. Les archives de développement contiennent un contrôle statique de ces fichiers. Un fichier invalide doit être corrigé avant distribution. Ne pas utiliser des identifiants réels, secrets ou données de mission dans `knowledge/` ; ce répertoire est destiné à être versionné dans Git.
