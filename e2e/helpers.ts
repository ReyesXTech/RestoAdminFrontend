import { Page } from '@playwright/test';

/** Asegura que el menú lateral esté expandido (en escritorio) antes de usar sus botones. */
export async function ensureSidebarExpanded(page: Page): Promise<void> {
  const width = await page
    .locator('.sidebar')
    .evaluate((el) => el.getBoundingClientRect().width)
    .catch(() => 0);

  if (width < 50) {
    await page.locator('.sidebar-toggle-btn').click();
    await page.waitForFunction(
      () => (document.querySelector('.sidebar')?.getBoundingClientRect().width ?? 0) > 100,
    );
  }
}

/**
 * Hora de entrega válida para el backend: día de hoy en Cuba y futura.
 * Se usa 23:30 (hora de Cuba, vía Intl) para que sea futura aunque el reloj
 * del servidor tenga un desfase pequeño de zona horaria.
 */
export function cubaDeliveryTime(): string {
  const parts = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Havana',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).formatToParts(new Date());

  const get = (type: string) => parts.find((part) => part.type === type)?.value ?? '';
  const date = `${get('year')}-${get('month')}-${get('day')}`;
  const minutes = Number(get('hour')) * 60 + Number(get('minute'));
  const target = minutes >= 23 * 60 + 30 ? 23 * 60 + 55 : 23 * 60 + 30;
  const hh = String(Math.floor(target / 60)).padStart(2, '0');
  const mm = String(target % 60).padStart(2, '0');
  return `${date}T${hh}:${mm}`;
}
