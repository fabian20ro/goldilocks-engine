# Audit UX Round 276 — Build + Jobs

## Rezultat

Reparare vizuală și de hit-testing pentru portrait compact:

- Rail-ul Build nu mai impune înălțime verticală din min-content; stage-urile goale
  păstrează un control de 44px, iar rail-ul rămâne orizontal.
- Details pentru un modul echipat este un overlay contextual fix. Footer-ul cu
  `Place` și `Remove / bypass` rămâne vizibil și hit-testabil la text normal,
  root `32px` și `data-text-scale="large"`.
- Jobs afișează `Compare` ca text vizual scurt, cu numele complet în ARIA;
  prețul și identitatea workload-ului rămân lizibile la 200%.
- Atlasul folosește seed per sesiune, viewport verificat și state progresat
  autentic; captura `progressed-*-393` este realmente 393px.

## Audit vizual românesc

Fresh 320: Build conduce ochiul din obiectiv către bottleneck și apoi către
pipeline; Jobs arată workload-ul, prețul exact, Queue starter și cue-ul de cost.
Active 320: starea `Accepted starter`, costul și Compare rămân în aceeași
ierarhie, fără KPI-uri goale repetitive. Progressed 393: obiectivul și rig-ul
ocupă spațiul util, iar rail-ul arată modulele cu starea lor. Large 320: prețul
este pe track propriu, titlul se rupe pe două linii, iar `Compare` nu mai este
un paragraf lung. Desktop: Build și Jobs păstrează aceeași ierarhie, într-un
deck larg, fără schimbări de comandă sau economie.

Paleta rămâne navy + amber + cyan discretă; nu au fost introduse emoji, neon,
scroll vertical de gameplay sau containere noi pentru date deja existente.

## Capturi finale

Generate de `tests/e2e/round-275-build-jobs-repair.spec.ts` pe production
preview proaspăt; dimensiunile sunt verificate prin `window.innerWidth` / height:

- `output/playwright/round-275-build-jobs/fresh-build-320.png` — 320×693
- `output/playwright/round-275-build-jobs/fresh-jobs-320.png` — 320×693
- `output/playwright/round-275-build-jobs/active-jobs-320.png` — 320×693
- `output/playwright/round-275-build-jobs/progressed-build-393.png` — 393×742
- `output/playwright/round-275-build-jobs/progressed-jobs-393.png` — 393×742
- `output/playwright/round-275-build-jobs/large-build-320.png` — 320×693,
  root `32px`
- `output/playwright/round-275-build-jobs/large-jobs-320.png` — 320×693,
  root `32px`
- `output/playwright/round-275-build-jobs/desktop-build-1280.png` — 1280×800
- `output/playwright/round-275-build-jobs/desktop-jobs-1280.png` — 1280×800

## Probe matrix

Focused candidate checks:

```sh
npx prettier --check src/ui/App.tsx src/ui/styles.css \
  tests/e2e/round-275-build-jobs-repair.spec.ts \
  tests/e2e/round-276-build-jobs-repair.spec.ts
npm run typecheck
npm run lint
E2E_PORT=5951 PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright \
  npx playwright test \
  tests/e2e/verifier-round-275-adversarial.spec.ts \
  tests/e2e/round-234-simultaneous-goals.spec.ts \
  tests/e2e/round-274-build-jobs-visual.spec.ts \
  tests/e2e/verifier-round-042.spec.ts \
  tests/e2e/verifier-round-205-machine-specialization.spec.ts \
  tests/e2e/round-123-surface-sweep.spec.ts \
  tests/e2e/verifier-round-121-compact.spec.ts \
  tests/e2e/verifier-round-123-independent.spec.ts \
  tests/e2e/verifier-round-128-independent.spec.ts \
  tests/e2e/verifier-round-136-independent.spec.ts \
  tests/e2e/verifier-round-137-adversarial.spec.ts \
  tests/e2e/verifier-round-138-adversarial.spec.ts \
  tests/e2e/round-225-world-identity.spec.ts \
  tests/e2e/round-275-build-jobs-repair.spec.ts \
  tests/e2e/round-276-build-jobs-repair.spec.ts \
  --workers=1 --reporter=line
```

Rezultat probe matrix: **55/55 passed**, după `rm -rf dist && npm run build`
și preview nou. Include normal, root 32px, data-large-only, combinat,
reduced-motion, reload, persisted records, stage expansion, 320/393, pointer,
focus și verificarea independentă V-274-001/V-274-002/V-274-004.

Canonical development gate: rulat o singură dată pe candidatul final. Catalog,
setup, format, lint, typecheck, unit, balance, build și production audit au
trecut. Root browser PWA a executat 779 teste: 770 passed, 9 failed în flow-uri
portrait/art/detail din afara seam-ului Round 276. Rezultatul complet și
reproducerile sunt în `.cache/verification/round-276-local/`; nu se reetichetază
ca PASS și nu s-a rerulat gate-ul după rezultat.

## Limitări

WebKit, screen reader nativ, device fizic și gate-ul comercial M7B rămân în
afara profilului local; nu sunt relabelate ca acceptate.
