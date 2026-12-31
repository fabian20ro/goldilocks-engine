# Round 281 — Career fixed-deck repair

## Scope

Repararea ultimului seam din Career + Rival Duels, după `V-280-001`:

- 10 pagini Career la 320×693 și 393×742, normal + text 32px;
- CAST separat de rail-ul de tab-uri, fiecare target rămâne 44px;
- Ivo editor/What If, rezultatul large-text și Mara replay/What If rămân în
  deck, fără scroll de gameplay sau acțiuni ascunse sub nav.

## Ce era greșit

Headerul CAST de 44px era corect vizual, dar pagina Rival Duels păstra vechiul
buget fix: la 320px, `app-scroll-region` avea +18px (`scrollHeight -
clientHeight`) pe pagina 10. În stările progresate, editorul Ivo și analiza What
If împingeau Run/Revenge în afara clipper-ului; rezultatul large-text avea un
scrollHeight cu 4px peste panou. În Mara, titlul înfășurat și detaliul de replay
duplicat consumau rândurile fixe ale telefonului scurt.

## Rezultat vizual

- pagina Rival folosește un buget de `100dvh - 307px`, înainte de rail;
- Ivo păstrează sloturile și Run/Revenge la 44px, cu spațiul decorativ redus;
- screenshot-ul final normal arată rail-ul CAST → tabs → panel → nav fără
  suprapunere;
- screenshot-urile Ivo și Mara arată acțiunile finale complet vizibile, iar
  explicațiile rămân în Info/analysis.

Capturi inspectate:

- `output/playwright/round-280-career-upgrades/career-393-normal.png`
- `output/playwright/round-280-career-upgrades/career-320-large.png`
- `output/playwright/round-257-budget-duels/what-if-393.png`
- `output/playwright/round-257-budget-duels/result-320-200pct.png`
- `output/playwright/round-259-reliability-duels/mara-what-if-320-200pct.png`

## Evidence

- Round 281 geometry: 2/2;
- exact Round 280 header-repair: 1/1;
- Round 280 visual: 3/3;
- Ivo: 2/2; Mara: 2/2;
- retained 279/Build/Jobs/modal/navigation: 23/23;
- retained 122/123: 17/17;
- Pages: 11/11;
- typecheck, lint, Prettier, diff check: pass.

Păstrate: costurile, riscurile, numele accesibile, ordinea hand-off-urilor,
persistența și toate testele existente.
