import { test, expect } from '@playwright/test';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

test.describe('Task Tracker – formularul pe POM', () => {
  let tracker: TaskTrackerPage;

  test.beforeEach(async ({ page }) => {
    tracker = new TaskTrackerPage(page);
    await tracker.goto();
    await expect(tracker.rows).toHaveCount(5);
  });

  test('butonul Salvează urmează conținutul câmpului', async () => {
    await expect(tracker.saveButton).toBeDisabled();
    await tracker.taskInput.fill('A');
    await expect(tracker.saveButton).toBeEnabled();
    await tracker.taskInput.clear();
    await expect(tracker.saveButton).toBeDisabled();
  });

  test('mesajul de eroare apare și dispare corect', async () => {
    await expect(tracker.errorMessage).toBeHidden();
    await tracker.taskInput.fill('A');
    await tracker.taskInput.clear();
    await expect(tracker.errorMessage).toBeVisible();
    await tracker.taskInput.fill('B');
    await expect(tracker.errorMessage).toBeHidden();
  });

  test('după salvare formularul revine la starea inițială', async () => {
    const nume = `Formular resetat ${Date.now()}`;
    await tracker.addTask(nume, 'high');

    await expect(tracker.taskRow(nume)).toBeVisible();
    await expect(tracker.taskInput).toHaveValue('');
    await expect(tracker.prioritySelect).toHaveValue('medium');
    await expect(tracker.saveButton).toBeDisabled();
  });
});
