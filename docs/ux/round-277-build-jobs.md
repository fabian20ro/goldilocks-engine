# Audit UX — Round 277 Build + Jobs

## Rezumat

Pass-ul de simplificare rămâne limitat la Build și Jobs. Rail-ul Build este o
singură suprafață orizontală; inspectorul Details nu mai blochează rail-ul sau
header-ul, iar controalele Place/Remove/Close păstrează ținte de minimum 44px.
În Jobs, la 200% titlul vizibil devine `Chat`, în timp ce numele complet
`Interactive Chat` rămâne în DOM și în contextul accesibil. Prețul exact și
acțiunea principală Queue rămân separate și lizibile.

## Rule of Three

- Normal: fresh/progressed Build și Jobs la 320px, 393×850 și desktop; rail-ul
  păstrează etapele și prețul selectat.
- Limită: root `font-size:32px`, `data-text-scale=large`, 375/393×850; rail-ul
  are `scrollHeight === clientHeight`, iar Close/Place/Remove sunt hit-testabile.
- Ciclu: Details se deschide și se închide prin tap real; Remove → drawer →
  Place → Snap și reload sunt verificate de testele păstrate.

## Dovezi

Atlas final: `output/playwright/round-277-build-jobs/` (ignorat din Git):

- `fresh-build-320.png`, `fresh-jobs-320.png`, `active-jobs-320.png`;
- `progressed-build-393x850.png`, `progressed-jobs-393x850.png`;
- `large-build-320.png`, `large-jobs-320.png`, `jobs-200-chat-320.png`;
- `rail-375x850.png`, `rail-393x850.png`;
- `desktop-build-1280.png`, `desktop-jobs-1280.png`.

Comenzile focalizate au trecut: lane-ul Round 275/276/277 **7/7**, iar
reproducerea exactă de 15 teste **15/15**. Nu s-au schimbat costurile, riscurile,
quote-urile, comenzile simulării sau semantica de navigație.
