# Phase 0–7 Baseline Preservation Report

**Created:** 2026-12-27  
**Repository:** `THE LAST MONSOON`  
**Baseline commit:** `e48321ba2966944af8d1f7af8e4fa627116705f8`  
**Baseline tree:** `70fab10dcd605554bd8d78d1fcb7c28ace0b3ae3`

## Protected references

| Reference | Target | Purpose |
|---|---|---|
| `phase-0-7-baseline` | `e48321ba2966944af8d1f7af8e4fa627116705f8` | Permanent named baseline branch for all existing Phase 0–7 work. |
| `phase-0-7-checkpoint` | `e48321ba2966944af8d1f7af8e4fa627116705f8` | Annotated recovery tag for the same checkpoint. |
| `full-game-development` | Created from `phase-0-7-baseline` at the same commit | Independent branch for all further phases. It now contains Phase 8 work and will diverge by commits. |

At checkpoint creation, all 76 tracked files were present, Git status was clean, and the baseline and new development branch had the same tree hash. The tag resolves to the same commit. No existing files were deleted or overwritten during branch/tag creation.

## Portable recovery artifact

The baseline was exported to:

`/mnt/data/THE_LAST_MONSOON_PHASE0-7_CHECKPOINT.bundle`

The bundle was verified with `git bundle verify`. It contains the complete history and the Phase 0–7 checkpoint refs. It is intentionally kept as a separate, immutable baseline artifact; later Phase 8+ commits are exported to a different development bundle so the checkpoint is never overwritten.

## Baseline scope and runtime status

The baseline preserves the existing Phase 0–7 source, assets, configuration, tests, documentation, commits and the Phase 7 implementation exactly as they stood at `e48321b`. Phase 7's dependency, Vite/browser and production-build limitations are preserved in the baseline documentation; the checkpoint does not imply runtime acceptance.

## Development branch relationship

`full-game-development` starts from the exact baseline commit. New phase-specific commits are added only to this branch. The baseline branch and tag are not amended, rebased, deleted or force-updated. Final integration is deferred until each owner-specified phase is implemented and validated.
