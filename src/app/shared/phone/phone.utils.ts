import { AbstractControl, ValidationErrors } from '@angular/forms';
import {
  AsYouType,
  CountryCode,
  getCountries,
  getCountryCallingCode,
  isValidPhoneNumber,
  parsePhoneNumberFromString,
} from 'libphonenumber-js';

export type { CountryCode };

export interface PhoneCountry {
  iso: CountryCode;
  dial: string;
  name: string;
}

/** País por defecto cuando el número no trae código o no se puede interpretar. */
export const DEFAULT_PHONE_COUNTRY: CountryCode = 'CU';

const regionNames = (() => {
  try {
    return new Intl.DisplayNames(['es'], { type: 'region' });
  } catch {
    return null;
  }
})();

/** Todos los países del mundo con su código telefónico, ordenados por nombre. */
export const PHONE_COUNTRIES: PhoneCountry[] = getCountries()
  .map((iso) => ({
    iso,
    dial: `+${getCountryCallingCode(iso)}`,
    name: regionNames?.of(iso) ?? iso,
  }))
  .sort((a, b) => a.name.localeCompare(b.name, 'es'));

export function countryName(iso: CountryCode | null | undefined): string {
  if (!iso) return '';
  return PHONE_COUNTRIES.find((c) => c.iso === iso)?.name ?? iso;
}

/** Solo dígitos (para guardar/validar). */
export function digitsOnly(value: string | null | undefined): string {
  return (value ?? '').replace(/\D/g, '');
}

/**
 * Separa un teléfono guardado (E.164, p. ej. "+18095551234") en país y número
 * nacional. Si no se puede interpretar, deja solo los dígitos con el país por defecto.
 */
export function parseStoredPhone(
  value: string | null | undefined,
  fallback: CountryCode = DEFAULT_PHONE_COUNTRY,
): { countryIso: CountryCode; nationalNumber: string } {
  const raw = (value ?? '').trim();
  if (!raw) return { countryIso: fallback, nationalNumber: '' };

  const parsed = parsePhoneNumberFromString(raw, fallback);
  if (parsed) {
    return {
      countryIso: parsed.country ?? fallback,
      nationalNumber: parsed.nationalNumber,
    };
  }

  return { countryIso: fallback, nationalNumber: digitsOnly(raw) };
}

/** Valida el número con la metadata de libphonenumber (Google). */
export function isValidPhone(
  countryIso: CountryCode | null | undefined,
  nationalNumber: string | null | undefined,
): boolean {
  const digits = digitsOnly(nationalNumber);
  if (!countryIso || !digits) return false;

  // Cuba: el backend solo acepta móviles cubanos (prefijo 5 o 6, 8 dígitos).
  if (countryIso === 'CU') return /^[56]\d{7}$/.test(digits);

  return isValidPhoneNumber(digits, countryIso);
}

/** Número en formato E.164 ("+18095551234"), que es lo que espera el backend. */
export function toE164(
  countryIso: CountryCode | null | undefined,
  nationalNumber: string | null | undefined,
): string {
  const iso = countryIso ?? DEFAULT_PHONE_COUNTRY;
  const digits = digitsOnly(nationalNumber);
  if (!digits) return '';

  const parsed = parsePhoneNumberFromString(digits, iso);
  if (parsed) return parsed.number;

  return `+${getCountryCallingCode(iso)}${digits}`;
}

/** Vista legible mientras se escribe (solo para mostrar). */
export function formatNationalPhone(
  countryIso: CountryCode | null | undefined,
  nationalNumber: string | null | undefined,
): string {
  const digits = digitsOnly(nationalNumber);
  if (!countryIso || !digits) return '';
  return new AsYouType(countryIso).input(digits);
}

/** Número internacional legible, p. ej. "+53 5123 4567". */
export function formatInternationalPhone(
  countryIso: CountryCode | null | undefined,
  nationalNumber: string | null | undefined,
): string {
  const digits = digitsOnly(nationalNumber);
  if (!countryIso || !digits) return '';
  const parsed = parsePhoneNumberFromString(digits, countryIso);
  return parsed ? parsed.formatInternational() : '';
}

/**
 * Validador para un FormGroup que contenga `phoneCountryIso` y
 * `phoneNationalNumber`. Marca el grupo con `{ phone: true }` si no es válido.
 */
export function phoneGroupValidator(group: AbstractControl): ValidationErrors | null {
  const iso = group.get('phoneCountryIso')?.value as CountryCode | null;
  const national = group.get('phoneNationalNumber')?.value as string | null;
  if (!national) return null;
  return isValidPhone(iso, national) ? null : { phone: true };
}
