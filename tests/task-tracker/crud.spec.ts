import { test, expect } from '@playwright/test';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

test.describe('Task Tracker – CRUD pe POM', () => {
  let tracker: TaskTrackerPage;

  test.beforeEach(async ({ page }) => {
    tracker = new TaskTrackerPage(page);
    await tracker.goto();
    await expect(tracker.rows).toHaveCount(5);
  });

  test('creează un task cu prioritate scăzută', async () => {
    const nume = `Task minor ${Date.now()}`;
    await tracker.addTask(nume, 'low');

    await expect(tracker.taskRow(nume)).toBeVisible();
    await expect(tracker.taskRow(nume)).toContainText('Scăzută');
    await expect(tracker.rows).toHaveCount(6);
  });

  test('finalizează un task existent', async () => {
    const nume = 'delectus aut autem';
    await tracker.completeTask(nume);

    await expect(tracker.taskTitle(nume)).toContainClass('completed');
  });

  test('click pe titlu marchează task-ul finalizat', async () => {
    const nume = 'fugiat veniam minus';
    await tracker.taskTitle(nume).click();

    await expect(tracker.taskTitle(nume)).toContainClass('completed');
  });

  test('șterge un task creat în test', async () => {
    const nume = `Task temporar ${Date.now()}`;
    await tracker.addTask(nume);
    await expect(tracker.taskRow(nume)).toHaveCount(1);

    await tracker.deleteTask(nume);
    await expect(tracker.taskRow(nume)).toHaveCount(0);
    await expect(tracker.rows).toHaveCount(5);
  });
});
