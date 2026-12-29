import { test, expect } from '@playwright/test';
import { TaskTrackerApp } from '../pages/TaskTrackerApp';

test.describe('Task Tracker – raport și ghid pe POM', () => {
  let app: TaskTrackerApp;

  test.beforeEach(async ({ page }) => {
    app = new TaskTrackerApp(page);
    await app.goto();
    await expect(app.rows).toHaveCount(5);
  });

  test('linkul Raport descrie lista inițială', async () => {
    await expect(app.reportLink).toHaveAttribute(
      'href',
      'raport.html?total=5&finalizate=0',
    );
    await expect(app.reportLink).toHaveAttribute('target', '_blank');
  });

  test('linkul Raport numără task-ul finalizat', async () => {
    await app.completeTask('delectus aut autem');
    await expect(app.reportLink).toHaveAttribute(
      'href',
      'raport.html?total=5&finalizate=1',
    );
  });

  test('ghidul rapid confirmă citirea', async () => {
    await expect(app.ghid.heading).toBeVisible();
    await expect(app.ghid.status).toBeHidden();

    await app.ghid.acknowledge();
    await expect(app.ghid.status).toHaveText('Ghid citit ✓');
    await expect(app.ghid.ackButton).toBeDisabled();
  });
});
