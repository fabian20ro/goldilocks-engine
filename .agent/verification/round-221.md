# Verification Round 221 — bounded large-text reward toast

Candidate SHA: `17fb03dc99878f16e9ec706852b5f6d586e012ba`

VERDICT: PASS

## Scope and authority

- Captured `git rev-parse HEAD` before changing verifier-owned files. It matched
  the supplied candidate exactly and the candidate worktree was clean.
- Read `AGENTS.md`, `.codex/agents/verifier.toml`, `./scripts/agent-status`,
  `.agent/CURRENT_SCOPE.md`, `.agent/verification/INDEX.md`,
  `.agent/verification/catalog.json`, the applicable `plan.md` sections for
  portrait density and restrained reward feedback, D-132 through D-137, the
  accepted Round 219 report, and the immutable Round 220 FAIL report.
- The checklist covers visible cash deltas, first/fifth/twelfth presentation
  milestones, durable unlock recognition, truthful failure feedback,
  reduced-motion behavior, reload non-replay, portrait geometry, and the
  retained global-disclosure hit-testing contract.

## Environment and setup

- Repository `/Users/fabian/git/goldlocks-engine` on macOS arm64.
- Node `v26.8.1`, npm `11.19.0`, Playwright `1.61.1`.
- Playwright used the repository-local `.cache/ms-playwright` browsers and
  deterministic loopback ports. Browser servers were cleaned up after each
  completed lane.

## Commands executed and results

| Command | Result |
| --- | --- |
| `git rev-parse HEAD`; `git status --short --branch`; `./scripts/agent-status --json` | Candidate matched exactly, initial worktree clean, status parsed successfully. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-221-final ./scripts/verify --profile=development` | Static checks and 1,002 unit tests passed. The sandbox stopped at the documented tsx IPC `listen EPERM` restriction during balance startup. |
| `VERIFY_EVIDENCE_DIR=.cache/verification/round-221-final-escalated ./scripts/verify --profile=development` | Format, lint, typecheck, 1,002 unit tests, all deterministic balance lanes, build, production audit, root browser, and Pages/offline checks passed. |
| Escalated `E2E_PORT=5513 ... tests/e2e/verifier-round-221-adversarial.spec.ts` | 3/3 independent probes passed at 320/393px with 200% text and at 393px normal text. |
| `npx prettier --check tests/e2e/verifier-round-221-adversarial.spec.ts`; `npx eslint tests/e2e/verifier-round-221-adversarial.spec.ts --max-warnings 0`; `git diff --check` | Passed. |

Canonical development evidence includes 526/526 Chromium tests and 2/2
Pages/offline tests. The canonical lane records the parked M7B commercial gate
under D-044. The production audit found zero vulnerabilities. The existing
large Vite chunk advisory remains non-blocking.

## Requirement matrix

| Applicable requirement | Evidence | Result |
| --- | --- | --- |
| Successful settlement visibly exposes signed cash change and accounting | Canonical reward tests, retained settlement lane, and independent Round 220 probes | Met. |
| First, fifth, and twelfth delivery recognition is presentation-only | Canonical root lane and independent Round 220 milestone probe | Met. |
| Durable feature unlocks are announced only at a real unlock boundary | Canonical root lane and independent Round 220 unlock probe | Met. |
| Failed settlement keeps cause and paid-cost feedback and omits rewards | Canonical root lane and retained failure lane | Met. |
| Reduced motion keeps information while removing the earnings animation | Canonical root lane and independent reduced-motion geometry probe | Met. |
| Reload does not replay a persisted reward | Canonical root lane and retained reload lane | Met. |
| 320/393 portrait fixed-deck and 200% text contract | 526-test root browser lane and independent 320/393 hit-testing probes | Met. |
| Large-text global disclosures remain clickable while the reward toast is visible | Independent probes checked Simulation click-through, bounded header, fixed toast, and `pointer-events: none` | Met. |
| Reproducible development setup, static checks, balances, build, and audit | Escalated canonical development gate | Met. |
| Parked M7B WebKit/native/performance/commercial gate | Development profile keeps this parked under D-044 | Unverified by design. |

## Rule-of-Three evidence

1. **Normal:** A successful settlement exposes the signed net cash change,
   milestone or unlock recognition, and normal-motion earnings animation.
2. **Boundary:** Failed settlement, zero cash, reduced motion, 320px layout,
   200% text, and global Simulation disclosure click-through passed.
3. **Lifecycle/cross-feature:** Reload and the retained root browser lane cover
   non-replay, offline/PWA resume, subsequent settlements, and global header
   interactions. The reward toast does not intercept unrelated controls.

## Findings

No unresolved candidate defects.

## Unverified areas

- WebKit, native VoiceOver/TalkBack, physical-device performance,
  battery/thermal measurements, hosted deployment, and the parked full-release
  M7B gate remain outside the development profile under D-044.

## Residual risks

- The existing large Vite chunk advisory remains non-blocking.
- The sandboxed local bind attempt required escalation. The escalated canonical
  lane completed and cleaned up its processes.
