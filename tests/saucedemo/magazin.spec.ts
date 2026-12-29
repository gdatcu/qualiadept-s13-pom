import { test, expect } from '@playwright/test';
import { LoginPage } from '../pages/saucedemo/LoginPage';

test.describe('SauceDemo – page objects înlănțuite', () => {
  let login: LoginPage;

  test.beforeEach(async ({ page }) => {
    login = new LoginPage(page);
    await login.goto();
  });

  test('utilizatorul standard ajunge în inventar', async () => {
    const inventar = await login.login();
    await expect(inventar.product('Sauce Labs Backpack')).toBeVisible();
  });

  test('utilizatorul blocat vede mesajul de eroare', async () => {
    await login.submit('locked_out_user');
    await expect(login.errorMessage).toBeVisible();
  });

  test('produsul adăugat își schimbă butonul în Remove', async () => {
    const inventar = await login.login();
    await inventar.addToCart('Sauce Labs Backpack');

    await expect(inventar.removeButton('Sauce Labs Backpack')).toBeVisible();
    await expect(inventar.cartBadge).toHaveText('1');
  });

  test('două produse în coș arată insigna 2', async () => {
    const inventar = await login.login();
    await inventar.addToCart('Sauce Labs Backpack');
    await inventar.addToCart('Sauce Labs Bike Light');

    await expect(inventar.cartBadge).toHaveText('2');
  });

  test('sortarea după preț crescător începe cu 7.99', async () => {
    const inventar = await login.login();
    await inventar.sortBy('Price (low to high)');

    await expect(inventar.firstItem).toContainText('$7.99');
  });
});
