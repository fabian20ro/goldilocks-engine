# Audit vizual — Round 275 Build + Jobs

Audit românesc pentru repararea Visual Simplification Pass. Scope: doar
Build și Jobs; engine, economie, navigație și alte destination-uri rămân
neschimbate.

## Ce s-a reparat

- Build: Details pentru modul este un overlay contextual fix. Butoanele reale
  `Remove / bypass` și `Place ... in Build` nu mai sunt acoperite de railul
  pipeline; `Snap here` rămâne acțiunea de plasare.
- Build: cardul de misiune nu mai lărgește deck-ul la font fallback/200%.
  Railul are bugete măsurate: 225px la 320px, 219px la 393px, 215px/260px la
  200% text. Nu apare scroll vertical în gameplay.
- Jobs: starea restaurată folosește și istoricul personal structurat. Net,
  Delivery, Success și PR reapar după reload chiar dacă ledger-ul compact nu
  mai conține rândurile settlement respective.
- Round 233: testele păstrează ROI, sparkline și Info exact; nu reintroduc
  vechiul strip de KPI gol. Costul complet rămâne în Info.

## Atlas inspectat

Toate imaginile sunt generate de testul reproductibil
`tests/e2e/round-275-build-jobs-repair.spec.ts`:

| Imagine                                                           | Viewport / stare            | Observație                                                                    |
| ----------------------------------------------------------------- | --------------------------- | ----------------------------------------------------------------------------- |
| `output/playwright/round-275-build-jobs/fresh-build-320.png`      | 320×693, fresh Build        | obiectiv + Compute Capacity + rail Idle; CTA de configurare dominant          |
| `output/playwright/round-275-build-jobs/fresh-jobs-320.png`       | 320×693, fresh Jobs         | workload art + `$1.40` + Queue starter; un singur cue economy cu `$0.065/job` |
| `output/playwright/round-275-build-jobs/active-jobs-320.png`      | 320×693, după Queue starter | acțiunea rămâne vizibilă și nu schimbă ierarhia cu panouri repetitive         |
| `output/playwright/round-275-build-jobs/progressed-build-393.png` | 393×742, progressed Build   | scenă workstation + bottleneck + rail ordonat; fără overflow document         |
| `output/playwright/round-275-build-jobs/progressed-jobs-393.png`  | 393×742, progressed Jobs    | preț, outcome și Queue starter folosesc lățimea principală                    |
| `output/playwright/round-275-build-jobs/large-build-320.png`      | 320×693, root 32px          | rail/nav rămân bounded; controls nu cad sub nav                               |
| `output/playwright/round-275-build-jobs/large-jobs-320.png`       | 320×693, root 32px          | Queue, cost și Info rămân în deck; titlurile lungi elipsează                  |
| `output/playwright/round-275-build-jobs/desktop-build-1280.png`   | 1280×800                    | deck-ul folosește spațiul larg fără scroll document                           |
| `output/playwright/round-275-build-jobs/desktop-jobs-1280.png`    | 1280×800                    | workload card și CTA ocupă lățimea utilă                                      |

Baseline-ul anterior este păstrat în
`output/playwright/round-274-build-jobs/` pentru comparație; nu este rescris.

## Reguli UX verificate

- o singură acțiune primary pentru dispatch: Queue 1 / Queue starter;
- costul exact și explicația rămân în Info, nu în tile-uri duplicate;
- pipeline-ul este rail orizontal intenționat; deck-ul principal nu devine
  scroll vertical nested;
- butoanele de acțiune au minimum 44px și sunt testate prin pointer/touch;
- full accessible names rămân în DOM când eticheta vizuală este prescurtată;
- normal, boundary (200% text / 320px) și lifecycle (reload/offline/records)
  sunt acoperite de testele focalizate și suitele retained.

## Dovezi executabile

```sh
E2E_PORT=5912 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npx playwright test tests/e2e/round-275-build-jobs-repair.spec.ts \
  tests/e2e/round-241-performance-history.spec.ts \
  tests/e2e/verifier-round-205-machine-specialization.spec.ts \
  --workers=1 --reporter=line

E2E_PORT=5907 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npx playwright test tests/e2e/round-123-surface-sweep.spec.ts \
  tests/e2e/verifier-round-121-compact.spec.ts \
  tests/e2e/verifier-round-123-independent.spec.ts \
  tests/e2e/verifier-round-128-independent.spec.ts \
  tests/e2e/verifier-round-136-independent.spec.ts \
  tests/e2e/verifier-round-137-adversarial.spec.ts \
  tests/e2e/verifier-round-138-adversarial.spec.ts \
  tests/e2e/round-225-world-identity.spec.ts \
  --workers=1 --reporter=line
```

Rezultate locale: **31/31** pentru finding lane, **35/35** pentru portrait /
large-text matrix, **3/3** pentru testul candidate-owned cu atlasul.
