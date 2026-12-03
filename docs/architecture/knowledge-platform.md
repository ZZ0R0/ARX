# Architecture cible — Knowledge Platform

## Séparation des responsabilités

```
React / Tauri desktop
  Canvas (faits) | Next Tasks | Inspecteur | Rapport
                  typed IPC
Rust runtime / services
  Ingestion -> Normalizer -> Review -> Observation transaction
  Snapshot -> Context engine -> Ranked recommendations
  Registry -> Rules / Courses / Templates / Scenarios / References
  Evidence -> Journal -> Reporting
SQLite / artifact store / vault separate
```

La carte est une projection d'un graphe de faits. Les recommandations ne sont pas des faits. Une tâche complétée n'est pas une preuve d'accès ni une vulnérabilité confirmée. L'interface affiche la relation entre les trois sans les mélanger.

## Domaine et invariants

Un workspace possède ses machines et son périmètre autorisé. Une machine possède des interfaces et endpoints (transport, port, adresse). Un service est un fingerprint observé, daté, dont les champs peuvent rester inconnus ; produit, version et CPE ont leurs propres sources. Les identités sont séparées de leur libellé et de leur domaine ; une session est un contexte observé, pas une connexion initiée par ARX. Les ressources, applications, configurations, droits et relations sont des entités explicites. Une relation conserve ses extrémités, son type, sa confiance et sa preuve. Une hypothèse ne devient pas observation par simple corrélation.

Chaque fait doit conserver un ID, une révision, le workspace, le sujet, le type, la valeur normalisée, la source, la date, la confiance et les références aux preuves. Les conflits sont visibles et résolus par une nouvelle observation, pas par effacement. Les projections courantes sont recalculables. Aucune information ne doit traverser une frontière de mission sans import explicitement accepté.

## Registre de connaissances

Le format actuel (lot 13) est décrit dans le guide de contribution. Les formats cibles ci-dessous seront versionnés séparément :

| Type | Contrat cible |
|---|---|
| Pack | ID, révision, schéma, description, auteur, licence, références, dépendances, empreinte et limites |
| Rule | ID, révision, conditions déclaratives bornées, sujets, faits attendus, priorité, références de contenu et politique |
| Course | ID, langue, niveau, objectifs, Markdown original, sources et date de revue |
| Cheatsheet | ID, Markdown, lien vers cours et référence de version |
| Diagnostic template | ID, outil approuvé, paramètres typés, contraintes de validation, résultat attendu, version ; aucun script libre |
| Scenario | ID, initial state synthétique, observations, expected milestones, références pédagogiques ; pas de séquence exécutable |
| Adapter | Type source, version supportée, parser, limites, mapping observation, erreurs ; exécutions limitées à des collecteurs approuvés |
| Reference | Source, ID externe, version, date, licence, relations et statut déprécié |

Une mise à jour de pack ne doit pas modifier silencieusement les révisions d'une investigation déjà archivée. Le moteur cible conserve un snapshot des références et des données ayant justifié une recommandation. Les conditions sont des données, pas du JavaScript ou du code Rust importable.

## Contrat logique du moteur

Entrée : snapshot de mission immuable, révision, profil, catalogue versionné, sélection éventuelle. Sortie : recommandations identifiées et ordonnées, statut applicable/manquant/contradictoire/bloqué/obsolète, références aux faits, paramètres et sources, raisons du classement, contenu pédagogique. Aucun effet de bord. Le résultat doit être stable pour une entrée identique. Un fait absent n'est pas faux. Les recommandations terminées peuvent redevenir obsolètes si un fait dont elles dépendent change. Un changement sans rapport ne doit pas invalider toutes les investigations.

En V1, on privilégie les revues de configuration, la documentation des relations observées et les diagnostics limités. Le moteur ne constitue pas un planificateur d'exploitation ou de mouvement latéral, ne sélectionne pas d'exploit en fonction d'un fingerprint et ne réutilise pas automatiquement les identités ou secrets entre endpoints. Les déplacements et accès effectivement constatés peuvent être documentés et visualisés avec leurs sources.

## Acquisition : trois niveaux compatibles

1. Saisie manuelle structurée depuis le canvas ; toujours disponible.
2. Import de fichier ou collage : identifier le format, parser en mémoire, proposer un diff, accepter les observations, conserver l'artefact brut. XML Nmap en premier ; texte console moins fiable et jamais considéré comme exhaustif.
3. Collecteur local approuvé : mêmes formats de sortie et même pipeline d'ingestion. Décision humaine, cible explicitement autorisée, arguments bornés, délai, annulation, taille maximale et journal d'exécution. Aucun shell arbitraire, aucun déclenchement récursif depuis une recommandation. Les résultats d'outils interactifs sont saisis/importés manuellement.

Le parseur ne déclenche pas d'exécution. Un port ouvert n'implique ni version, ni vulnérabilité, ni accès. Les références de versions et bulletins publics restent des pistes à vérifier.

## UI et performances

La sélection machine/service/entité doit être commune à l'inventaire, au canvas, à Next Tasks et à l'inspecteur. Les suggestions filtrées peuvent être désélectionnées sans perte. Les relations réelles et les suggestions ont des styles distincts ; les branches ne sont pas artificiellement imposées. Les nœuds sont regroupés par machine ; sous-graphes et listes paginées évitent les milliers de nœuds simultanés. Les modifications sont transactionnelles, et le recalcul est associé à une révision. La couche IPC doit être validée côté Rust et les opérations longues annulables.

## Migration depuis WORKBENCH-13

13 externalise les connaissances compilées, sans changer les schémas SQLite ni déplacer prématurément le moteur. 14 unifie le parcours et l'acquisition. 15 introduit le registre natif et la projection contextuelle Rust, puis supprime le moteur frontend redondant après vérification de la compatibilité des identifiants et états. 16 étend les adaptateurs et les exports. 17 stabilise. Les données existantes doivent rester lisibles ; aucune migration destructive n'est requise pour le lot 13.
