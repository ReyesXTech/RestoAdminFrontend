import { test, expect } from './fixtures';

test('el selector de país del formulario de usuario filtra por nombre y código', async ({
  page,
}) => {
  await page.goto('/usuarios');
  await page.getByRole('button', { name: /nuevo usuario/i }).click();
  await expect(page.locator('.modal-content')).toBeVisible();

  const trigger = page.locator('.country-trigger');
  await expect(trigger).toContainText('Cuba (+53)');

  await trigger.click();
  await page.locator('.country-search').fill('mex');
  await expect(page.locator('.country-option')).toHaveCount(1);
  await page.locator('.country-option').first().click();
  await expect(trigger).toContainText('México (+52)');

  // Cerrar sin guardar
  await page.locator('.modal-content .close-btn').click();
  await expect(page.locator('.modal-content')).toHaveCount(0);
});
