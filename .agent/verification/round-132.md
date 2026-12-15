# Verification Round 132 — source-level night workshop palette

Candidate SHA: `e3d87ec6fff63e9d6ce72eda3568b7a8a9c0f7ae`

VERDICT: PASS

## Scope and authority

- Evaluated exactly the supplied candidate. `git rev-parse HEAD` matched the
  supplied SHA before any verifier edit and the initial worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, live
  `./scripts/agent-status`, `.agent/CURRENT_SCOPE.md`,
  `.agent/verification/INDEX.md`, `catalog.json`, plan §§20.4–20.7, 23, 27,
  29, 34, and 35, decisions D-044, D-045, D-063–D-066, and immutable rounds
  130 and 131.
- Checklist covered the explicit D-065 palette exclusion, source-level
  replacement in D-066, workstation scene and Jobs/Upgrades compositions,
  PWA shell metadata, fixed portrait decks, accessible controls, large text,
  reduced motion, reload/offline/save behavior, and the parked D-044 gate.

## Environment and setup

- macOS Darwin arm64, Node `v26.8.1`, npm `11.19.0`, repository Playwright
  `1.61.1`, pinned Chromium from `.cache/ms-playwright`, and repository-local
  npm/browser caches.
- The verifier changed only this report and
  `tests/e2e/verifier-round-132-independent.spec.ts`.
- Native VoiceOver/TalkBack, physical battery/thermal measurements, and strict
  WebKit commercial evidence remain parked under D-044.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status` | PASS: exact candidate matched, initial tree clean, and status parsed. |
| `npm run validate:verification-catalog` | PASS: 131 immutable reports, 142 findings, 13 active requirements. |
| Source scan for retired `#b7f36b`, `#7fa94c`, and their RGB forms | PASS: no retired palette source remains in styles, public assets, or shell metadata. |
| `E2E_PORT=4741 ... tests/e2e/verifier-round-131-theme.spec.ts` | PASS: 2/2 focused palette and portrait tests after the required host-permission launch. |
| `E2E_PORT=4745 ... tests/e2e/verifier-round-132-independent.spec.ts` | PASS: 2/2 independent all-destination palette and PWA metadata tests. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-132-verifier ... ./scripts/verify --profile=development` | PASS: catalog, setup, format, lint, typecheck, 81 unit files/419 tests, all balances, build, production audit with 0 vulnerabilities, 330 root browser/PWA tests, and 2 Pages/offline tests. |
| `git diff --check`; `npx prettier --check tests/e2e/verifier-round-132-independent.spec.ts` | PASS. |

The first unprivileged focused browser launch was blocked by the local macOS
listen policy. The identical scoped command was rerun with the required host
permission and passed. No verification process remained afterward.

## Requirement matrix

| Requirement | Evidence | Result |
| --- | --- | --- |
| D-065 / plan §20.5 excludes neon green and purple and uses the night-workshop hierarchy | Source scan, Round-131 probe, and independent Round-132 computed-style traversal over all eight destinations | Met |
| D-066 replaces stale source literals rather than hiding them with a late override | Direct source scan of `src/ui/styles.css`, public assets, and shell metadata | Met |
| D-063/D-064 workstation focal scene and Jobs/Upgrades compositions remain usable | Existing Round-130 visual tests, canonical browser lane, and retained screenshots | Met |
| Eight destinations, fixed portrait decks, no document/nested vertical scroll, 320/393 and 200% text | Canonical 330 browser tests and retained adversarial surface/hit-testing suites | Met |
| Accessible names, 44px targets, keyboard/touch, reduced motion, save/reload/offline and malformed recovery | Canonical unit/browser/Pages lanes and retained M7D suites | Met |
| PWA shell theme metadata and icon identity | Independent metadata test and Pages/offline lane | Met |
| M7B native/WebKit/physical-performance commercial matrix | D-044 | Parked, outside development verdict |

## Rule-of-Three evidence

1. **Normal** — All eight destinations render the ink/slate/ivory/honey theme,
   with the workstation, Jobs artwork, Upgrades artwork, and primary controls
   visible.
2. **Boundary** — The independent computed-style scan rejects both retired
   color families, while 320×693 and 393×742 fixed-deck/200% text probes show
   no overflow or clipped action.
3. **Lifecycle** — Canonical reload/offline, malformed-save recovery, reduced
   motion, keyboard/touch, and Pages-scope lanes pass around the presentation
   change. PWA metadata matches the revised theme.

## Findings

No unresolved candidate defect found. The verifier-authored independent probe
is committed with this report. No production implementation was changed.

## Unverified areas and residual risks

- Native screen-reader speech quality, physical-device battery/thermal data,
  and strict WebKit commercial evidence remain unavailable and parked under
  D-044.
- CSS/emoji artwork remains intentionally local and stylized. Screenshots are
  representative visual evidence and do not replace the executable checks.
