import { test, expect } from '@playwright/test';
import { TaskTrackerApp } from '../pages/TaskTrackerApp';

let app: TaskTrackerApp;

test.beforeEach(async ({ page }) => {
  app = new TaskTrackerApp(page);
  await app.goto();
  await expect(app.rows).toHaveCount(5);
});

test('raportul arată Finalizate: 1 după o bifare', async () => {
  const nume = 'quis ut nam facilis et officia qui';
  await app.completeTask(nume);
  await expect(app.taskTitle(nume)).toContainClass('completed');

  const raport = await app.openReport();
  await expect(raport.total).toHaveText('Total: 5');
  await expect(raport.done).toHaveText('Finalizate: 1');
  await raport.close();

  await expect(app.taskTitle(nume)).toContainClass('completed');
});

test('Ghid citit ✓ apare doar după confirmare', async () => {
  const ghid = app.ghid;
  await expect(ghid.heading).toBeVisible();
  await expect(ghid.status).toBeHidden();
  await expect(ghid.ackButton).toBeEnabled();

  await ghid.acknowledge();

  await expect(ghid.status).toBeVisible();
  await expect(ghid.status).toHaveText('Ghid citit ✓');
  await expect(ghid.ackButton).toBeDisabled();
  await expect(app.rows).toHaveCount(5);
});

test('raportul arată Total: 6 după o adăugare', async () => {
  const nume = `Task raport ${Date.now()}`;
  await app.addTask(nume, 'high');
  await expect(app.taskRow(nume)).toBeVisible();
  await expect(app.rows).toHaveCount(6);
  await expect(app.reportLink)
    .toHaveAttribute('href', 'raport.html?total=6&finalizate=0');

  const raport = await app.openReport();
  await expect(raport.page)
    .toHaveURL(/raport\.html\?total=6&finalizate=0$/);
  await expect(raport.total).toHaveText('Total: 6');
  await expect(raport.done).toHaveText('Finalizate: 0');
  await raport.close();
});
