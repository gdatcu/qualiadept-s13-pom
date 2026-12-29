// Zero Raw Locators Policy – verificare statică pentru S13
// Folosire: node scripts/check-hygiene.mjs [fișiere...]
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const SPEC_DIRS = [
  'tests/task-tracker',
  'tests/s13',
  'tests/todomvc',
  'tests/saucedemo',
];
const PAGE_DIRS = ['tests/pages'];
const EXCLUSE = ['tests/s13/01-inainte'];

const REGULI_TEST = [
  ['page.getBy', 'locator direct pe pagină'],
  ['page.goto', 'navigare directă, folosește goto() din clasă'],
  ['.locator(', 'locator CSS/XPath în test'],
  ['.nth(', 'index fragil'],
  ['waitForTimeout', 'pauză fixă'],
  ['force: true', 'click forțat'],
  ['expect(await', 'verificare „fotografie”'],
];
const REGULI_CLASA = [
  ['expect(', 'asertare în clasa de pagină'],
  ['test(', 'test definit în clasa de pagină'],
];

const normalizeaza = (cale) => cale.replaceAll('\\', '/');

function listeaza(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((intrare) => {
    const cale = join(dir, intrare.name);
    return intrare.isDirectory() ? listeaza(cale) : [cale];
  });
}

function implicite() {
  const teste = SPEC_DIRS.flatMap(listeaza)
    .filter((f) => f.endsWith('.spec.ts'));
  const clase = PAGE_DIRS.flatMap(listeaza)
    .filter((f) => f.endsWith('.ts'));
  return [...teste, ...clase]
    .map(normalizeaza)
    .filter((f) => !EXCLUSE.some((e) => f.startsWith(e)));
}

const argumente = process.argv.slice(2).map(normalizeaza);
const fisiere = argumente.length > 0 ? argumente : implicite();
const esteClasa = (f) => f.includes('/pages/') || !f.endsWith('.spec.ts');

let probleme = 0;
for (const fisier of fisiere) {
  const reguli = esteClasa(fisier) ? REGULI_CLASA : REGULI_TEST;
  const linii = readFileSync(fisier, 'utf8').split(/\r?\n/);
  linii.forEach((linie, i) => {
    for (const [model, motiv] of reguli) {
      if (linie.includes(model)) {
        probleme++;
        console.log(`✗ ${fisier}:${i + 1} – ${model} (${motiv})`);
      }
    }
  });
}

if (probleme > 0) {
  console.log(`\n${probleme} probleme găsite.`);
  process.exit(1);
}
console.log(`✓ Igienă OK: ${fisiere.length} fișiere verificate.`);
