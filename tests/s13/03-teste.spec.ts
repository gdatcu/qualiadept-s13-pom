import { test, expect } from '@playwright/test';
import { TaskTrackerPage } from '../pages/TaskTrackerPage';

let tracker: TaskTrackerPage;

test.beforeEach(async ({ page }) => {
  tracker = new TaskTrackerPage(page);
  await tracker.goto();
  await expect(tracker.rows).toHaveCount(5);
});

test.describe('3.1 Structura suitei pe clasă', () => {
  test('pagina pornește cu 5 task-uri și formular gol', async () => {
    await expect(tracker.taskInput).toHaveValue('');
    await expect(tracker.prioritySelect).toHaveValue('medium');
    await expect(tracker.saveButton).toBeDisabled();
    await expect(tracker.errorMessage).toBeHidden();
  });

  test('un task nou apare în listă', async () => {
    await tracker.addTask('Testare export PDF', 'high');

    await expect(tracker.rows).toHaveCount(6);
    await expect(tracker.taskTitle('Testare export PDF')).toBeVisible();
  });
});

test('task cu prioritate scăzută și formular resetat', async () => {
  await tracker.addTask('Verificare export CSV', 'low');

  await expect(tracker.rows).toHaveCount(6);
  await expect(tracker.taskTitle('Verificare export CSV')).toBeVisible();
  await expect(tracker.taskInput).toHaveValue('');
  await expect(tracker.prioritySelect).toHaveValue('medium');
});

test.describe('3.2 Asertări web-first pe locatorii clasei', () => {
  test('formularul revine la valorile implicite', async () => {
    const nume = 'Verificare reset formular';
    await tracker.addTask(nume, 'low');

    await expect(tracker.taskRow(nume)).toBeVisible();
    await expect(tracker.taskInput).toHaveValue('');
    await expect(tracker.prioritySelect).toHaveValue('medium');
    await expect(tracker.saveButton).toBeDisabled();
  });

  test('finalizarea pune clasa completed pe titlu', async () => {
    const nume = 'delectus aut autem';
    await expect(tracker.taskTitle(nume)).not.toContainClass('completed');

    await tracker.completeTask(nume);
    await expect(tracker.taskTitle(nume)).toContainClass('completed');
  });

  test('ștergerea elimină rândul din listă', async () => {
    const nume = 'fugiat veniam minus';
    await expect(tracker.taskRow(nume)).toBeVisible();

    await tracker.deleteTask(nume);
    await expect(tracker.taskRow(nume)).toHaveCount(0);
    await expect(tracker.rows).toHaveCount(4);
  });
});

test('două task-uri finalizate, al treilea neatins', async () => {
  await tracker.completeTask('delectus aut autem');
  await tracker.completeTask('et porro tempora');

  await expect(tracker.taskTitle('delectus aut autem'))
    .toContainClass('completed');
  await expect(tracker.taskTitle('et porro tempora'))
    .toContainClass('completed');
  await expect(tracker.taskTitle('fugiat veniam minus'))
    .not.toContainClass('completed');
});

test('ștergere verificată doar prin clasă', async () => {
  const nume = 'et porro tempora';
  await expect(tracker.taskRow(nume)).toBeVisible();

  await tracker.deleteTask(nume);
  await expect(tracker.taskRow(nume)).toHaveCount(0);
  await expect(tracker.rows).toHaveCount(4);
});

test('bifa pe et porro tempora prin clasă', async () => {
  const nume = 'et porro tempora';
  await expect(tracker.taskTitle(nume)).not.toContainClass('completed');

  await tracker.completeTask(nume);
  await expect(tracker.taskTitle(nume)).toContainClass('completed');
});

test.describe('3.4 Date unice și izolare', () => {
  test('două task-uri cu nume unice se șterg separat', async () => {
    const id = Date.now();
    const primul = `Export ${id}`;
    const alDoilea = `Import ${id}`;

    await tracker.addTask(primul);
    await expect(tracker.taskRow(primul)).toBeVisible();
    await tracker.addTask(alDoilea, 'high');
    await expect(tracker.taskRow(alDoilea)).toBeVisible();
    await expect(tracker.rows).toHaveCount(7);

    await tracker.deleteTask(primul);
    await expect(tracker.taskRow(primul)).toHaveCount(0);
    await expect(tracker.taskRow(alDoilea)).toHaveCount(1);
  });

  test('fiecare test pornește de la lista inițială', async () => {
    await expect(tracker.taskRow('Export')).toHaveCount(0);
    await expect(tracker.taskTitle('delectus aut autem')).toBeVisible();
  });
});

