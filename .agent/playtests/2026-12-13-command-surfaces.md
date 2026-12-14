# Compact command-surface playtest — 2026-12-13

Candidate worktree: compact destination redesign from the Round-120 accepted
base. This record is implementation evidence, not an independent verifier
verdict.

## Browser checks

- `E2E_PORT=4357 npm run test:e2e -- tests/e2e/compact-surfaces.spec.ts --workers=1`
  — 12 passed. Covered Build/Jobs fit, all eight destinations, Jobs overlay
  pages, fixed Build drawer open/close/reopen, onboarding pages, and 320×693 /
  393×742 geometry, plus the 200%-text Jobs policy fallback.
- `E2E_PORT=4355 npm run test:e2e -- tests/e2e/verifier-round-004.spec.ts tests/e2e/phase-3-density.spec.ts tests/e2e/compact-surfaces.spec.ts --workers=1`
  — 19 passed. Covered horizontal module touch, fixed drawer geometry,
  200%-text placement/cancel, reduced motion, and the compact surface matrix.
- `E2E_PORT=4343 npm run test:e2e -- tests/e2e/game.spec.ts tests/e2e/first-session.spec.ts tests/e2e/command-deck.spec.ts tests/e2e/career.spec.ts tests/e2e/career-hierarchy.spec.ts tests/e2e/dispatch-plans.spec.ts --workers=1`
  — 55 passed before the later explicit drawer/phase migrations; the two
  initially failing game interactions were then rerun individually and passed.
- `E2E_PORT=4344 npm run test:e2e -- tests/e2e/game.spec.ts --grep "failure propagation|player-authored presets" --workers=1`
  — 2 passed after opening the Jobs comparison page and Inspect presets page.
- `E2E_PORT=4342 npm run test:e2e -- tests/e2e/first-session.spec.ts --grep "rail survives reload" --workers=1`
  — 1 passed after explicit Upgrades pager/detail close and preserved Build
  placement handoff.
- `E2E_PORT=4353 npm run test:e2e -- tests/e2e/verifier-round-035.spec.ts tests/e2e/verifier-round-030.spec.ts tests/e2e/verifier-round-031.spec.ts tests/e2e/verifier-round-032.spec.ts tests/e2e/verifier-round-033.spec.ts --workers=1`
  — 10 passed. Covered late-game endings, malformed/recovery state, replay,
  200% text, offline reload, and 320/393 portrait routes.
- `E2E_PORT=4354 npm run test:e2e -- tests/e2e/verifier-round-052.spec.ts tests/e2e/verifier-round-054.spec.ts tests/e2e/verifier-round-055.spec.ts tests/e2e/verifier-round-056.spec.ts tests/e2e/verifier-round-057.spec.ts tests/e2e/evaluation-replay.spec.ts --workers=1`
  — 9 passed. Covered Career persistence, concurrent/rejected Worker paths,
  replay, and evaluation recovery.

## Direct geometry observations

- Build drawer is fixed above the primary nav at both required widths; the
  normal-text module lanes are horizontal and the library panel has no vertical
  overflow. Its close action is reachable by role and touch.
- Jobs comparison overlay pages fit the normal-text viewport, expose a labeled
  close action, and keep page actions above navigation. At 200% text the
  policy page uses its bounded contextual vertical fallback so both range
  controls remain reachable.
- The eight primary destinations retain `overflow-y: hidden` and zero page
  delta in the committed compact-surface matrix. Large-text checks retain
  reachable actions or the documented contextual fallback.

## Remaining gate

The single canonical `./scripts/verify --profile=development` run is still
pending for the final candidate after documentation and final executable edits.
