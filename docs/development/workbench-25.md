# WORKBENCH-25 — Knowledge lifecycle and infrastructure curriculum

## Reception (offline)

Launch a fresh profile with `python3 scripts/acceptance_preview.py` or use `apply.py . --acceptance --no-push`. This uses a separate XDG profile.

1. In Library → Manage local course packs, open Install another pack and choose `docs/examples/knowledge/inventory-quality-example.json`. Inspect then confirm. The catalog should increase from 45 to 46 topics (fresh profile).
2. Select Disable for that pack and confirm. The source remains in the configuration directory as `<id>.disabled`, but its course and recommendations are not active. The catalog should return to 45.
3. Enable again; 46 topics should return. Restart with the same XDG profile and verify the state persisted.
4. Disable again and attempt to install the same JSON. Preview must refuse the ID. Re-enable rather than installing a duplicate.
5. In Examples, choose Infrastructure service review. Select each recorded endpoint and inspect the associated review. Expected new rule IDs: `mqtt-message-boundary`, `amqp-message-boundary`, `syslog-evidence-boundary`, `ipp-printer-boundary`, `rsync-transfer-boundary`, `sip-signaling-boundary`, `rpc-service-boundary`. `vnc-display-boundary` must not match the closed endpoint. General fingerprint and pipeline steps may also appear.
6. In the Library, search for VNC. The course remains available even when no VNC service is open.

## Failure handling

A changed file digest must cause confirmation to fail. Refresh the list and review again. If registry warnings identify invalid or conflicting files, fix the files in the local configuration directory with ARX closed. Noncanonical files cannot be toggled. The active pack limit is 32 files and 128 total rules; installed files (enabled plus disabled) are bounded at 64. Use one ARX process for pack management. No automatic network action is included.

## Build and receipt

The provided archive contains a cumulative source overlay. Native compilation and actual application receipt are still required. Static validation is not a substitute for these steps. No new dependency or migration.
