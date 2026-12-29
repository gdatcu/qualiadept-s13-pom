import { test, expect } from '@playwright/test';
import { TaskTrackerPage, type Priority } from '../pages/TaskTrackerPage';

let tracker: TaskTrackerPage;

test.beforeEach(async ({ page }) => {
  tracker = new TaskTrackerPage(page);
  await tracker.goto();
  await expect(tracker.rows).toHaveCount(5);
});

test('prima instanță a clasei vede cele cinci task-uri', async () => {
  await expect(tracker.rows).toHaveCount(5);
  await expect(tracker.taskInput).toBeVisible();
});

test('câmpurile clasei descriu formularul gol', async () => {
  await expect(tracker.taskInput).toBeEmpty();
  await expect(tracker.taskInput).toBeEditable();
  await expect(tracker.prioritySelect).toHaveValue('medium');
  await expect(tracker.saveButton).toBeDisabled();
  await expect(tracker.errorMessage).toBeAttached();
  await expect(tracker.errorMessage).toBeHidden();
});

test('eroarea apare când golești câmpul de nume', async () => {
  await tracker.taskInput.fill('Login');
  await expect(tracker.saveButton).toBeEnabled();

  await tracker.taskInput.fill('');
  await expect(tracker.errorMessage).toBeVisible();
  await expect(tracker.saveButton).toBeDisabled();
});

test('rows nu este o fotografie: 5, apoi 6 rânduri', async () => {
  const nume = `Leneș ${Date.now()}`;
  const alDoilea = new TaskTrackerPage(tracker.page);

  await expect(tracker.rows).toHaveCount(5);
  await tracker.taskInput.fill(nume);
  await tracker.saveButton.click();

  await expect(tracker.rows).toHaveCount(6);
  await expect(alDoilea.rows).toHaveCount(6);
});

test('după goto se poate salva imediat un task', async () => {
  const nume = `Imediat ${Date.now()}`;

  await expect(tracker.spinner).toBeAttached();
  await expect(tracker.spinner).toBeHidden();

  await tracker.taskInput.fill(nume);
  await tracker.saveButton.click();
  await expect(tracker.rows).toHaveCount(6);
  await expect(tracker.taskInput).toHaveValue('');
});

test('addTask fără prioritate golește apoi formularul', async () => {
  const nume = `Implicit ${Date.now()}`;
  await tracker.addTask(nume);

  await expect(tracker.rows).toHaveCount(6);
  await expect(tracker.taskInput).toHaveValue('');
  await expect(tracker.prioritySelect).toHaveValue('medium');
  await expect(tracker.saveButton).toBeDisabled();
});

test('addTask cu high resetează apoi prioritatea', async () => {
  const nume = `Prioritar ${Date.now()}`;
  await tracker.addTask(nume, 'high');

  await expect(tracker.rows).toHaveCount(6);
  await expect(tracker.prioritySelect).toHaveValue('medium');
});

test('addTask acceptă toate cele trei priorități', async () => {
  const prioritati: Priority[] = ['low', 'medium', 'high'];
  const baza = Date.now();

  for (const [i, prioritate] of prioritati.entries()) {
    await tracker.addTask(`Prioritate ${prioritate} ${baza}`, prioritate);
    await expect(tracker.rows).toHaveCount(6 + i);
  }

  await expect(tracker.rows).toHaveCount(8);
});

test('taskRow găsește rândul nou, cu insigna Medie', async () => {
  const nume = `Rând ${Date.now()}`;
  await tracker.addTask(nume);

  await expect(tracker.taskRow(nume)).toBeVisible();
  await expect(tracker.taskRow(nume)).toContainText('Medie');
  await expect(tracker.taskTitle(nume)).toHaveText(nume);
});

test('completeTask taie titlul unui task inițial', async () => {
  await tracker.completeTask('fugiat veniam minus');

  await expect(tracker.taskTitle('fugiat veniam minus'))
    .toHaveClass(/completed/);
  await expect(tracker.taskTitle('delectus aut autem'))
    .not.toHaveClass(/completed/);
});

test('deleteTask șterge doar rândul cerut', async () => {
  await tracker.deleteTask('et porro tempora');

  await expect(tracker.taskRow('et porro tempora')).toHaveCount(0);
  await expect(tracker.taskRow('fugiat veniam minus')).toBeVisible();
  await expect(tracker.rows).toHaveCount(4);
});

test('un task Scăzută este adăugat și apoi finalizat', async () => {
  const nume = `Mărunt ${Date.now()}`;
  await tracker.addTask(nume, 'low');

  await expect(tracker.taskRow(nume)).toContainText('Scăzută');
  await tracker.completeTask(nume);
  await expect(tracker.taskTitle(nume)).toHaveClass(/completed/);
  await expect(tracker.rows).toHaveCount(6);
});

import { TrackerCuRaport } from '../pages/TrackerExtins';

test('linkul Raport numără task-urile din listă', async () => {
  const raport = new TrackerCuRaport(tracker.page);
  await expect(raport.reportLink)
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=0');

  await raport.addTask(`Raport ${Date.now()}`);
  await expect(raport.rows).toHaveCount(6);
  await expect(raport.reportLink)
    .toHaveAttribute('href', 'raport.html?total=6&finalizate=0');
});

import { TrackerCuGolire } from '../pages/TrackerExtins';

test('clearInput golește câmpul și afișează eroarea', async () => {
  const formular = new TrackerCuGolire(tracker.page);
  await formular.taskInput.fill('Login valid');
  await expect(formular.saveButton).toBeEnabled();

  await formular.clearInput();
  await expect(formular.taskInput).toHaveValue('');
  await expect(formular.errorMessage).toBeVisible();
  await expect(formular.saveButton).toBeDisabled();
});

import { TrackerCuBifa } from '../pages/TrackerExtins';

test('click pe titlu bifează checkbox-ul rândului', async () => {
  const lista = new TrackerCuBifa(tracker.page);
  const nume = 'quis ut nam facilis et officia qui';

  await expect(lista.taskCheckbox(nume)).not.toBeChecked();
  await lista.taskTitle(nume).click();
  await expect(lista.taskCheckbox(nume)).toBeChecked();
  await expect(lista.taskTitle(nume)).toHaveClass(/completed/);
});

test('salvare cu prioritate ridicată, prin clasă', async () => {
  const nume = `Plată card ${Date.now()}`;
  await tracker.addTask(nume, 'high');

  await expect(tracker.taskRow(nume)).toContainText('Ridicată');
  await expect(tracker.prioritySelect).toHaveValue('medium');
});
