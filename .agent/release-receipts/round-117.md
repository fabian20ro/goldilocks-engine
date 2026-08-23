# Release receipt — Round 117 M7D exact-SHA deployment

Receipt status: DEPLOYED

This receipt records the external release-owner actions performed after the
independent Round 117 PASS. It identifies the exact M7D candidate deployed to
`main` and GitHub Pages; it does not close the parked M7B commercial gate.

Candidate SHA: `d69cbead46adad106dcd462bc2c5ef6c363f50bc`
Verifier report: `.agent/verification/round-117.md`
Verifier commit: `f673bf3fab1435695c2e73c60b669eb3b8004c00`

Hosted Verify run: [32632922474](https://github.com/fabian20ro/goldilocks-engine/actions/runs/32632922474)
Hosted Verify branch: `release/round-117-candidate`
Hosted Verify head SHA: `d69cbead46adad106dcd462bc2c5ef6c363f50bc`
Hosted Verify conclusion: `success`

Pages deployment run: [32633272202](https://github.com/fabian20ro/goldilocks-engine/actions/runs/32633272202)
Pages deployment branch: `main`
Pages deployment head SHA: `d69cbead46adad106dcd462bc2c5ef6c363f50bc`
Pages deployment conclusion: `success`
Remote main SHA: `d69cbead46adad106dcd462bc2c5ef6c363f50bc`

Live URL: https://fabian20ro.github.io/goldilocks-engine/
Live HTTP status: `200`
Live build-info version: `37445040d5884093739d`
Live build-info scope: `/goldilocks-engine/`
Live build-info cache name: `goldilocks-shell:/goldilocks-engine/:37445040d5884093739d`
Live service-worker build ID: `37445040d5884093739d`
Live smoke: PASS — 320×693 portrait, no document overflow, Jobs navigation and
dominant action reachable, zero console errors and zero console warnings.

Observed: `2026-08-23` Europe/Bucharest; hosted Verify, Pages deployment,
remote `main`, live `build-info.json`, and generated service-worker identity
were independently reconciled after the deployment completed.

Commercial status: M7D exact-SHA deployment is recorded. M7B WebKit/native /
physical-performance evidence remains an explicit parked BLOCKED gate under
D-043/D-044 and requires the operator/device actions in `.agent/HANDOFF.md`.
