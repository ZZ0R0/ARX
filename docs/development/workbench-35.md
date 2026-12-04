# WORKBENCH-35 — Knowledge Platform V2

## Parcours de réception

Depuis une mission synthétique, ouvrir Library / Courses & cheatsheets, puis Learning tracks & gaps. Les 55 sujets embarqués sont répartis en 12 domaines, dont trois sans règles propres. Cliquer sur un cours pour ouvrir son contenu. Les métriques mesurent une classification interne, pas les compétences acquises ou la couverture des examens. Les 10 guides indépendants se trouvent dans Methodology.

Ouvrir Reference catalog / Manage reference packs. Choisir Local CVE advisory bundle et importer `docs/examples/knowledge/advisory-bundle.json`. Ce fichier contient un identifiant fictif et ne doit pas servir de référence réelle. Rechercher CVE-2099-900001. Redémarrer puis vérifier que le pack reste consultable dans la même mission. Un fichier invalide ne doit pas effacer l'ancien pack. Importer à nouveau remplace le pack `local-cve-advisories`; les revues précédentes conservent leur copie versionnée.

Les pages NVD 2.0 locales peuvent être converties sans réseau:

```bash
python3 scripts/convert_nvd_references.py cve docs/examples/knowledge/nvd-cve-example.json /tmp/arx-cve-demo.json --shard demo
python3 scripts/convert_nvd_references.py cpe docs/examples/knowledge/nvd-cpe-example.json /tmp/arx-cpe-demo.json --shard demo
```

Importer les deux sorties comme ARX knowledge pack. Les entrées CPE ont un ID interne dérivé de SHA-256 du nom; la chaîne CPE reste dans le texte. Les statuts CVE et CPE sont conservés comme tags. Chaque page devient un shard indépendant; choisir un identifiant stable pour remplacer la page. Aucun téléchargement intégré, aucune résolution des expressions NVD de configuration, aucune comparaison de versions, aucune conclusion d'applicabilité. Les données de démonstration sont fictives. Sources: https://nvd.nist.gov/products/cpe et https://nvd.nist.gov/general/faq-sections/cpe-faqs.

Importer le bundle STIX Enterprise officiel via le même panneau. Le parseur retient la dernière version de chaque objet par timestamp `modified` (format STIX normalisé), avant exclusion des objets révoqués/dépréciés. Deux révisions identiques mais de contenu différent ou deux identifiants externes actifs identiques sont refusés. Les compteurs concernent les techniques et sous-techniques actives, pas les autres objets STIX. Source: https://attack.mitre.org/resources/attack-data-and-tools/.

## Outils

Le panneau Tool documentation & integration status distingue les références externes des acquisitions existantes. La présence de msfconsole, Wireshark, tshark et jq est vérifiée par le diagnostic local sans exécution. L'inventaire générique des fichiers de listes est en CLI; aucune lecture de contenu, aucun rapprochement avec les faits de la mission:

```bash
python3 scripts/inventory_wordlists.py /chemin/vers/listes-locales > /tmp/arx-list-inventory.json
```

## Critères et limites

Pas de nouveau crate ni migration. Le stockage des références utilise les transactions et sauvegardes déjà en place. Les sources NVD complètes ne sont pas incluses. La nouvelle organisation des guides et outils est embarquée à la compilation. Le moteur de recommandations n'est pas modifié dans ce lot. La compilation Rust/Tauri et les parcours réels restent à confirmer.
