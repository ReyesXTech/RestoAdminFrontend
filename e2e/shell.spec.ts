import { test, expect } from './fixtures';
import { ensureSidebarExpanded } from './helpers';

test.describe('Interfaz general', () => {
  test('tema oscuro por defecto, cambia a claro y persiste al recargar', async ({ page }) => {
    await page.goto('/pedidos');
    await ensureSidebarExpanded(page);
    const ajustes = page.getByRole('button', { name: 'Ajustes', exact: true });

    // Normalizar a oscuro (puede venir de otra prueba).
    await ajustes.click();
    await expect(page.locator('.settings-modal')).toBeVisible();
    await page.getByRole('button', { name: 'Oscuro', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.keyboard.press('Escape');
    await expect(page.locator('.settings-modal')).toHaveCount(0);

    await ajustes.click();
    await page.getByRole('button', { name: 'Claro', exact: true }).click();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'dark');

    await page.reload();
    await expect(page.locator('html')).not.toHaveAttribute('data-theme', 'dark');

    // Devolver el tema oscuro (predeterminado) al terminar.
    await ensureSidebarExpanded(page);
    await ajustes.click();
    await page.getByRole('button', { name: 'Oscuro', exact: true }).click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
    await page.keyboard.press('Escape');
  });

  test('el menú lateral se recoge, persiste al recargar y se vuelve a expandir', async ({ page }) => {
    await page.goto('/pedidos');
    await ensureSidebarExpanded(page);

    const width = () => page.locator('.sidebar').evaluate((el) => el.getBoundingClientRect().width);
    expect(await width()).toBeGreaterThan(100);

    await page.locator('.sidebar-toggle-btn').click();
    await expect.poll(width).toBeLessThan(5);

    await page.reload();
    await expect.poll(width).toBeLessThan(5);

    await page.locator('.sidebar-toggle-btn').click();
    await expect.poll(width).toBeGreaterThan(100);
  });

  test('Ajustes no muestra tooltip al abrir; sí al pasar el ratón', async ({ page }) => {
    await page.goto('/pedidos');
    await ensureSidebarExpanded(page);

    await page.getByRole('button', { name: 'Ajustes', exact: true }).click();
    await expect(page.locator('.settings-modal')).toBeVisible();
    await expect(page.locator('.global-tooltip.visible')).toHaveCount(0);

    await page.locator('.modal-close').hover();
    await expect(page.locator('.global-tooltip.visible')).toHaveText('Cerrar ajustes');

    await page.keyboard.press('Escape');
    await expect(page.locator('.settings-modal')).toHaveCount(0);
  });
});
