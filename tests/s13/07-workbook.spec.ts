import { test, expect } from '@playwright/test';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

test.describe('Ex 1 – inventarul suitei M12', () => {
  let tracker: TaskTrackerPage;

  test.beforeEach(async ({ page }) => {
    tracker = new TaskTrackerPage(page);
    await tracker.goto();
    await expect(tracker.rows).toHaveCount(5);
  });

  test('Ex 1 – fiecare locator din inventar are un câmp', async () => {
    const primul = 'delectus aut autem';

    await expect.soft(tracker.spinner, 'Spinner ascuns').toBeHidden();
    await expect.soft(tracker.taskInput, 'Câmp gol').toBeEmpty();
    await expect
      .soft(tracker.prioritySelect, 'Prioritate implicită')
      .toHaveValue('medium');
    await expect.soft(tracker.saveButton, 'Salvează blocat').toBeDisabled();
    await expect.soft(tracker.errorMessage, 'Fără eroare').toBeHidden();
    await expect.soft(tracker.taskRow(primul), 'Rândul 1').toBeVisible();
    await expect
      .soft(tracker.taskTitle(primul), 'Titlu nebifat')
      .not.toContainClass('completed');
  });
});

import type { Page } from '@playwright/test';
import { WorkbookTracker } from '../pages/WorkbookTracker';

async function deschideWorkbook(page: Page): Promise<WorkbookTracker> {
  const tracker = new WorkbookTracker(page);
  await tracker.goto();
  return tracker;
}

test('Ex 2 – clasa minimă deschide lista', async ({ page }) => {
  const tracker = await deschideWorkbook(page);

  await expect(tracker.spinner).toBeHidden();
  await expect(tracker.rows).toHaveCount(5);
});

test('Ex 3 – addTask salvează un task urgent', async ({ page }) => {
  const tracker = await deschideWorkbook(page);
  const nume = `Workbook urgent ${Date.now()}`;

  await tracker.addTask(nume, 'high');

  await expect(tracker.rows).toHaveCount(6);
  await expect(tracker.taskInput).toHaveValue('');
  await expect(tracker.prioritySelect).toHaveValue('medium');
  await expect(tracker.saveButton).toBeDisabled();
});

test('Ex 4 – finalizarea unui task inițial', async ({ page }) => {
  const tracker = await deschideWorkbook(page);

  await tracker.completeTask('delectus aut autem');

  await expect(tracker.taskTitle('delectus aut autem')).toContainClass(
    'completed',
  );
  await expect(tracker.taskTitle('fugiat veniam minus')).not.toContainClass(
    'completed',
  );
});

test('Ex 4 – finalizarea unui task nou', async ({ page }) => {
  const tracker = await deschideWorkbook(page);
  const nume = `Workbook bifat ${Date.now()}`;

  await tracker.addTask(nume);
  await expect(tracker.taskRow(nume)).toBeVisible();

  await tracker.completeTask(nume);

  await expect(tracker.taskTitle(nume)).toContainClass('completed');
  await expect(tracker.rows).toHaveCount(6);
});

test('Ex 5 – ștergerea unui task cu nume unic', async ({ page }) => {
  const tracker = await deschideWorkbook(page);
  const nume = `Workbook șters ${Date.now()}`;

  await tracker.addTask(nume);
  await expect(tracker.rows).toHaveCount(6);

  await tracker.deleteTask(nume);

  await expect(tracker.taskRow(nume)).toHaveCount(0);
  await expect(tracker.rows).toHaveCount(5);
});

test('Ex 5 – hasText găsește și subșirul', async ({ page }) => {
  const tracker = await deschideWorkbook(page);
  const baza = `Duplicat ${Date.now()}`;
  const extins = `${baza} 2`;

  await tracker.addTask(baza);
  await expect(tracker.rows).toHaveCount(6);
  await tracker.addTask(extins);
  await expect(tracker.rows).toHaveCount(7);

  await expect(tracker.taskRow(baza)).toHaveCount(2);
  await expect(tracker.taskRow(extins)).toHaveCount(1);

  await tracker.deleteTask(extins);

  await expect(tracker.taskRow(extins)).toHaveCount(0);
  await expect(tracker.taskRow(baza)).toHaveCount(1);
});

import { TaskTrackerApp } from '../pages/TaskTrackerApp';

