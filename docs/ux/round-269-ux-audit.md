# Audit UX Foundation — runda 269

## Rezumat

Auditul a urmărit contractul de deck fix: acțiuni vizibile, fără overflow
orizontal, ținte de minimum 44px, Info pentru explicațiile lungi și un singur
strat de scroll de rezervă la text mărit. Implementarea a păstrat datele și
comenzile existente; a schimbat doar prezentarea și granițele de input.

## Baseline reproductibil

Comandă (server local pe `127.0.0.1:4173`, browser Playwright local; scriptul
este versionat în `scripts/audit-ux.mjs`):

```text
UX_AUDIT_BASE_URL=http://127.0.0.1:4173/ \
UX_AUDIT_OUTPUT=output/playwright/round-269-ux-baseline \
npm run audit:ux
```

Artefacte: `output/playwright/round-269-ux-baseline/` — 60 screenshot-uri,
șase viewport-uri (`320x693`, `393x742`, `430x932`, `768x1024`, `1366x768`,
`1920x1080`), normal și 200%, cinci destinații inițiale (Build, Jobs, Career,
Upgrades, Inspect). Baseline-ul nu a indicat overflow document sau ținte sub
44px în aceste cinci ecrane, dar a expus următoarele probleme vizuale și de
input:

1. **P0 — Quick Start lăsa input-ul să treacă prin veil.** `.quick-start-backdrop`
   avea `pointer-events: none`; un tap pe Career în timp ce ghidul era deschis
   schimba destinația de sub dialog. Cauză clară, reproductibilă și cu risc de
   onboarding inconsistent.
2. **P1 — Career afişa un rail orizontal de rute la 320px.** Primul card avea
   `x≈8.6, width≈250`, al doilea începea la `x≈265.9` și se termina la `≈516`.
   Playerul vedea o bucată din următoarea alegere și trebuia să facă swipe;
   conținutul important era distribuit în afara deck-ului.
3. **P1 — reguli 44px neuniforme în subflow-uri.** Verificarea focalizată a
   găsit tab-urile Rival Duels la 40px, selectorul de build la 32px și summary
   `Info` din Automation Profiles la 35px lățime. Regula exista local, nu ca
   primitiv comun.

## Schimbări aplicate

- contract CSS comun (`--ux-target-min`, focus ring, safe-area, overscroll) cu
  minimum 44px pe ambele axe pentru butoane, summary, select-uri și input-uri;
- Quick Start este dialog real când este redeschis din Help: stacking context
  deasupra nav-ului, backdrop-ul interceptează pointer-ul, focus inițial pe
  Dismiss, Escape închide și readuce focus-ul pe trigger. Veil-ul inițial
  rămâne compatibil cu onboarding-ul existent;
- Career la portrait îngust: cele patru rute sunt rânduri compacte, fiecare cu
  input de ore editabil; acțiunile Info deschid suprafața existentă, unde rămân
  beneficiul, tradeoff-ul și costurile exacte;
- text mărit: rail-ul de rute primește doar fallback scroll intern bounded;
  deck-ul și nav-ul rămân fixe;
- Automation Profiles: Forecast și Policy/Custom sunt comutatoare vizibile,
  durata 1h/4h/8h rămâne persistentă, iar spend/risk/reserve este revizuit
  înainte de Apply; la 200% durata are etichetă scurtă vizuală și nume ARIA
  complet;
- primitivele pure `src/ui/uxGuardrails.ts` + teste unitare pentru viewport,
  overflow și target-size.
- după primul gate, regula comună păstrează rail-ul de navigație la 64px CSS la
  200% text, suprafața de analiză Rival Duels ascunde heading-ul duplicat, iar
  What If/Replay rămân complet în deck; cardurile Near-term Goals au primit
  același buget vertical ca ținta de 44px.

## Verificare după implementare

Comandă (script versionat, cu serverul local deja pornit):

```text
UX_AUDIT_BASE_URL=http://127.0.0.1:4173/ \
UX_AUDIT_OUTPUT=output/playwright/round-269-ux-after-final11 \
npm run audit:ux
```

Artefacte: `output/playwright/round-269-ux-after-final11/` — 312 screenshot-uri
și `summary.json`:

- stări fresh și progressed determinist (12 job-uri, 4 seri Career);
- toate cele 8 destinații (Build, Jobs, Career, Upgrades, Inspect, R&D, Lab,
  World);
- toate cele șase viewport-uri, 100% și 200%, reduced motion;
- 96 screenshot-uri de subflow: Rival Duels deschis, Championship Strategy
  Planner (Preview și Compare), Three-night Career strategy și Automation
  Profiles, în ambele stări și la ambele scale. Nu confundăm Planner-ul de
  Championship cu overlay-ul separat de Three-night strategy;
- `scrollWidth - clientWidth <= 1` și zero target-uri vizibile sub 44px în toate
  cele 312 stări măsurate.

Screenshot-uri reprezentative:

- baseline Career clipping: `output/playwright/round-269-ux-baseline/320x693-normal-career.png`;
- final Career editor: `output/playwright/round-269-ux-after-final11/fresh-320x693-normal-career.png`;
- final Championship Planner: `output/playwright/round-269-ux-after-final11/fresh-320x693-normal-championship-planner.png`;
- final Automation Profiles: `output/playwright/round-269-ux-after-final11/fresh-393x742-normal-profiles.png`;
- final Rival Duels: `output/playwright/round-269-ux-after-final11/fresh-393x742-normal-rival-duels.png`.

