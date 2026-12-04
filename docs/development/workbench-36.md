# WB-36 — Reviewed Acquisition & Next Steps

## Parcours de réception (hors ligne)

1. Ouvrir Examples → Adapter evidence lifecycle dans un profil de réception.
2. DEMO-ADAPTER-1 comporte une observation SOA sur UDP/53 et une empreinte publique sur TCP/22. Vérifier les règles `dns-soa-record-review` et `ssh-public-key-record-review`. TCP/53 doit conserver sa lacune propre. TCP/2222 fermé ne doit pas produire de règle de revue.
3. DEMO-ADAPTER-2 contient seulement des hypothèses: vérifier que ses trois services ouverts conservent leurs lacunes. Les faits de la première machine ne doivent pas les satisfaire.
4. Sélectionner la suggestion « Collect reviewed DNS SOA metadata » pour TCP/53 de DEMO-ADAPTER-1. Ouvrir le fichier `docs/examples/ingestion/synthetic-dns-soa.txt` dans l'adaptateur préselectionné ou charger l'exemple. Préparer le brouillon, saisir une provenance synthétique, prévisualiser puis valider. Vérifier le remplacement de la lacune par la revue pour TCP/53 uniquement.
5. Répéter pour SSH sur DEMO-ADAPTER-2 avec `synthetic-ssh-fingerprint.txt`. La présence de l'hypothèse portant le même libellé peut provoquer un conflit; réviser ou archiver explicitement l'ancienne hypothèse avant l'import. Ne pas écraser le fait.
6. Modifier ou archiver le fait enregistré: vérifier la réévaluation. Réessayer après modification concurrente de la mission et vérifier le refus de l'aperçu obsolète.

## Contrat et limites

Les adaptateurs sont des parseurs locaux: HTTP, certificat, DNS SOA et empreinte publique SSH. Le DNS accepte une seule ligne SOA au format absolu ou un seul bloc dig NOERROR contenant exactement une réponse SOA, avec statut et bit AA rapportés; ne pas confondre cela avec une preuve d'autorité. Les autres réponses doivent être documentées manuellement. Les noms DNS ne sont pas repris dans le résumé. L'adaptateur SSH accepte un résumé OpenSSH SHA-256, pas une clé privée ni un dump de plusieurs clés; le commentaire est omis. Les deux formats conservent seulement les métadonnées sélectionnées. Le fichier source n'est pas conservé par l'adaptateur; la provenance doit être saisie. Les preuves peuvent être conservées séparément selon la politique de données.

Les règles documentaires `metadataEvidence` et `metadataMissing` acceptent maintenant `dns-soa` et `ssh-fingerprint`. Elles ciblent le couple machine/transport/port selon la convention de libellé existante; aucun lien d'accès n'est inféré. La résolution des diagnostics HTTP et DNS réutilise le registre Rust existant et ne lance pas ces commandes. Les templates sont des références de diagnostic à usage explicitement autorisé. L'exécution native reste limitée à OpenSSL local. Les règles de base peuvent coexister avec leurs règles de lacune, sans déduplication sémantique.

## Vérification de livraison

Typage strict et assertions des parseurs sur des données synthétiques; validation statique du catalogue et du scénario. Aucun résultat de compilation Rust/Tauri ni de réception graphique n'est revendiqué. La corrélation automatique CVE/CPE, les collecteurs réseau et les autres éléments de la roadmap restent ouverts.
