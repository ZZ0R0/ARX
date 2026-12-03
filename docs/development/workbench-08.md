# ARX WORKBENCH-08 — Assessment experience

This cumulative delivery is based on the WORKBENCH-07 payload (WORKBENCH-01 storage foundation required). From the repository root:

```sh
unzip -o ~/Downloads/arx-workbench-08.zip -d ~/Downloads/ && python3 ~/Downloads/arx-workbench-08/apply.py .
```

The installer backs up replaced files outside the repository, installs npm dependencies, builds the frontend, formats Rust, builds the release workspace, commits known source paths and pushes. `--no-push` is available. There is no clean-tree or HEAD gate. No runtime tests are performed.

## Product changes

- Replace the form-heavy global host inspector and flat navigation with a grouped, persistent assessment shell.
- Reopen the last selected assessment (local preference); provide a first-use screen and assessment selector.
- Overview with actual asset, service, investigation and finding counts; shortcuts to the underlying records and recent activity.
- Host-centered inventory with searchable machine list, service table, observations, associated entities, investigations and findings.
- Context inspector for selected service: fingerprint, observation source and matching existing reference topics. Users can plan a manual review and record the result in the investigation journal. No technique is executed automatically.
- Native modal forms for adding machines, importing Nmap XML, recording services, observations, entities, findings and planning investigations. Host metadata remains editable.
- Expanded graph canvas with an adjacent node inspector, collapsible entity/relationship forms, existing persistent layout and global search.
- Existing library, access contexts, evidence, backups and reporting remain accessible. No database migration or new dependency beyond WORKBENCH-07.

## Limits

The new shell is based on the source code, not a screenshot of the user's running application. TypeScript/TSX syntax parsing and Python syntax compilation were performed; dependency-aware type checking, Rust compilation and runtime appearance are not verified here. The installer performs the requested local compilation. Context matching still uses the existing reference catalog and does not provide complete attack-path reasoning. The vault, PDF/DOCX reporting, comprehensive documentation and encryption remain outstanding. No live mission data should contain secrets until storage protection is implemented.
