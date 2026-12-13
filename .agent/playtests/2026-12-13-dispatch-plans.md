# 2026-12-13 dispatch-plan playtest

## Status and provenance

Optional product observation under `plan.md` section 28 and D-009. It is not
verification evidence or a release gate.

- Candidate before this slice: `076633584b5eb221a63148363851d8f006832cc8`.
- Method: deterministic established-run sweep at seeds `1`, `7`, `41`,
  `20260716`, `-17`, `-10000`, and `10000`, plus pinned Chromium acceptance at
  320×693 and 393×742.
- Compared routes: twelve repeated Batch Classification tasks versus twelve
  alternating Interactive Chat and Batch Classification tasks on the starter
  rig.

## Observed route tradeoff

- The repeated batch route earns the strongest immediate cash when its delivery
  succeeds, but its quote declines and its lower delivery reliability creates
  visible failure exposure.
- The alternating route completes the same accepted task count in about 2.625
  simulated hours versus 3.15 hours for the repeated route. Across the seven
  seeds it remains cash-positive, retains at least as much value in one of the
  two markets, and earns more reputation whenever the added chat jobs succeed.
- The difference is now presented before queueing. The player chooses Cash
  sprint or Market rotation, then sees the exact task identities and locked
  quotes in the queue.

## Follow-up

The next observation should follow either plan through the first GPU or
Workstation Expansion purchase and check whether the capital choice changes the
preferred dispatch rhythm. Keep the two plans explicit and reversible until a
fresh human playtest shows one route dominates.
