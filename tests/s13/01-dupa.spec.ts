import { test, expect } from '@playwright/test';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

let tracker: TaskTrackerPage;

test.beforeEach(async ({ page }) => {
  tracker = new TaskTrackerPage(page);
  await tracker.goto();
  await expect(tracker.rows).toHaveCount(5);
});

test('adaugă un task cu prioritate Ridicată', async () => {
  const nume = `Export CSV ${Date.now()}`;

  await tracker.addTask(nume, 'high');

  await expect(tracker.rows).toHaveCount(6);
  await expect(tracker.taskRow(nume)).toContainText('Ridicată');
  await expect(tracker.taskInput).toHaveValue('');
});

test('finalizează un task nou adăugat', async () => {
  const nume = `Raport lunar ${Date.now()}`;

  await tracker.addTask(nume);
  await tracker.completeTask(nume);

  await expect(tracker.taskTitle(nume)).toHaveClass(/completed/);
});

test('șterge un task nou adăugat', async () => {
  const nume = `Task temporar ${Date.now()}`;

  await tracker.addTask(nume);
  await expect(tracker.rows).toHaveCount(6);
  await tracker.deleteTask(nume);

  await expect(tracker.taskRow(nume)).toHaveCount(0);
  await expect(tracker.rows).toHaveCount(5);
});

test('golirea câmpului afișează mesajul de eroare', async () => {
  await tracker.taskInput.fill('A');
  await tracker.taskInput.clear();

  await expect(tracker.errorMessage).toBeVisible();
  await expect(tracker.saveButton).toBeDisabled();
});

test('task cu prioritate Scăzută resetează formularul', async () => {
  const nume = `Corectură subsol ${Date.now()}`;
  const rand = tracker.taskRow(nume);

  await tracker.addTask(nume, 'low');

  await expect(rand).toHaveAttribute('data-priority', 'low');
  await expect(rand).toContainText('Scăzută');
  await expect(tracker.taskInput).toHaveValue('');
  await expect(tracker.prioritySelect).toHaveValue('medium');
  await expect(tracker.saveButton).toBeDisabled();
});

test('finalizează un task inițial fără locatori în test', async () => {
  await tracker.completeTask('fugiat veniam minus');

  await expect(tracker.taskTitle('fugiat veniam minus')).toHaveClass(
    /completed/,
  );
  await expect(tracker.taskTitle('et porro tempora')).not.toHaveClass(
    /completed/,
  );
  await expect(tracker.rows).toHaveCount(5);
});

test('două task-uri noi, apoi ștergerea primului', async () => {
  const primul = `Primul scenariu ${Date.now()}`;
  const alDoilea = `Al doilea scenariu ${Date.now()}`;

  await tracker.addTask(primul, 'high');
  await expect(tracker.rows).toHaveCount(6);
  await tracker.addTask(alDoilea);
  await expect(tracker.rows).toHaveCount(7);

  await tracker.deleteTask(primul);

  await expect(tracker.taskRow(primul)).toHaveCount(0);
  await expect(tracker.taskRow(alDoilea)).toBeVisible();
  await expect(tracker.rows).toHaveCount(6);
});
