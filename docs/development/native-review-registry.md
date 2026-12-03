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