test.describe('Ex 6 – raportul ca page object', () => {
  let app: TaskTrackerApp;

  test.beforeEach(async ({ page }) => {
    app = new TaskTrackerApp(page);
    await app.goto();
    await expect(app.rows).toHaveCount(5);
  });

  test('Ex 6 – raportul după o finalizare', async () => {
    await app.completeTask('fugiat veniam minus');
    await expect(app.reportLink).toHaveAttribute(
      'href',
      'raport.html?total=5&finalizate=1',
    );

    const raport = await app.openReport();

    await expect(raport.heading).toBeVisible();
    await expect(raport.total).toHaveText('Total: 5');
    await expect(raport.done).toHaveText('Finalizate: 1');
  });

  test('Ex 6 – raportul după o adăugare', async () => {
    await app.addTask(`Workbook raport ${Date.now()}`, 'low');
    await expect(app.rows).toHaveCount(6);
    await expect(app.reportLink).toHaveAttribute(
      'href',
      'raport.html?total=6&finalizate=0',
    );

    const raport = await app.openReport();

    await expect(raport.total).toHaveText('Total: 6');
    await expect(raport.done).toHaveText('Finalizate: 0');
  });
});

import { verificaTask } from '../helpers/verifica-task';

test.describe('Ex 7 – suita finală pe POM', () => {
  let app: TaskTrackerApp;

  test.beforeEach(async ({ page }) => {
    app = new TaskTrackerApp(page);
    await app.goto();
    await expect(app.rows).toHaveCount(5);
  });

  test('Ex 7.1 – pagina pornește în starea de livrare', async () => {
    await expect(app.spinner).toBeHidden();
    await expect(app.taskInput).toBeEmpty();
    await expect(app.prioritySelect).toHaveValue('medium');
    await expect(app.saveButton).toBeDisabled();
    await expect(app.errorMessage).toBeHidden();
    await expect(app.reportLink).toHaveAttribute(
      'href',
      'raport.html?total=5&finalizate=0',
    );
  });

  test('Ex 7.2 – validarea câmpului de nume', async () => {
    await test.step('Text scris → buton activ', async () => {
      await app.taskInput.fill('abc');
      await expect(app.saveButton).toBeEnabled();
      await expect(app.errorMessage).toBeHidden();
    });

    await test.step('Câmp golit → eroare și buton blocat', async () => {
      await app.taskInput.fill('');
      await expect(app.errorMessage).toBeVisible();
      await expect(app.saveButton).toBeDisabled();
    });
  });

  test('Ex 7.3 – adăugare, finalizare și raport', async () => {
    const urgent = `Export CSV ${Date.now()}`;
    const minor = `Corectură subsol ${Date.now()}`;

    await test.step('Adaug două task-uri noi', async () => {
      await app.addTask(urgent, 'high');
      await expect(app.rows).toHaveCount(6);
      await app.addTask(minor, 'low');
      await expect(app.rows).toHaveCount(7);
    });

    await test.step('Finalizez task-ul urgent', async () => {
      await app.completeTask(urgent);
    });

    await verificaTask(app, urgent, {
      prioritate: 'Ridicată',
      finalizat: true,
    });
    await verificaTask(app, minor, {
      prioritate: 'Scăzută',
      finalizat: false,
    });
    await verificaTask(app, 'delectus aut autem', {
      prioritate: 'Medie',
      finalizat: false,
    });

    await test.step('Raportul arată 7 și 1', async () => {
      await expect(app.reportLink).toHaveAttribute(
        'href',
        'raport.html?total=7&finalizate=1',
      );
      const raport = await app.openReport();
      await expect(raport.total).toHaveText('Total: 7');
      await expect(raport.done).toHaveText('Finalizate: 1');
    });
  });

  test('Ex 7.4 – ștergerea unui task nou', async () => {
    const nume = `De șters ${Date.now()}`;

    await test.step('Creez task-ul', async () => {
      await app.addTask(nume, 'high');
      await expect(app.rows).toHaveCount(6);
    });

    await verificaTask(app, nume, {
      prioritate: 'Ridicată',
      finalizat: false,
    });

    await test.step('Îl șterg', async () => {
      await app.deleteTask(nume);
      await expect(app.taskRow(nume)).toHaveCount(0);
      await expect(app.rows).toHaveCount(5);
      await expect(app.reportLink).toHaveAttribute(
        'href',
        'raport.html?total=5&finalizate=0',
      );
    });
  });

  test('Ex 7.5 – ghidul rapid confirmă citirea', async () => {
    await expect(app.ghid.status).toBeHidden();
    await expect(app.ghid.ackButton).toBeEnabled();

    await app.ghid.acknowledge();

    await expect(app.ghid.status).toHaveText('Ghid citit ✓');
    await expect(app.ghid.ackButton).toBeDisabled();
    await expect(app.rows).toHaveCount(5);
  });
});
