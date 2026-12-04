# ARX — Roadmap métier révisée (WORKBENCH-36)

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
