import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  const promo = page.getByRole('button', { name: 'Nu, mulțumesc' });
  await page.addLocatorHandler(promo, async (buton) => {
    await buton.click();
  });
  await page.goto('/');
  await expect(page.getByRole('listitem')).toHaveCount(5);
});

test('adaugă un task cu prioritate Ridicată', async ({ page }) => {
  const nume = `Export CSV ${Date.now()}`;
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const prioritate = page.getByLabel('Prioritate', { exact: true });
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const randuri = page.getByRole('listitem');
  const rand = randuri.filter({ hasText: nume });

  await input.fill(nume);
  await prioritate.selectOption('high');
  await salveaza.click();

  await expect(randuri).toHaveCount(6);
  await expect(rand).toContainText('Ridicată');
  await expect(input).toHaveValue('');
});

test('finalizează un task nou adăugat', async ({ page }) => {
  const nume = `Raport lunar ${Date.now()}`;
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const rand = page.getByRole('listitem').filter({ hasText: nume });

  await input.fill(nume);
  await salveaza.click();
  await rand.getByRole('checkbox').check();

  await expect(rand.getByRole('checkbox')).toBeChecked();
  await expect(rand.getByText(nume)).toHaveClass(/completed/);
});

test('șterge un task nou adăugat', async ({ page }) => {
  const nume = `Task temporar ${Date.now()}`;
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const randuri = page.getByRole('listitem');
  const rand = randuri.filter({ hasText: nume });

  await input.fill(nume);
  await salveaza.click();
  await expect(randuri).toHaveCount(6);
  await rand.getByRole('button', { name: 'Șterge' }).click();

  await expect(rand).toHaveCount(0);
  await expect(randuri).toHaveCount(5);
});

test('golirea câmpului afișează mesajul de eroare', async ({ page }) => {
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const eroare = page.getByText('Numele task-ului nu poate fi gol!');

  await input.fill('A');
  await input.clear();
  await expect(eroare).toBeVisible();
  await expect(salveaza).toBeDisabled();
});

test('locatorul este o rețetă, nu un element găsit', async ({ page }) => {
  const nume = `Locator leneș ${Date.now()}`;
  const input = page.getByPlaceholder('ex: Testare validare login...');
  const salveaza = page.getByRole('button', {
    name: 'Salvează',
    exact: true,
  });
  const rand = page.getByRole('listitem').filter({ hasText: nume });

  // Rețeta e creată, dar rândul nu există încă
  await expect(rand).toHaveCount(0);

  await input.fill(nume);
  await salveaza.click();

  // Aceeași rețetă găsește acum rândul nou
  await expect(rand).toBeVisible();
  await expect(rand).toContainText('Medie');
});
