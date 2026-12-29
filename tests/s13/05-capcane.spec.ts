import { test, expect } from '@playwright/test';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

let tracker: TaskTrackerPage;

test.beforeEach(async ({ page }) => {
  tracker = new TaskTrackerPage(page);
  await tracker.goto();
  await expect(tracker.rows).toHaveCount(5);
});

test('locatorii clasei sunt gata imediat după constructor', async () => {
  await expect(tracker.taskInput).toBeEmpty();
  await expect(tracker.prioritySelect).toHaveValue('medium');
  await expect(tracker.saveButton).toBeDisabled();
});

test('salvarea offline nu adaugă rândul în listă', async ({ context }) => {
  const nume = `Offline ${Date.now()}`;
  await context.setOffline(true);

  const dialogPromise = tracker.page.waitForEvent('dialog');
  await tracker.addTask(nume);
  const dialog = await dialogPromise;
  expect(dialog.message()).toBe('Eroare la salvarea pe rețea!');
  await dialog.accept();

  await expect(tracker.taskRow(nume)).toHaveCount(0);
  await expect(tracker.rows).toHaveCount(5);
  await expect(tracker.taskInput).toHaveValue(nume);
  await context.setOffline(false);
});

test('finalizarea se verifică pe locator, nu pe boolean', async () => {
  const nume = 'fugiat veniam minus';
  await tracker.completeTask(nume);

  await expect(tracker.taskTitle(nume)).toHaveClass(/completed/);
  await expect(tracker.taskTitle('et porro tempora'))
    .not.toHaveClass(/completed/);
});

test('subșirul et potrivește trei rânduri inițiale', async () => {
  await expect(tracker.taskRow('et')).toHaveCount(3);
});

test('un nume unic găsește exact un rând, fără nth', async () => {
  const nume = `Capcană ${Date.now()}`;
  await tracker.addTask(nume, 'high');

  await expect(tracker.taskRow(nume)).toHaveCount(1);
  await expect(tracker.taskRow(nume)).toContainText('Ridicată');
  await expect(tracker.rows).toHaveCount(6);
});

test('adăugarea se verifică în test, nu în clasă', async () => {
  const nume = `Mutat din clasă ${Date.now()}`;
  await tracker.addTask(nume, 'low');

  await expect(tracker.taskRow(nume)).toBeVisible();
  await expect(tracker.taskRow(nume)).toContainText('Scăzută');
  await expect(tracker.rows).toHaveCount(6);
  await expect(tracker.taskInput).toHaveValue('');
});

test('task-ul nou finalizat are titlul marcat completed', async () => {
  const nume = `De finalizat ${Date.now()}`;
  await tracker.addTask(nume);
  await expect(tracker.taskRow(nume)).toBeVisible();

  await tracker.completeTask(nume);

  await expect(tracker.taskTitle(nume)).toHaveClass(/completed/);
  await expect(tracker.rows).toHaveCount(6);
});
