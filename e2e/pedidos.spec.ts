import { test, expect } from './fixtures';
import { cubaDeliveryTime, ensureSidebarExpanded } from './helpers';

// Nombre único por ejecución: si quedara un pedido de una corrida anterior,
// no interfiere con esta prueba.
const CLIENT = `ZZ E2E Pedido ${Date.now()}`;

test.describe.configure({ mode: 'serial' });

test('crea un pedido con teléfono de España y recorre el flujo completo hasta restaurarlo', async ({
  page,
}) => {
  await page.goto('/pedidos');
  await ensureSidebarExpanded(page);

  await page.getByRole('button', { name: /nuevo pedido/i }).click();
  await expect(page.locator('.modal-content')).toBeVisible();

  await page.fill('#clientName', CLIENT);

  // Selector de país con búsqueda
  await page.locator('.country-trigger').click();
  await page.locator('.country-search').fill('espa');
  await expect(page.locator('.country-option')).toHaveCount(1);
  await page.locator('.country-option').first().click();
  await expect(page.locator('.country-trigger')).toContainText('España (+34)');

  await page.fill('#phoneNational', '612345678');
  await page.locator('#phoneNational').blur();
  await expect(page.locator('.phone-hint')).toContainText('Se guardará como +34 612 34 56 78');

  await page.fill('#city', 'La Habana');
  await page.fill('#municipality', 'Plaza');
  await page.fill('#street', 'Calle 1 e/ A y B');
  await page.fill('#deliveryTime', cubaDeliveryTime());

  // Producto (combobox con búsqueda)
  await page.locator('.combobox-input').first().click();
  await page.locator('.combobox-option').first().click();

  await page.getByRole('button', { name: /crear pedido/i }).click();
  await expect(page.locator('.toast').filter({ hasText: 'Pedido creado exitosamente' })).toBeVisible();
  await expect(page.locator('.modal-content')).toHaveCount(0);

  // Aparece en Pendientes
  const pendingCard = page
    .locator('app-order-list[type="pendientes"] app-order-card', { hasText: CLIENT })
    .first();
  await expect(pendingCard).toBeVisible();

  // Marcar como listo
  await pendingCard.locator('.action-btn.mark-ready').click();
  await expect(page.locator('.toast').filter({ hasText: 'Pedido marcado como listo' })).toBeVisible();

  const readyCard = page
    .locator('app-order-list[type="listos"] app-order-card', { hasText: CLIENT })
    .first();
  await expect(readyCard).toBeVisible();

  // Restaurar a pendiente desde Listos
  await readyCard.locator('.action-btn.restore').click();
  await expect(
    page.locator('.toast').filter({ hasText: 'Pedido restaurado a pendiente' }),
  ).toBeVisible();
  await expect(
    page.locator('app-order-list[type="pendientes"] app-order-card', { hasText: CLIENT }).first(),
  ).toBeVisible();

  // Cancelar pidiendo motivo
  await pendingCard.locator('.action-btn.cancel').click();
  await expect(page.locator('.cancel-modal')).toBeVisible();
  await expect(page.locator('.cancel-modal')).toContainText(CLIENT);
  await page.fill('#cancelReason', 'Prueba E2E');
  await page.getByRole('button', { name: /sí, cancelar pedido/i }).click();
  await expect(
    page.locator('.toast').filter({ hasText: 'Pedido cancelado exitosamente' }),
  ).toBeVisible();
  await expect(
    page.locator('app-order-list[type="pendientes"] app-order-card', { hasText: CLIENT }),
  ).toHaveCount(0);

  // En Cancelados: pedido de hoy => tiene botón de restaurar
  await page.goto('/cancelados');
  const row = page.locator('tbody tr', { hasText: CLIENT }).first();
  await expect(row).toBeVisible();
  await expect(row.locator('.restore-btn')).toBeVisible();

  // Confirmación: cancelar no restaura nada
  await row.locator('.restore-btn').click();
  await expect(page.locator('.confirm-card')).toBeVisible();
  await expect(page.locator('.confirm-card')).toContainText('¿Restaurar pedido?');
  await page.locator('.confirm-card').getByRole('button', { name: 'Cancelar', exact: true }).click();
  await expect(page.locator('.confirm-card')).toHaveCount(0);
  await expect(row).toBeVisible();

  // Restaurar de verdad
  await row.locator('.restore-btn').click();
  await page.locator('.confirm-card').getByRole('button', { name: 'Sí, restaurar' }).click();
  await expect(
    page.locator('.toast').filter({ hasText: 'Pedido restaurado a pendiente' }),
  ).toBeVisible();
  await expect(page.locator('tbody tr', { hasText: CLIENT })).toHaveCount(0);

  // Vuelve a Pendientes
  await page.goto('/pedidos');
  await ensureSidebarExpanded(page);
  await expect(
    page.locator('app-order-list[type="pendientes"] app-order-card', { hasText: CLIENT }).first(),
  ).toBeVisible();

  // El tooltip no queda pegado al cambiar de página
  await page.goto('/historial');
  await expect(page.locator('.global-tooltip.visible')).toHaveCount(0);
});
