import { test, expect } from '@playwright/test';

test('el login rechaza credenciales incorrectas y acepta las correctas', async ({ browser }) => {
  // Contexto propio (sin sesión) para probar el login de verdad.
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto('/login');
  await page.fill('#identifier', 'admin');
  await page.fill('#password', 'clave-incorrecta');
  await page.getByRole('button', { name: /acceder al panel/i }).click();
  await expect(page.locator('.error-message')).toContainText('Credenciales incorrectas');
  await expect(page).toHaveURL(/\/login/);

  await page.fill('#password', process.env['E2E_ADMIN_PASSWORD'] ?? 'Admin123!');
  await page.getByRole('button', { name: /acceder al panel/i }).click();
  await expect(page).toHaveURL(/\/pedidos/);

  await context.close();
});
