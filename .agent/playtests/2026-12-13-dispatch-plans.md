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

The no-seed browser journey now follows the loop through the first paid module:
guided Interactive Chat, ordinary earnings to $4, Precision Cleaner purchase
and Build placement, GPU investment focus, a real Market rotation, a deliberate
Long Document failure after swapping in Full Precision Model, Quantized Model
recovery with Interactive Chat, and reload. The seeded browser lane also
follows both GPU and Workstation Expansion purchase/equipment paths. This keeps
capital choices explicit while proving that failure leaves a recoverable next
move.

## Dynamic selector measurement

The candidate replayed the exact `dispatchPlanById` selector used by Jobs for
four alternating three-task windows (Cash sprint, Market rotation, Cash sprint,
Market rotation) on the seven established seeds. The helper submitted the
returned existing commands, compared every queued quote with the forecast, and
settled the actual queue; `validateDispatchPlanEconomy` remains the static
repeat-route comparator.

| Seed set                                             | Dynamic result                                                                      | Static repeat comparator |
| ---------------------------------------------------- | ----------------------------------------------------------------------------------- | ------------------------ |
| `1`, `7`, `41`, `20260716`, `-17`, `-10000`, `10000` | final money `$9.571–$18.522`; reputation `0.02–0.42`; `2.712–2.975` simulated hours | `3.15` simulated hours   |

| Seed       | Dynamic money | Dynamic reputation | Dynamic hours | Static repeat reputation |
| ---------- | ------------: | -----------------: | ------------: | -----------------------: |
| `1`        |     `$18.522` |             `0.42` |       `2.888` |                   `0.36` |
| `7`        |     `$15.846` |             `0.30` |       `2.888` |                   `0.24` |
| `41`       |     `$16.997` |             `0.36` |       `2.888` |                   `0.24` |
| `20260716` |     `$14.790` |             `0.32` |       `2.712` |                   `0.24` |
| `-17`      |      `$9.571` |             `0.02` |       `2.975` |                   `0.00` |
| `-10000`   |     `$12.972` |             `0.14` |       `2.975` |                   `0.12` |
| `10000`    |     `$11.071` |             `0.08` |       `2.975` |                   `0.06` |

All seven dynamic runs ended cash-positive and matched or exceeded the static
repeat route's reputation. Every forecast window was positive, but stochastic
delivery failures make individual actual windows weaker or negative (the final
rotation window was `-0.195` on seeds `-17` and `10000`). That distinction stays
visible in the UI as expected net versus locked quote and settlement outcome;
the result is not presented as guaranteed profit.
