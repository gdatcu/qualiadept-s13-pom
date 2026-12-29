# QualiAdept QA Automation Bootcamp – Sesiunea 13: Page Object Model

English version: https://github.com/gdatcu/qualiadept-s13-pom-en

Repository-ul Sesiunii 13 (Modulul 6 – Arhitectură Premium & Scalabilitate): suita de teste mutată pe
clase de pagină în TypeScript. `TaskTrackerPage` (locatori `readonly` creați în constructor, `goto()`,
`addTask()`, `taskRow()`, `completeTask()`, `deleteTask()`), pagini noi întoarse de metode (`RaportPage`),
componente (`GhidRapid` în iframe), moștenire (`TaskTrackerApp`) și **Zero Raw Locators Policy**.

Aplicația testată: **Task Tracker** la <https://tasktracker.qualiadept.eu> (pagina principală v1.2).
Copia locală identică este în `task-tracker/` (`BASE_URL=http://localhost:3000`).

## Pornire rapidă

```bash
git clone https://github.com/gdatcu/qualiadept-s13-pom.git
cd qualiadept-s13-pom
npm install
npx playwright install
npm run check:hygiene
npm run test:tracker
```

Cerințe: Node.js 22, 24 sau 26, `@playwright/test` 1.66 și TypeScript 7.1 (din `package.json`).
Comenzile de rulare la îndemână: [CHEATSHEET.md](CHEATSHEET.md).

## Ce conține

| Folder / fișier | Conținut |
|---|---|
| `tests/pages/` | Clasele de pagină: `TaskTrackerPage`, `TaskTrackerApp`, `RaportPage`, `GhidRapid`, `TrackerExtins`, `todomvc/`, `saucedemo/`, `WorkbookTracker` |
| `tests/helpers/` | `verifica-task.ts` (asertările grupate; în S14 devine fixture) |
| `tests/s13/` | Exemplele și rezolvările din capitolele 1–5 și 7 ale materialului |
| `tests/task-tracker/` | Suita A – Task Tracker pe POM, pe Chromium, Firefox și WebKit |
| `tests/todomvc/` | Suita B – TodoMVC (aplicație publică de antrenament) |
| `tests/saucedemo/` | Suita C – SauceDemo (magazin demo, `data-test`) |
| `tests/tema/` | Starter-ul temei (Modulul 13 pe certify.qualiadept.eu) – **fără soluție** |
| `scripts/check-hygiene.mjs` | Zero Raw Locators Policy: fără locatori în teste, fără `expect` în clase |
| `task-tracker/` | Copia locală a aplicației (cu `ghid.html` și `raport.html`) |

## Scripturi

| Comandă | Ce face |
|---|---|
| `npm test` | Proiectele implicite (Suita A × 3 browsere, exemplele, TodoMVC, SauceDemo) |
| `npm run test:tracker` | Doar Suita A |
| `npm run test:exemple` | Exemplele din material |
| `npm run test:todomvc` | Doar Suita B |
| `npm run test:saucedemo` | Doar Suita C |
| `npm run test:tema` | Starter-ul temei |
| `npm run check:hygiene` | Verificarea politicii pe `tests/` (fără `tests/s13/01-inainte` și `tema`) |
| `npm run typecheck` | Verificarea tipurilor (`tsc --noEmit`) |
| `npm run report` | Raportul HTML |

## Tema M13

Starter-ul este în `tests/tema/` (`TaskTrackerPage.ts` și `task-tracker-pom.spec.ts`), identic cu
Workspace-ul platformei. Regulile se verifică pe tot textul fișierelor, inclusiv pe comentarii:
șterge TODO-urile înainte de Submit.

Site-urile publice (TodoMVC, SauceDemo) se pot schimba fără anunț; testele pe ele nu intră în CI-ul echipei.