test('subșirul Test prinde două rânduri', async () => {
  await tracker.addTask('Test');
  await expect(tracker.rows).toHaveCount(6);
  await tracker.addTask('Test 2');
  await expect(tracker.rows).toHaveCount(7);

  await expect(tracker.taskRow('Test')).toHaveCount(2);
  await expect(tracker.taskRow('Test 2')).toHaveCount(1);
});

import { verificaTask } from '../helpers/verifica-task';

test.describe('3.5 Helperul verificaTask', () => {
  test('helperul verifică un task inițial', async () => {
    await verificaTask(tracker, 'quis ut nam facilis et officia qui', {
      prioritate: 'Medie',
      finalizat: false,
    });
  });

  test('helperul verifică un task urgent finalizat', async () => {
    const nume = `Urgent ${Date.now()}`;
    await tracker.addTask(nume, 'high');
    await expect(tracker.rows).toHaveCount(6);
    await tracker.completeTask(nume);

    await verificaTask(tracker, nume, {
      prioritate: 'Ridicată',
      finalizat: true,
    });
  });
});

test('helperul pe un task scăzut, nefinalizat', async () => {
  const nume = `Minor ${Date.now()}`;
  await tracker.addTask(nume, 'low');
  await expect(tracker.rows).toHaveCount(6);

  await verificaTask(tracker, nume, {
    prioritate: 'Scăzută',
    finalizat: false,
  });
});

test.describe('Exercițiul 1 – validare', () => {
  test('Salvează se activează doar cu text', async () => {
    await expect(tracker.saveButton).toBeDisabled();

    await tracker.taskInput.fill('Validare buton');
    await expect(tracker.saveButton).toBeEnabled();

    await tracker.taskInput.clear();
    await expect(tracker.saveButton).toBeDisabled();
  });

  test('eroarea apare la golire și dispare la scriere', async () => {
    await expect(tracker.errorMessage).toBeHidden();

    await tracker.taskInput.fill('A');
    await tracker.taskInput.clear();
    await expect(tracker.errorMessage).toBeVisible();
    await expect(tracker.errorMessage)
      .toHaveText('Numele task-ului nu poate fi gol!');

    await tracker.taskInput.fill('Login valid');
    await expect(tracker.errorMessage).toBeHidden();
  });
});

test('ștergerea unui task nou cu nume unic', async () => {
  const nume = `De șters ${Date.now()}`;

  await tracker.addTask(nume);
  await expect(tracker.taskRow(nume)).toHaveCount(1);
  await expect(tracker.rows).toHaveCount(6);

  await tracker.deleteTask(nume);
  await expect(tracker.taskRow(nume)).toHaveCount(0);
  await expect(tracker.rows).toHaveCount(5);
});

test.describe('Exercițiul 3 – revizie', () => {
  test('revizie: task nou verificat prin clasă', async () => {
    await tracker.addTask('Revizie cod');

    await expect(tracker.rows).toHaveCount(6);
    await expect(tracker.taskTitle('Revizie cod')).toBeVisible();
  });

  test('revizie: ștergere verificată prin clasă', async () => {
    const nume = 'et porro tempora';
    await expect(tracker.taskRow(nume)).toBeVisible();

    await tracker.deleteTask(nume);
    await expect(tracker.taskRow(nume)).toHaveCount(0);
    await expect(tracker.rows).toHaveCount(4);
  });
});

test('flux complet verificat cu helperul', async () => {
  const id = Date.now();
  const urgent = `Urgent ${id}`;
  const minor = `Minor ${id}`;

  await tracker.addTask(urgent, 'high');
  await expect(tracker.taskRow(urgent)).toBeVisible();
  await tracker.addTask(minor, 'low');
  await expect(tracker.taskRow(minor)).toBeVisible();
  await tracker.completeTask(urgent);

  await verificaTask(tracker, urgent, {
    prioritate: 'Ridicată',
    finalizat: true,
  });
  await verificaTask(tracker, minor, {
    prioritate: 'Scăzută',
    finalizat: false,
  });
  await verificaTask(tracker, 'delectus aut autem', {
    prioritate: 'Medie',
    finalizat: false,
  });
  await expect(tracker.rows).toHaveCount(7);
});
