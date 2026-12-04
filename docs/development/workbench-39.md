# WORKBENCH-39 — Public material acquisition

## Parcours

Le moteur natif suggère une revue de lacune lorsqu'un endpoint ouvert n'a pas de fait typé de certificat ou de clé publique. L'adaptateur associé accepte désormais directement un fichier public ou une chaîne déjà acquise. `inspect_ssh_public_key` calcule le SHA-256 sur le blob SSH décodé, tandis que `inspect_public_certificate` appelle le lecteur OpenSSL local préexistant. Les résumés sont soumis au même flux de prévisualisation et d'enregistrement transactionnel. Le matériau brut n'est pas enregistré par ces adaptateurs. La provenance proposée est une aide à la saisie; préciser l'origine réelle et l'autorisation de l'association avant enregistrement.

### Formats

- PEM X.509 public, un bloc `CERTIFICATE`, UTF-8 ASCII, maximum 16 KiB. Pas de DER ni de chaîne de certificats.
- OpenSSH public, une ligne, maximum 16 KiB, blob décodé maximum 8 KiB. RSA, Ed25519 et ECDSA NIST P-256/P-384/P-521 (point non compressé). Vérification des champs SSH, tailles et cohérence de l'identifiant; pas de validation mathématique des clés, ni de preuve de possession. Options authorized_keys, certificats SSH, DSA et clés privées non pris en charge.
- Les résumés précédents restent utilisables. Modifier le TSV supprime le typage automatique, comme dans WB-38.

Le nouveau template de négociation TLS manuelle concerne les protocoles implicitement chiffrés explicites (HTTPS, SMTPS, LDAPS, IMAPS, POP3S), TCP uniquement. Aucun appel réseau n'est déclenché par l'application. Sans SNI le certificat retourné peut être celui du vhost par défaut. Le modèle ne déduit pas de vulnérabilité ou de confiance.

## Réception manuelle (profil isolé)

1. Compiler, démarrer via `apply.py . --acceptance`, puis créer `Public material acquisition` dans Examples.
2. Sélectionner la première machine et son endpoint SSH 22. Ouvrir la suggestion de collecte de métadonnées publiques, puis `Inspect OpenSSH public key`. Importer `docs/examples/ingestion/synthetic-ssh-public-key.pub`.
3. Comparer le résultat à `synthetic-ssh-public-key.expected.txt` dans le même répertoire. Préciser que la source est le vecteur public synthétique, préparer et prévisualiser le fait, puis confirmer l'enregistrement.
4. La lacune SSH de cette machine doit disparaître et laisser place à la revue de la preuve. La seconde machine et ses lacunes restent indépendantes. Le port fermé ne doit pas produire de nouvelle suggestion SSH.
5. Sur HTTPS 443 de la première machine, ouvrir la suggestion de certificat, importer `synthetic-public-certificate.pem`. Prévisualiser et enregistrer. Vérifier que le service IMAPS 993 conserve sa lacune et que le template TLS apparaît sur IMAPS mais pas sur FTPS (mode implicite non supposé).
6. Réimporter le même résumé et la même provenance: vérifier la déduplication. Pour une nouvelle empreinte, vérifier le conflit et la procédure de révision explicite.

Les adresses sont synthétiques: ne pas exécuter les templates réseau des démonstrations. L'empreinte attendue est calculée indépendamment à partir du vecteur public RFC 8032. Les données ne contiennent aucune clé privée. La compilation et le parcours Tauri restent à réceptionner; le fichier exemple et le résumé ne constituent pas une exécution Rust.
