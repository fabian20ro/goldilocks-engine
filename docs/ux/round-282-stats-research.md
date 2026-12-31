# Round 282 — simplificare vizuală Stats și Research

## Rezultat

Inspect/Stats are acum un prim cadru vizual pentru decizia reală: două bare
compară predicted cu observed, delta este explicită, baseline-ul are stare
separată (`No baseline yet` până la Capture), iar sub grafic apar constraint,
evidence gap și ultima cauză observată. Tabelul exact, ledger-ul, Details și
Capture rămân pe traseele existente.

Research/R&D are un snapshot de frontieră pe prima pagină: OPEN/LOCKED,
întrebarea curentă, echipa asignată, goal, compute, progress/remaining time
când există un experiment activ și blockerul următor. Cardurile de proiect
arată separat State, Time, Cash și Uncertainty, iar înainte de Start arată
durata, costul și reutilizarea unui eșec.

## Înainte / după

Capturi reale, fixture `progressed`, audit pinned Chromium, 393×742 și desktop:

- Stats înainte: `output/playwright/round-282-stats-research-before/progressed-393x742-normal-inspect.png`
- Stats după: `output/playwright/round-282-stats-research-after/progressed-393x742-normal-inspect.png`
- Research înainte: `output/playwright/round-282-stats-research-before/progressed-393x742-normal-research.png`
- Research după: `output/playwright/round-282-stats-research-after/progressed-393x742-normal-research.png`
- Desktop Stats după: `output/playwright/round-282-stats-research-after/progressed-1366x768-normal-inspect.png`
- Desktop Research după: `output/playwright/round-282-stats-research-after/progressed-1366x768-normal-research.png`
- Research locked după: `output/playwright/round-282-stats-research-after/locked-research-320.png`
- Research active după: `output/playwright/round-282-stats-research-after/active-research-320.png`

## Reguli UX verificate

| Regulă                         | Dovadă                                                              |
| ------------------------------ | ------------------------------------------------------------------- |
| Un obiectiv și o stare clară   | Signal board, frontier snapshot și summary live                     |
| Predicție separată de rezultat | barele `Predicted` / `Observed`, unitatea rămâne valoarea exactă    |
| No-data explicit               | `No baseline yet`, `NO DATA`, track dashed                          |
| Cost/risc înainte de acțiune   | Research snapshot și `research-action-risk`                         |
| Info accesibil                 | modal cu Escape/Close și focus return la trigger                    |
| Fără scroll de gameplay        | geometrie 320×693 și 393×742, overflow orizontal 0                  |
| Text mare / motion redus       | lane existent Research + Round 282 200% și `prefers-reduced-motion` |
| 44px targets                   | audit UX și command-deck regression                                 |

## Comenzi și rezultate

- `npm run typecheck` — trecut
- `npm run lint` — trecut
- `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/research.spec.ts --workers=1` — 3/3
- `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-282-stats-research.spec.ts --workers=1` — 2/2
- `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/command-deck.spec.ts --workers=1` — 11/11
- `UX_AUDIT_OUTPUT=output/playwright/round-282-stats-research-after npm run audit:ux` — 312 capturi, toate cele 8 destinații validate prin accesibilitate, content și `aria-current`
- `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages -- --workers=1 --reporter=line` — 11/11

Canonical `./scripts/verify` rămâne pentru Verifier-ul independent; nu a fost
rulat în această rundă de implementare.
