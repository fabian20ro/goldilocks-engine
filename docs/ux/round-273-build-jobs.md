# Round 273 — Visual Simplification Pass: Build + Jobs

## Rezultat

Pasul a rămas limitat la Build și Jobs. Înainte de prima livrare, Jobs nu mai
prezintă patru KPI-uri goale; prezintă un singur cue: costul exact pe job,
momentul când apar ratele și Info. După prima livrare, dashboard-ul existent
revine cu Net, Delivery, Success și PR, fără schimbări de contabilitate.

Build pune valoarea bottleneck-ului în prim-plan, reduce etichetele duplicate
din rail și păstrează pipeline-ul, selecția de stage, drawer-ul și fluxul
animat în același contract. Queue 1 este acțiunea vizual primară; batch,
Pause și Clear rămân secundare.

## Capturi reale după schimbare

- `output/playwright/round-273-build-jobs/fresh-build-320-16.png`
- `output/playwright/round-273-build-jobs/fresh-jobs-320-16.png`
- `output/playwright/round-273-build-jobs/progressed-build-393-16.png`
- `output/playwright/round-273-build-jobs/progressed-jobs-393-16.png`
- `output/playwright/round-273-build-jobs/active-jobs-393-32.png`

Înainte: baseline-ul de la runda 272 (`output/playwright/round-272-ux-final`),
folosit de orchestrator pentru comparația vizuală.

## Audit scurt (RO)

- 320 px fresh: un singur mesaj economic, costul rămâne lizibil, CTA-ul
  `Queue starter` ocupă lățimea utilă; nu există overflow orizontal.
- 393 px progressed: HUD-ul are bani/vârstă nenule, Queue 1 este dominant,
  Queue 10 este batch secundar, iar KPI-urile live sunt diferențiate vizual.
- 393 px la 200%: cue-ul, costul, CTA-ul și Pause/Resume rămân în hit-target-uri
  de minimum 44 px; pager-ul folosește etichete scurte, în timp ce numele
  complete rămân în `aria-label`, `title` și descrierea accesibilă.
- Build: `Compute Capacity` este valoarea bottleneck-ului, nu un mic text de
  diagnostic; `Configure/Observe` rămâne clar și drawer-ul restabilește focusul.
- Info: explicația economică rămâne în disclosure; nu s-au modificat prețuri,
  quote-uri, riscuri, costuri sau reduceri de capacitate.

## Comenzi și probe

```text
npm run typecheck
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-273-build-jobs-visual.spec.ts --workers=1
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npx playwright test tests/e2e/round-231-economy.spec.ts tests/e2e/round-232-economy-layout.spec.ts tests/e2e/round-218-fixed-deck.spec.ts --workers=1
```

Testul nou verifică tap pe Queue 1, selecția stage-ului, focus restoration la
drawer și Info, overflow, hit-target-uri și text-scale 200%. Capturile au fost
generate cu Playwright pe loopback; fișierele din `output/playwright/` rămân
artefacte ignorate.
