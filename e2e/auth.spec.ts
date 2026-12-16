import { test, expect } from '@playwright/test';

const ADMIN_IDENTIFIER =
  process.env['E2E_ADMIN_IDENTIFIER'] ?? 'rafa.ale.reyes.trabajo@gmail.com';

test('el login rechaza credenciales incorrectas, acepta las correctas y el logout cierra la sesión', async ({
  browser,
}) => {
  // Contexto propio (sin sesión) para probar el login de verdad.
  const context = await browser.newContext();
  const page = await context.newPage();

  await page.goto('/login');
  await page.fill('#identifier', ADMIN_IDENTIFIER);
  await page.fill('#password', 'clave-incorrecta');
  await page.getByRole('button', { name: /acceder al panel/i }).click();
  await expect(page.locator('.error-message')).toContainText('Credenciales incorrectas');
  await expect(page).toHaveURL(/\/login/);

  await page.fill('#password', process.env['E2E_ADMIN_PASSWORD'] ?? 'Admin123!');
  await page.getByRole('button', { name: /acceder al panel/i }).click();
  await expect(page).toHaveURL(/\/pedidos/);

  // Cerrar sesión vuelve al login...
  await page.locator('.logout-btn').click();
  await expect(page).toHaveURL(/\/login/);

  // ...y una ruta protegida ya no deja entrar sin sesión.
  await page.goto('/pedidos');
  await expect(page).toHaveURL(/\/login/);

  await context.close();
});
