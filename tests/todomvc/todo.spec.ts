import { test, expect } from '@playwright/test';
import { TodoPage } from '../pages/todomvc/TodoPage';

test.describe('TodoMVC – page object', () => {
  let todo: TodoPage;
  const lapte = 'Cumpără lapte';
  const facturi = 'Plătește facturile';

  test.beforeEach(async ({ page }) => {
    todo = new TodoPage(page);
    await todo.goto();
  });

  test('două task-uri noi apar în listă și în contor', async () => {
    await todo.addTodos(lapte, facturi);

    await expect(todo.items).toHaveCount(2);
    await expect(todo.counter).toContainText('2');
  });

  test('bifarea marchează rândul ca finalizat', async () => {
    await todo.addTodo(lapte);
    await todo.toggleTodo(lapte);

    await expect(todo.todoItem(lapte)).toHaveClass(/completed/);
  });

  test('filtrul Active arată doar task-urile deschise', async () => {
    await todo.addTodos(lapte, facturi);
    await todo.toggleTodo(lapte);
    await todo.filterBy('Active');

    await expect(todo.items).toHaveCount(1);
    await expect(todo.todoItem(facturi)).toBeVisible();
  });

  test('Clear completed elimină task-urile bifate', async () => {
    await todo.addTodos(lapte, facturi);
    await todo.toggleTodo(lapte);
    await todo.clearCompleted();

    await expect(todo.todoItem(lapte)).toHaveCount(0);
    await expect(todo.items).toHaveCount(1);
  });

  test('Mark all as complete bifează toate task-urile', async () => {
    await todo.addTodos(lapte, facturi);
    await todo.completeAll();

    await expect(todo.todoItem(lapte)).toHaveClass(/completed/);
    await expect(todo.todoItem(facturi)).toHaveClass(/completed/);
  });
});
