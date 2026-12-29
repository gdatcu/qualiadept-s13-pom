import { test, expect } from '@playwright/test';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

test.describe('Task Tracker – smoke pe POM', () => {
  let tracker: TaskTrackerPage;

  test.beforeEach(async ({ page }) => {
    tracker = new TaskTrackerPage(page);
    await tracker.goto();
    await expect(tracker.rows).toHaveCount(5);
  });

  test('lista pornește cu primul și ultimul task inițial', async () => {
    await expect(tracker.taskTitle('delectus aut autem')).toBeVisible();
    await expect(
      tracker.taskTitle('laboriosam mollitia et enim quasi adipisci'),
    ).toBeVisible();
  });

  test('spinner-ul dispare după încărcarea listei', async () => {
    await expect(tracker.spinner).toBeHidden();
  });

  test('formularul pornește gol, cu prioritatea Medie', async () => {
    await expect(tracker.taskInput).toHaveValue('');
    await expect(tracker.prioritySelect).toHaveValue('medium');
    await expect(tracker.saveButton).toBeDisabled();
  });
});
