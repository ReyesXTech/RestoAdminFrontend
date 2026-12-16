import { test, expect } from './fixtures';

test('el panel de WhatsApp carga sin toast y pide confirmación antes de desconectar', async ({
  page,
}) => {
  await page.goto('/whatsapp');
  await expect(page.locator('h2').first()).toBeVisible();
  await expect(page.locator('.status-pill').first()).toBeVisible();

  // Esperar a que se cierren toasts de acciones anteriores y a un ciclo de sondeo:
  // al entrar estando conectado no debe saltar la toast.
  await expect(page.locator('.toast')).toHaveCount(0, { timeout: 6000 });
  await page.waitForTimeout(3500);
  await expect(page.locator('.toast')).toHaveCount(0);

  const disconnect = page.getByRole('button', { name: 'Desconectar', exact: true });
  if ((await disconnect.count()) > 0) {
    await disconnect.click();
    await expect(page.locator('.confirm-card')).toBeVisible();
    await expect(page.locator('.confirm-card')).toContainText('Desconectar WhatsApp');

    // Cancelar deja el número conectado.
    await page.locator('.confirm-card').getByRole('button', { name: 'Cancelar', exact: true }).click();
    await expect(page.locator('.confirm-card')).toHaveCount(0);
    await expect(disconnect).toBeVisible();
  }
});
