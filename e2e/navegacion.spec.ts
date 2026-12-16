import { test, expect } from './fixtures';
import { ensureSidebarExpanded } from './helpers';

test('la navegación lateral lleva a todas las secciones con su título', async ({ page }) => {
  await page.goto('/pedidos');
  await ensureSidebarExpanded(page);
  const nav = page.locator('.sidebar-nav');

  await nav.getByRole('link', { name: 'Resumen', exact: true }).click();
  await expect(page).toHaveURL(/\/resumen$/);
  await expect(page.locator('h1').first()).toContainText('Resumen');

  await nav.getByRole('link', { name: 'Pedidos Cancelados', exact: true }).click();
  await expect(page).toHaveURL(/\/cancelados$/);
  await expect(page.locator('h1').first()).toContainText('Pedidos Cancelados');

  await nav.getByRole('link', { name: 'Historial', exact: true }).click();
  await expect(page).toHaveURL(/\/historial$/);
  await expect(page.locator('h1').first()).toContainText('Historial');

  await nav.getByRole('link', { name: 'Clientes', exact: true }).click();
  await expect(page).toHaveURL(/\/clientes$/);
  await expect(page.locator('h1').first()).toContainText('Clientes');

  await nav.getByRole('link', { name: 'Productos', exact: true }).click();
  await expect(page).toHaveURL(/\/productos$/);
  await expect(page.locator('h1').first()).toContainText('Productos');

  await nav.getByRole('link', { name: 'Ayuda', exact: true }).click();
  await expect(page).toHaveURL(/\/ayuda$/);
  await expect(page.locator('h1').first()).toContainText('Ayuda');

  // Administración → Usuarios (solo administradores)
  await nav.getByRole('button', { name: 'Administración' }).click();
  await nav.getByRole('link', { name: 'Usuarios', exact: true }).click();
  await expect(page).toHaveURL(/\/usuarios$/);
  await expect(page.locator('h1').first()).toContainText('Usuarios');
});

test('Ajustes muestra sus secciones y "Conectar WhatsApp" abre el panel de WhatsApp', async ({
  page,
}) => {
  await page.goto('/pedidos');
  await ensureSidebarExpanded(page);

  await page.getByRole('button', { name: 'Ajustes', exact: true }).click();
  const modal = page.locator('.settings-modal');
  await expect(modal).toBeVisible();

  const text = (await modal.innerText()).toLowerCase();
  expect(text).toContain('apariencia');
  expect(text).toContain('perfil del restaurante');
  expect(text).toContain('whatsapp');

  await modal.getByRole('button', { name: /conectar whatsapp/i }).click();
  await expect(page).toHaveURL(/\/whatsapp$/);
  await expect(page.locator('h1').first()).toContainText('WhatsApp');
});
