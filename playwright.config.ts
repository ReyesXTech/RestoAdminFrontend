import { defineConfig, devices } from '@playwright/test';

/**
 * Pruebas E2E (flujos completos en un navegador real).
 *
 * Necesitan la app levantada (por ejemplo con `docker compose up -d backend
 * frontend` en el repo Platform) en http://localhost:4200 (o E2E_BASE_URL).
 * Se ejecutan en serie porque comparten la misma base de datos.
 */
export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  expect: { timeout: 10_000 },
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    baseURL: process.env['E2E_BASE_URL'] ?? 'http://localhost:4200',
    locale: 'es-ES',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
    video: 'off',
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
  ],
});
