# WORKBENCH-38 — Native Review Workflow

## Contrat et responsabilités

`review_workflow(nodes, history)` (IPC Tauri) évalue un DAG documentaire dans l'ordre topologique fourni. Rust contrôle l'unicité des nœuds et de leurs prérequis, leur existence préalable, la taille et la validité des données, puis calcule les marqueurs v1, les états, les références aux résultats présents ou obsolètes et le classement. Les états terminaux restent observed/completed/skipped; completed et skipped nécessitent une justification. Le rang est calculé sur l'ensemble des nœuds, indépendamment du filtre de la file.

La construction des descriptions, les relations d'affichage et les entrées de révision restent en TypeScript. Le contrat n'autorise aucune exécution d'outil. Les nœuds sont des projections de revue et pas des attestations d'accès. L'écriture d'un résultat conserve la vérification transactionnelle de la révision déjà en place. Il ne s'agit pas encore d'une validation serveur indépendante de chaque nœud généré.

## Réception manuelle

1. Compiler puis ouvrir un profil isolé avec `apply.py . --acceptance`.
2. Créer une démonstration existante, par exemple `Typed endpoint evidence` ou `Mail & Naming Context`. Vérifier que la file est alimentée après le calcul natif.
3. Enregistrer une conclusion justifiée sur une revue disponible. Vérifier son passage en historique et le recalcul des prérequis. Une revue clôturée sans justification doit rester non concluante.
4. Modifier une observation pertinente, vérifier l'état obsolète et la disponibilité de l'ancien résultat. Revenir aux valeurs précédentes après une seconde revue: l'ancienne conclusion ne doit pas redevenir active automatiquement.
5. Filtrer la file par machine et service; l'ordre relatif des suggestions conservées doit rester inchangé.
6. Fermer puis rouvrir le profil. Vérifier les mêmes états pour des données identiques. Pour une mission existante, comparer les marqueurs et les revues avant/après la mise à jour.

Le calcul est destiné à conserver les marqueurs v1, mais la compatibilité n'a pas été vérifiée contre le binaire Rust compilé. Aucun gain de performance mesuré. Les imports de très gros graphes peuvent atteindre les limites du contrat. Les critères métier CVE/CPE, collecteurs, catalogue, templates et réception restent ouverts.
