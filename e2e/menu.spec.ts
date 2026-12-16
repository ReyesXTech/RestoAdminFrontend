import { test, expect } from './fixtures';

test('muestra el tooltip de las acciones y pausa/reactiva un producto', async ({ page }) => {
  await page.goto('/productos');

  const row = page.locator('tbody tr').first();
  await expect(row).toBeVisible();

  // Tooltip al pasar el ratón por "Duplicar" (con reintento por si la tabla se repinta).
  const duplicate = row.locator('.action-btn.duplicate');
  await expect(duplicate).toBeVisible();
  await expect(async () => {
    await page.mouse.move(0, 0);
    await duplicate.hover();
    await expect(page.locator('.global-tooltip.visible')).toHaveText('Duplicar', {
      timeout: 2000,
    });
  }).toPass({ timeout: 15_000 });
  await page.mouse.move(0, 0);

  // Pausar y volver a activar el mismo producto (sin dejar cambios)
  const badge = row.locator('.status-badge');
  const initial = (await badge.innerText()).trim();

  await badge.click();
  if (initial === 'ACTIVO') {
    await expect(page.locator('.toast').filter({ hasText: 'Producto pausado' })).toBeVisible();
    await expect(badge).toHaveText('AGOTADO');
    await badge.click();
    await expect(page.locator('.toast').filter({ hasText: 'Producto disponible' })).toBeVisible();
    await expect(badge).toHaveText('ACTIVO');
  } else {
    await expect(page.locator('.toast').filter({ hasText: 'Producto disponible' })).toBeVisible();
    await expect(badge).toHaveText('ACTIVO');
    await badge.click();
    await expect(page.locator('.toast').filter({ hasText: 'Producto pausado' })).toBeVisible();
    await expect(badge).toHaveText('AGOTADO');
  }
});