## Acoperire și limite

- Testele Playwright rulează pe Chromium hermetic, loopback și cache repo-local;
  nu pretind acoperire nativă iOS/Android sau WebKit.
- Suite-ul `tests/e2e/ux-foundation.spec.ts` este inclus în `npm run test:e2e`,
  deci intră în `./scripts/verify`; configurația Pages rulează separat aceeași
  categorie de verificări Pages înainte de publicare.
- Starea progressed este seed determinist pentru audit, nu o sesiune umană
  lungă. Persistența și reload-ul rămân acoperite de suitele existente și de
  testele rundei curente.
- `summary.json` este măsurătoare geometrică; contrastul perceptual și calitatea
  ilustrațiilor necesită review uman suplimentar.

## Runda 270 — repararea V-269-001 și refresh vizual

- `useDialogFocusScope` este primitivul comun pentru Quick Start, Info,
  Profiles, Details și scena World: Tab și Shift+Tab rămân în suprafață,
  Escape închide, iar focusul revine la opener. `OverlayBoundary` expune
  aceeași graniță dialog pentru suprafețele fixed.
- La `320x693` cu text 200%, statusul Career (inclusiv blocking reason) stă
  integral în acțiuni, iar glyph-ul Info pentru Maint rămâne în buton. La
  `393x742` Profiles, Info este integral în panoul vizibil, înaintea rail-ului.
- `tests/e2e/ux-foundation.spec.ts` include Tab, Shift+Tab, Escape,
  reopen/restore pentru Info și Profiles, plus verificări de intersecție cu
  ancestori la cele două stări exacte. Configurația Pages rulează aceeași
  acoperire.
- Artefactele din
  [`round-269-ux-after-final11`](../../output/playwright/round-269-ux-after-final11/)
  au fost regenerate după reparație: 312 screenshot-uri, zero overflow și zero
  ținte vizibile sub 44px.

Artefacte afectate:

- [`Career 320px / 200%`](../../output/playwright/round-269-ux-after-final11/fresh-320x693-large-career.png)
- [`Profiles 393px`](../../output/playwright/round-269-ux-after-final11/fresh-393x742-normal-profiles.png)

## Runda 272 — contract modal complet și refresh audit

Runda 271 a găsit două suprafețe care declarau `aria-modal="true"` fără
izolare de focus: drawer-ul de module și Personal records. Runda 272 a făcut
inventarul tuturor celor nouă modale din `App.tsx` și a dus toate cazurile prin
același `useDialogFocusScope`:

| Suprafață             | Contract                                                |
| --------------------- | ------------------------------------------------------- |
| Workshop art viewer   | modal, Escape, Tab/Shift+Tab, opener restore            |
| Quick Start           | non-modal la primul boot; modal numai după Help         |
| Screen Info           | modal, close/Escape, opener restore                     |
| Build module drawer   | modal, nested Details, Escape, opener restore           |
| Personal records      | modal, Escape, opener restore                           |
| Jobs comparison       | modal, pager controls rămân în scope                    |
| Career specialization | modal, Apply/Close rămân în scope                       |
| Three-night strategy  | modal, forecast controls rămân în scope                 |
| Automation Profiles   | modal, Forecast/Policy/Custom/Info/Apply rămân în scope |

`simultaneousGoals` și guidance-ul Optimization Challenges folosesc în
continuare dialoguri inline fără `aria-modal`; nu pretind inert background și
nu intră în trap-ul modal. Un drawer poate conține un `DetailsSurface` inline:
Escape închide întâi Details, apoi drawer-ul la următoarea apăsare. Handoff-ul
Place din drawer dezactivează restaurarea către trigger, astfel încât placement
mode rămâne proprietarul focusului.

### Verificare audit R272

Comandă:

```text
UX_AUDIT_BASE_URL=http://127.0.0.1:4173/ \
UX_AUDIT_OUTPUT=output/playwright/round-272-ux-final \
npm run audit:ux
```

Artefacte: [`round-272-ux-final`](../../output/playwright/round-272-ux-final/)
— 312 screenshot-uri, fresh/progressed, toate cele opt destinații, șase
viewport-uri (`320x693`, `393x742`, `430x932`, `768x1024`, `1366x768`,
`1920x1080`), 100%/200%, reduced motion, Rival Duels, Championship Planner,
Three-night Strategy și Automation Profiles. `summary.json` raportează zero
overflow orizontal și zero ținte vizibile sub 44px.

Acoperirea comportamentală suplimentară:

- `ux-modal-contract.spec.ts`: 5/5 — Details nested → drawer, placement
  handoff, guidance inițial non-modal și Help explicit modal;
- `verifier-round-271-ux.spec.ts`: 8/8 — drawer și Personal records la 320/393;
- `verifier-round-270-ux.spec.ts`: 3/3 — Info/Profiles/Quick Start modal;
- `verifier-round-269-ux.spec.ts`: 6/6 — focus, 200%, Quick Start și Info;
- `npm run test:e2e:pages`: includește același contract sub prefixul Pages.

Limitarea rămâne aceeași: Chromium hermetic; WebKit și VoiceOver/TalkBack sunt
gate-ul comercial parcat, nu sunt substituite de acest audit.
