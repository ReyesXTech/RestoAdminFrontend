import { test as base, expect, BrowserContext, Page } from '@playwright/test';

const ADMIN_PASSWORD = process.env['E2E_ADMIN_PASSWORD'] ?? 'Admin123!';

/**
 * Contexto compartido por todo el worker: se inicia sesión una sola vez (con
 * la UI real) y las pruebas reutilizan la sesión. Así las cookies rotativas
 * (el refresh token cambia en cada recarga) se mantienen entre pruebas.
 */
export const test = base.extend<{ page: Page }, { sharedContext: BrowserContext }>({
  sharedContext: [
    async ({ browser }, use) => {
      const context = await browser.newContext();
      const page = await context.newPage();
      await page.goto('/login');
      await page.fill('#identifier', 'admin');
      await page.fill('#password', ADMIN_PASSWORD);
      await page.getByRole('button', { name: /acceder al panel/i }).click();
      await page.waitForURL('**/pedidos');
      await page.close();
      await use(context);
      await context.close();
    },
    { scope: 'worker' },
  ],
  page: async ({ sharedContext }, use) => {
    const page = await sharedContext.newPage();
    await use(page);
    await page.close();
  },
});

export { expect };
