# Round 279 — Career + Upgrades visual report

## Pe scurt

Career și Upgrades citesc acum ca două instrumente de decizie, nu ca liste de
copy. Identitatea vizuală rămâne navy + amber, cu glyph-uri originale; nu s-au
schimbat economia, costurile, riscurile sau comenzile.

## Înainte / după

Capturi de referință înainte:

- `output/playwright/round-272-ux-final/fresh-393x742-normal-career.png`
- `output/playwright/round-272-ux-final/fresh-393x742-normal-upgrades.png`
- `output/playwright/round-272-ux-final/progressed-393x742-normal-upgrades.png`

Atlasul după această rundă:

- `output/playwright/round-279-career-upgrades/career-320-normal.png`
- `output/playwright/round-279-career-upgrades/career-320-large.png`
- `output/playwright/round-279-career-upgrades/career-393-normal.png`
- `output/playwright/round-279-career-upgrades/career-393-large.png`
- `output/playwright/round-279-career-upgrades/career-progressed-393.png`
- `output/playwright/round-279-career-upgrades/upgrades-320-normal.png`
- `output/playwright/round-279-career-upgrades/upgrades-320-large.png`
- `output/playwright/round-279-career-upgrades/upgrades-393-normal.png`
- `output/playwright/round-279-career-upgrades/upgrades-393-large.png`
- `output/playwright/round-279-career-upgrades/upgrades-progressed-393.png`

## Ce s-a simplificat

- Career: cele patru trasee au glyph și accent distinct; bugetul serii arată
  `scheduled / 4.00h`, meter-ul și timpul deschis; Run rămâne acțiunea unică
  dominantă. Numele rutei stă lângă glyph fără să intre sub cercurile de ore,
  iar la 320px/200% glyph-ul și numele sunt într-o tile fixă, stivuite și
  containment-safe. La 393px numele lizibile (`Freelance`, `Cup`, `Deskflow`,
  `Maintain`) folosesc spațiul disponibil; statusul mobil rezumă
  `scheduled · open`; descrierea lungă rămâne în Details.
- Upgrades: cardul recomandat pune înainte `Price`, `Cash`, `Need/Funded`,
  `Delta` și ROI/payback. La 320/393px, inclusiv 200% text, strip-ul rămâne
  într-un singur card; item-ul, costul real, deficitul (eticheta `Need` nu se
  dublează) și acțiunea rămân vizibile. Numerele de decizie sunt mărite în
  spațiul liber, iar Desktop mută Details și Buy pe aceeași linie. În Rig
  Store, delta/breakpoint-urile duplicate ies din cardul compact și rămân în
  Details; acțiunile nu mai intră sub bottom rail. Cardurile de module/rig
  păstrează în card doar cele două rânduri utile (impact + ROI), iar caption-ul,
  hint-ul și motivul repetat rămân în Details/ARIA.
- Disclosure-urile Career închise păstrează doar summary-ul în hit-test; la
  deschidere conținutul complet revine fără scroll de gameplay.
- Pager-ele afișează etichete scurte (`Tonight`, `Progress`, `Goal`, `Rigs`,
  `Modules`), fără să altereze numele ARIA sau descrierile Info.

## Verificare UX

- 320px și 393px portrait, normal + root `font-size: 200%` / `data-large`.
- Focus keyboard pe alocarea Career; click pointer pe input; Run și Buy au
  minimum 44px.
- Fără overflow orizontal; cardul Upgrade nu lasă acțiunea sub bottom nav.
- Toate destinațiile și toate tab-urile pager-ului trec clearance-ul acțiunii
  peste bottom nav la 320/393px.
- Regresia istorică relevantă (109 teste) trece după repararea track-ului
  compact și a titlurilor la root 200%.
- La 320px, Rig Store păstrează o singură linie compactă pentru pragul de
  memorie (inclusiv la 200%); la 393px preview-ul duplicat rămâne în Compare.
- Capturi fresh și progressed; `prefers-reduced-motion: reduce` în lane-ul
  E2E.

Comandă focused:

```sh
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/round-279-career-upgrades-visual.spec.ts
```

Rezultat la ultima rulare: 2 teste, 2 passed. Matricea istorică + Round 279 a
rulat 109 teste, 109 passed; lane-ul Round 238 pentru praguri a rulat 3 teste,
3 passed. Lane-ul Pages configurat (fallback fonts + PWA/offline + UX
foundation) a rulat 11 teste, 11 passed. Lane-ul compact pentru toate
destinațiile a rulat 2 teste, 2 passed. Gate-ul canonic rămâne raportat
separat în handoff după rerularea lui pe candidatul final.
