import { test, expect } from '@playwright/test';
import { TaskTrackerApp } from '../pages/TaskTrackerApp';
import { GhidRapid } from '../pages/GhidRapid';

let app: TaskTrackerApp;

test.beforeEach(async ({ page }) => {
  app = new TaskTrackerApp(page);
  await app.goto();
  await expect(app.rows).toHaveCount(5);
});

test('openReport întoarce raportul cu valorile inițiale', async () => {
  const raport = await app.openReport();

  await expect(raport.page)
    .toHaveURL(/raport\.html\?total=5&finalizate=0$/);
  await expect(raport.page).toHaveTitle('Raport – QA Task Tracker');
  await expect(raport.heading).toBeVisible();
  await expect(raport.total).toHaveText('Total: 5');
  await expect(raport.done).toHaveText('Finalizate: 0');

  await raport.close();
  await expect(app.rows).toHaveCount(5);
});

test('după o ștergere raportul arată Total: 4', async () => {
  const nume = 'et porro tempora';
  await app.deleteTask(nume);
  await expect(app.taskRow(nume)).toHaveCount(0);
  await expect(app.rows).toHaveCount(4);

  const raport = await app.openReport();
  await expect(raport.page)
    .toHaveURL(/raport\.html\?total=4&finalizate=0$/);
  await expect(raport.total).toHaveText('Total: 4');
  await expect(raport.done).toHaveText('Finalizate: 0');
  await raport.close();
});

test('ghidul confirmat afișează statusul și blochează butonul', async () => {
  await expect(app.ghid.heading).toBeVisible();
  await expect(app.ghid.status).toBeHidden();
  await expect(app.ghid.ackButton).toBeEnabled();

  await app.ghid.acknowledge();

  await expect(app.ghid.status).toHaveText('Ghid citit ✓');
  await expect(app.ghid.ackButton).toBeDisabled();
  await expect(app.rows).toHaveCount(5);
});

test('două instanțe GhidRapid văd același iframe', async () => {
  const alDoileaGhid = new GhidRapid(app.page);
  await expect(alDoileaGhid.status).toBeHidden();

  await app.ghid.acknowledge();

  await expect(alDoileaGhid.status).toHaveText('Ghid citit ✓');
  await expect(alDoileaGhid.ackButton).toBeDisabled();
});

test('linkul Raport numără bifările făcute prin metodele bazei', async () => {
  await app.completeTask('delectus aut autem');
  await app.completeTask('fugiat veniam minus');

  await expect(app.taskTitle('delectus aut autem'))
    .toContainClass('completed');
  await expect(app.taskTitle('fugiat veniam minus'))
    .toContainClass('completed');
  await expect(app.reportLink)
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=2');
});

test('linkul Raport urmărește adăugarea și ștergerea', async () => {
  const nume = `Raport ${Date.now()}`;

  await app.addTask(nume);
  await expect(app.taskRow(nume)).toBeVisible();
  await expect(app.reportLink)
    .toHaveAttribute('href', 'raport.html?total=6&finalizate=0');

  await app.deleteTask(nume);
  await expect(app.taskRow(nume)).toHaveCount(0);
  await expect(app.reportLink)
    .toHaveAttribute('href', 'raport.html?total=5&finalizate=0');
});
