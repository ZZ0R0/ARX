# WB-37 — Typed endpoint evidence

Les nouveaux faits saisis depuis un service sont rattachés à une observation de ce service, par clé étrangère. La base vérifie la mission et la machine; l'ancre est immuable. L'endpoint reste stable au fil des scans. Les quatre adaptateurs enregistrent en plus un type explicite. Modifier un libellé ne change pas le type; éditer le TSV d'un brouillon d'adaptateur revient à un fait générique. Un texte ressemblant à une preuve ne satisfait pas le prédicat de preuve. Les autres prédicats restent volontairement à l'échelle de la machine.

## Réception manuelle (profil isolé)

1. Créer l'exemple `Typed endpoint evidence`. Dans DEMO-META-A, sélectionner 443/tcp: les revues HTTP et certificat doivent correspondre aux faits typés, dont le libellé HTTP est libre.
2. Sélectionner 8443/tcp: la note générique ressemblant à une preuve HTTP ne satisfait pas la règle de métadonnées. La lacune reste visible.
3. Dans DEMO-META-B, le certificat hypothétique ne satisfait pas la règle.
4. Depuis la suggestion de lacune HTTP, importer l'extrait synthétique et préciser sa provenance; prévisualiser puis enregistrer. Vérifier l'apparition de la revue correspondante sur le seul endpoint concerné.
5. Modifier le libellé d'une preuve typée dans son inspecteur; le type demeure. Archiver la preuve: la lacune doit réapparaître.
6. Importer une nouvelle observation de version du même service; l'ancre de preuve doit toujours pointer vers le même endpoint.
7. Sauvegarder la mission, auditer le fichier et restaurer dans un profil isolé.

## Compatibilité

La migration v9 est additive. Les faits historiques ne sont pas interprétés à partir de leur libellé ou provenance. Ils restent dans le graphe mais peuvent nécessiter un nouvel import typé. La portée et le type ne sont pas modifiables après création; archiver puis recréer en cas d'erreur. L'export et la restauration v5–v9 conservent les données, avec migration à l'ouverture. Les métadonnées restent des déclarations revues par l'utilisateur, pas une preuve cryptographiquement vérifiée.

Compilation native et réception Tauri nécessaires. Les collecteurs réseau, corrélation automatique CVE/CPE et classement natif ne sont pas livrés ici.
