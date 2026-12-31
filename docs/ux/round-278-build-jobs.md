# Audit UX — Round 278 Build + Jobs seam repair

## Rezumat

Repararea rămâne strict în Build și Jobs. Rail-ul compact nu mai depășește
panoul la 320px sau 393px; la 393px cardul normal revine la layout-ul flex,
în timp ce reflow-ul grid rămâne pentru 320px și 200% text. Inspectorul Details
stă deasupra tab-urilor ghidului Quick Start doar cât timp este deschis, fără să
transforme ghidul inițial în modal.

În Jobs, la 200% starea goală arată `Rates start` și `Clear (0)` fără ellipsis;
costul exact `$0.065/job`, numele complet și eticheta accesibilă a butonului
rămân neschimbate.

## Rule of Three

- Normal: 320px/393px, fresh/progressed, card flex la 393px și rail cu două
  ținte de 44px pe etapă.
- Limită: 200% text, root style/data-large, 375/393×850; fără overflow vertical
  sau trap nested, cu prețul și Clear accesibile.
- Ciclu: ghidul rămâne vizibil, selectarea modulelor deschide Details, Remove
  este hit-testabil deasupra ghidului, iar reload păstrează starea progresată.

## Dovezi

Atlas: `output/playwright/round-277-build-jobs/` (ignorat din Git):

- `fresh-build-320.png`, `fresh-jobs-320.png`, `active-jobs-320.png`;
- `fresh-large-build-320.png`, `fresh-large-jobs-320.png`;
- `progressed-build-393x850.png`, `progressed-jobs-393x850.png`;
- `large-build-320.png`, `large-jobs-320.png`, `jobs-200-chat-320.png`;
- `rail-375x850.png`, `rail-393x850.png`, `desktop-build-1280.png`,
  `desktop-jobs-1280.png`.

Comenzile focalizate au trecut: exact findings V-277-001..004 plus retained
lanes **25/25**, iar atlasul Round 277 **3/3**. `progressed-build-393x850.png`
este generat dintr-un Queue 1 real urmat de 10s de simulare și verifică
`jobs.completed > 0`; seed-ul nu mai re-aplică starea inițială la reload.
