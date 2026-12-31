# Round 280 — repararea ultimelor seam-uri portrait Career + Upgrades

## Rezultat

CAST nu mai intră peste tab-urile de secțiune la 320/393px normal. La 200%
`2 / 10` rămâne lizibil lângă CAST, iar glyph-ul SVG al fiecărei rute este
conținut în tile-ul său. În Next Buy, iconul are spațiu real față de etichete și
rândul Compare/Buy rămâne în card, cu ținte de minimum 44px.

## Înainte / după

Capturi înainte, din Round 279:

- `output/playwright/round-279-career-upgrades/career-320-normal.png`
- `output/playwright/round-279-career-upgrades/career-393-normal.png`
- `output/playwright/round-279-career-upgrades/career-393-large.png`
- `output/playwright/round-279-career-upgrades/upgrades-393-normal.png`

Capturi după, generate pe candidatul Round 280:

- `output/playwright/round-280-career-upgrades/career-320-normal.png`
- `output/playwright/round-280-career-upgrades/career-320-large.png`
- `output/playwright/round-280-career-upgrades/career-393-normal.png`
- `output/playwright/round-280-career-upgrades/career-393-large.png`
- `output/playwright/round-280-career-upgrades/upgrades-393-normal.png`
- `output/playwright/round-280-career-upgrades/career-progressed-393.png`
- `output/playwright/round-280-career-upgrades/upgrades-progressed-393.png`

## Modificări UX

- Header-ul Career normal are acum 44px înălțime pentru a rezerva complet ținta
  CAST înaintea rail-ului de tab-uri; statusul de seară rămâne deasupra barei
  fixe.
- Header-ul Career la text mare folosește un track de 52px și un text de 14px
  pentru contor, fără ellipsis pe `2 / 10`.
- Tile-ul de glyph la 200% este 22px, glyph-ul și SVG-ul 16px, cu containment
  explicit; nu se schimbă tokenul de artă sau numele rutei.
- Cardul Next Buy normal folosește 6px gap/padding și 210px înălțime, cu un
  rând elastic înaintea acțiunilor. Iconul este separat de tag-uri cu 4px,
  iar Compare/Buy au minimum 2px clearance față de card.

## Dovezi reproducibile

```sh
npx prettier --check src/ui/styles.css tests/e2e/round-280-career-upgrades-visual.spec.ts
npm run typecheck
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e -- \
  tests/e2e/round-280-career-upgrades-visual.spec.ts --workers=1 --reporter=line
PLAYWRIGHT_BROWSERS_PATH=.cache/ms-playwright npm run test:e2e:pages
git diff --check
```

Rezultate pe candidatul final: focused Round 280 **3/3 passed**, retained Round
279 visual regression **2/2 passed**, Pages/fallback lane **11/11 passed**,
typecheck și Prettier check passed. Lane-ul focused
acoperă 320/393 normal + 200%, `prefers-reduced-motion: reduce`, CAST/tab
non-intersection, containment-ul glyph + SVG, contorul complet, statusul de
Career deasupra rail-ului, clearance-ul Next Buy și capturi fresh/progressed.

Canonical `./scripts/verify` nu a fost rulat în această rundă îngustă; Verifier-ul
independent deține gate-ul canonic.

## Limite

WebKit, VoiceOver/TalkBack, dispozitive fizice și gate-ul comercial M7B rămân
în afara acestei reparații, conform D-044. Nu s-au schimbat economie, costuri,
riscuri, comenzi, Worker, schema, navigație sau conținut.
