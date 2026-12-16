import { test, expect } from './fixtures';
import { cubaDeliveryTime, ensureSidebarExpanded } from './helpers';

test('valida teléfonos inválidos, edita el teléfono de un pedido y "Volver" no cancela', async ({
  page,
}) => {
  await page.goto('/pedidos');
  await ensureSidebarExpanded(page);

  // 1) Teléfono inválido: aviso y botón de crear deshabilitado
  await page.getByRole('button', { name: /nuevo pedido/i }).click();
  await expect(page.locator('.modal-content')).toBeVisible();

  await page.locator('.country-trigger').click();
  await page.locator('.country-search').fill('cuba');
  await page.locator('.country-option').first().click();
  await page.fill('#phoneNational', '12345');
  await page.locator('#phoneNational').blur();
  await expect(page.locator('.phone-hint')).toContainText('Número inválido para Cuba');
  await expect(page.getByRole('button', { name: /crear pedido/i })).toBeDisabled();
  await page.getByRole('button', { name: 'Cancelar', exact: true }).click();
  await expect(page.locator('.modal-content')).toHaveCount(0);

  // 2) Crear un pedido de prueba con teléfono de España
  const client = `ZZ E2E Extra ${Date.now()}`;
  await page.getByRole('button', { name: /nuevo pedido/i }).click();
  await page.fill('#clientName', client);
  await page.locator('.country-trigger').click();
  await page.locator('.country-search').fill('espa');
  await page.locator('.country-option').first().click();
  await page.fill('#phoneNational', '612345678');
  await page.locator('#phoneNational').blur();
  await page.fill('#city', 'La Habana');
  await page.fill('#municipality', 'Plaza');
  await page.fill('#street', 'Calle 1 e/ A y B');
  await page.fill('#deliveryTime', cubaDeliveryTime());
  await page.locator('.combobox-input').first().click();
  await page.locator('.combobox-option').first().click();
  await page.getByRole('button', { name: /crear pedido/i }).click();
  await expect(page.locator('.toast').filter({ hasText: 'Pedido creado exitosamente' })).toBeVisible();

  const card = page
    .locator('app-order-list[type="pendientes"] app-order-card', { hasText: client })
    .first();
  await expect(card).toBeVisible();

  // 3) Editar: el teléfono aparece precargado y se cambia a México
  await card.locator('.action-btn.edit').click();
  const editModal = page.locator('app-edit-order-modal');
  await expect(editModal.locator('.modal-content')).toBeVisible();
  await expect(editModal.locator('.country-trigger')).toContainText('España (+34)');
  await expect(editModal.locator('#phoneNationalNumber')).toHaveValue('612345678');

  await editModal.locator('.country-trigger').click();
  await editModal.locator('.country-search').fill('mex');
  await editModal.locator('.country-option').first().click();
  await editModal.locator('#phoneNationalNumber').fill('5512345678');
  await editModal.locator('#phoneNationalNumber').blur();
  await page.getByRole('button', { name: /guardar cambios/i }).click();
  await expect(page.locator('.toast').filter({ hasText: 'Pedido actualizado exitosamente' })).toBeVisible();
  await expect(editModal).toHaveCount(0);

  // 4) Al reabrirlo, el teléfono quedó guardado con México
  await card.locator('.action-btn.edit').click();
  await expect(editModal.locator('.country-trigger')).toContainText('México (+52)');
  await expect(editModal.locator('#phoneNationalNumber')).toHaveValue('5512345678');
  await editModal.locator('.btn-secondary').click();
  await expect(editModal).toHaveCount(0);

  // 5) Cancelar: "Volver" cierra el modal sin cancelar el pedido
  await card.locator('.action-btn.cancel').click();
  await expect(page.locator('.cancel-modal')).toBeVisible();
  await page.getByRole('button', { name: 'Volver', exact: true }).click();
  await expect(page.locator('.cancel-modal')).toHaveCount(0);
  await expect(card).toBeVisible();
});
