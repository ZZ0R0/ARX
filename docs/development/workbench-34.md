# WORKBENCH-34 — Intelligence Core

## Parcours de réception

1. Ouvrir Examples → Metadata gap to reviewed evidence. Sélectionner la machine A, port TCP 443.
2. Deux revues de lacune HTTP/TLS sont attendues sur cet endpoint. Le port 8443 et la machine B restent indépendants.
3. Dans Import structured discoveries → Summarize collected metadata, utiliser l'exemple HTTP embarqué. Préparer la fiche, renseigner la provenance, prévisualiser et confirmer. La lacune HTTP disparaît; une revue de l'interprétation apparaît. La lacune TLS reste.
4. Dans le format certificat, ouvrir Inspect a public PEM certificate locally. Utiliser `docs/examples/ingestion/synthetic-public-certificate.pem` (certificat auto-signé de démonstration; aucune clé privée livrée). Après inspection, vérifier les dates et l'empreinte, préparer puis enregistrer le fait. L'autre lacune doit disparaître sur ce seul endpoint. Aucun réseau ni clé privée.
5. Dans Library → Manage local course packs, installer `docs/examples/knowledge/metadata-gap-example.json` pour vérifier une règle locale conditionnelle. Désactiver le pack ensuite si souhaité. Les packs n'exécutent pas de commandes.
6. Dans Library → Local vulnerability advisory reference, charger un bundle normalisé conforme au schéma `schemas/advisory-bundle-v1.schema.json`. L'exemple vide sert de structure, pas de source de CVE. Les données sont volatiles et non vérifiées.

## Architecture

`review_templates.rs` résout les trois familles de diagnostics historiques au moment du matching natif. Le frontend affiche la projection et incorpore le template dans la signature de revue; une ancienne revue peut devenir obsolète. Les nouveaux prédicats `metadataEvidence` et `metadataMissing` sont mutuellement exclusifs et peuvent être utilisés dans les packs locaux documentaires. Le ciblage d'endpoint des métadonnées repose toujours sur une convention de libellé et la machine enregistrée, pas sur une clé étrangère. `offline_certificate.rs` est un point d'entrée Tauri borné pour `/usr/bin/openssl x509`; aucune exécution shell ni commande personnalisée. Dépendance système: OpenSSL installé dans ce chemin, non ajoutée à Cargo.

Le nouveau registre CVE est une recherche manuelle par ID, pas un rapprochement produit/version ni un importeur NVD complet. La priorité de base, la pénalité de paramètres et la qualification de lacune proviennent désormais du moteur natif. Le classement final et le pipeline restent côté TypeScript. Vérifier localement la compilation et les parcours avant usage réel.
