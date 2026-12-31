# Runda 274 — Visual Simplification Pass: Build + Jobs

## Rezultat

Pass-ul rămâne limitat la Build și Jobs. Build pune un singur obiectiv, valoarea
bottleneck-ului real și pipeline-ul în aceeași ierarhie. La primul ecran,
`Compute Capacity` este lizibil; rail-ul folosește spațiul liber fără scroll
principal și păstrează stage selection, module drawer și fluxul animat.

Jobs are o singură decizie de început: workload-ul ales, prețul și `Queue
starter` pe toată lățimea utilă. Înainte de primul settlement, KPI-urile goale
sunt înlocuite cu un cue economic scurt: costul exact `$0.065/job`, momentul în
care apar ratele și Info. După settlement, dashboard-ul live revine cu Net,
Delivery, Success și PR. Comenzile, costurile, quote-urile, riscurile și
unlock-urile nu se schimbă.

## Capturi reale

Capturate cu Playwright pe loopback, după randarea finală:

- `output/playwright/round-274-build-jobs/fresh-build-320-16.png`
- `output/playwright/round-274-build-jobs/fresh-jobs-320-16.png`
- `output/playwright/round-274-build-jobs/fresh-build-393-16.png`
- `output/playwright/round-274-build-jobs/fresh-jobs-393-16.png`
- `output/playwright/round-274-build-jobs/progressed-build-393-16.png`
- `output/playwright/round-274-build-jobs/progressed-jobs-393-16.png`
- `output/playwright/round-274-build-jobs/active-jobs-320-32.png`
- `output/playwright/round-274-build-jobs/active-jobs-393-32.png`
- `output/playwright/round-274-build-jobs/fresh-build-320-32.png`
- `output/playwright/round-274-build-jobs/progressed-build-393-32.png`
- `output/playwright/round-274-build-jobs/progressed-build-1280-16.png`
- `output/playwright/round-274-build-jobs/progressed-jobs-1280-16.png`

Baseline-ul anterior rămâne în `output/playwright/round-272-ux-final`.

## Audit scurt (RO)

- 320 px fresh Build: obiectivul și `Compute Capacity` sunt vizibile; statusul
  scurt `Idle` nu mai taie `Awaiting dispatch` în rail. Numele complet rămâne
  în DOM pentru accesibilitate.
- 320 px fresh Jobs: art mai mare, preț vizibil, cost exact în cue și CTA
  `Queue starter` full-width. Nu există overlap între card, economie sau nav.
- 393 px progressed Jobs: `Queue 1` este acțiunea primară, batch/lifecycle sunt
  secundare, iar KPI-urile nenule au ierarhie clară.
- 320/393 px la 200%: prețul este în track propriu, titlul poate elipsiza,
  costul rămâne vizibil, Build rămâne înaintea nav-ului, iar CTA-urile și Info
  păstrează minimum 44 px.
- 1280 px: pipeline-ul este plafonat înaintea nav-ului fix; stage controls nu
  se extind sub bottom rail. Jobs păstrează cardul selectat și Queue 1.
- Focus: drawer-ul Build și Info economic își restaurează focusul; tap-ul Queue
  persistă job-ul în save.

## Comenzi și probe

```text
npm run typecheck
npm run lint
npm run format:check
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- tests/e2e/round-274-build-jobs-visual.spec.ts --workers=1
git diff --check
```

Suite-ul nou are 5 teste: Build/drawer, Jobs fresh/cost/CTA, Jobs progressed la
320 și 393 cu text 200%, plus desktop Build/Jobs. Capturile și browser cache-ul
rămân ignorate; verificarea canonică completă este lăsată Verifier-ului.
