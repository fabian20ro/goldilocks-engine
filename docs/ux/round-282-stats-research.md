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

## Follow-up de simplificare

Primul pass a pus prea multe carduri deasupra informației existente. Acum
Inspect păstrează board-ul de calitate ca singura sursă pentru predicted / observed;
strip-ul compact de deasupra poartă valorile reale de bottleneck, baseline
throughput, latest cause și evidence gap. Rezumatul editorial este pe pagina
Baseline, iar gauges tehnice sunt în disclosure. Calitatea folosește scala
comună `0–100 pts` și delta semnată `Observed − predicted`.

Research locked are un singur card `Unlock progress`. Research open pune
`Context Reconstruction` ca nume complet de proiect, arată echipa ca sloturi
vizuale, un singur blocker și o singură acțiune următoare. Un studiu activ arată
`Committed`/spent și `Running`; `Before start` rămâne doar pentru proiecte
nepornite. Explicația lungă a frontier-ului este în Info. Pager labels vizibile
sunt scurte (`Console`, `Goal`, `Questions`, `Team`, `Result`), fără schimbarea
numelor accesibile.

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
- Inspect baseline după: `output/playwright/round-282-stats-research-after/inspect-baseline-393.png`
- Inspect 200% după: `output/playwright/round-282-stats-research-after/inspect-large-320.png`
- Research active 200% după: `output/playwright/round-282-stats-research-after/active-research-large-320.png`

## Reguli UX verificate

| Regulă                         | Dovadă                                                               |
| ------------------------------ | -------------------------------------------------------------------- |
| Un obiectiv și o stare clară   | Signal board, frontier snapshot și summary live                      |
| Predicție separată de rezultat | barele `Predicted` / `Observed`, unitatea rămâne valoarea exactă     |
| No-data explicit               | `No baseline yet`, `NO DATA`, track dashed                           |
| Cost/risc înainte de acțiune   | Research `Start cost` și `research-action-risk`; activ = `Committed` |
| Info accesibil                 | modal cu Escape/Close și focus return la trigger                     |
| Fără scroll de gameplay        | geometrie 320×693 și 393×742, overflow orizontal 0                   |
| Text mare / motion redus       | lane existent Research + Round 282 200% și `prefers-reduced-motion`  |
| 44px targets                   | audit UX și command-deck regression                                  |

## Comenzi și rezultate

- `npm run typecheck` — trecut
- `npm run lint` — trecut
- `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/research.spec.ts --workers=1` — 3/3
- `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-282-stats-research.spec.ts --workers=1` — 2/2
- `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/command-deck.spec.ts --workers=1` — 11/11
- `UX_AUDIT_OUTPUT=output/playwright/round-282-stats-research-after npm run audit:ux` — 312 capturi, toate cele 8 destinații validate prin accesibilitate, content și `aria-current`
- `PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages -- --workers=1 --reporter=line` — 11/11
- Follow-up focused lane după simplificare — 2/2
- Follow-up command-deck regression după mutarea rail/disclosure — 11/11,
  inclusiv 200% text

Canonical `./scripts/verify` rămâne pentru Verifier-ul independent; nu a fost
rulat în această rundă de implementare.

## Round 283 — repair fixed-deck regressions

Verifier Round 282 a identificat două regresii de geometrie: disclosure-ul
`Open instrument gauges` era după tabel și ajungea sub rail, iar rail-ul
Inspect persistent împingea rândurile Build Lab. Am mutat disclosure-ul înainte
de comparația exactă și am făcut rail-ul compact în header doar pentru primele
patru pagini ușoare; paginile dense (Build Lab/challenge) păstrează bugetul
original și nu pierd informația de pe pagina lor. La 200% rail-ul primește un
track de 44px; la normal are 28px și valori/heading-uri truncabile, fără să fie
control interactiv.

Când goal-ul Research lipsește, `Save a player-authored goal first.` apare o
singură dată în Next; cardul nu mai repetă aceeași propoziție în Blocker.

Dovezi proaspete:

- 15/15: command-deck + Round 123 surface sweep + hit-testing Round 126/128 +
  Build Lab personal record;
- 2/2 Round 282 Stats/Research, inclusiv rail vizibil pe Metrics și ascuns pe
  pagina densă, disclosure vizibilă, locked/active/no-goal;
- 3/3 Research existent;
- 11/11 Pages/offline/fallback;
- screenshots: `inspect-metrics-393.png`, `inspect-large-320.png`,
  `research-no-goal-320.png` în `output/playwright/round-282-stats-research-after/`.

`./scripts/verify --profile=development` a rulat înainte de ultima ajustare
conditională a rail-ului: setup/format/lint/typecheck/unit 1,187/1,187,
balance/build/audit au trecut; root browser 800/803 (două eșecuri temporare din
mutarea rail-ului și un Hype/Fear order-sensitive). Cele două eșecuri temporare
au fost revalidate 15/15 după ajustare; Hype/Fear trece izolat. Nu am reluat
gate-ul canonical a doua oară în aceeași rundă.
