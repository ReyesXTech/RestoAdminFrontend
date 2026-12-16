import { describe, expect, it } from 'vitest';
import {
  DEFAULT_PHONE_COUNTRY,
  PHONE_COUNTRIES,
  formatInternationalPhone,
  isValidPhone,
  parseStoredPhone,
  toE164,
} from './phone.utils';

describe('phone.utils', () => {
  it('lista los países del mundo ordenados por nombre en español con su código', () => {
    expect(PHONE_COUNTRIES.length).toBeGreaterThan(200);

    const names = PHONE_COUNTRIES.map((country) => country.name);
    expect(names).toEqual([...names].sort((a, b) => a.localeCompare(b, 'es')));

    expect(PHONE_COUNTRIES.find((c) => c.iso === 'CU')?.dial).toBe('+53');
    expect(PHONE_COUNTRIES.find((c) => c.iso === 'ES')?.dial).toBe('+34');
    expect(PHONE_COUNTRIES.find((c) => c.iso === 'US')?.dial).toBe('+1');
  });

  it('usa Cuba como país por defecto', () => {
    expect(DEFAULT_PHONE_COUNTRY).toBe('CU');
  });

  it('separa un teléfono guardado en E.164 en país y número nacional', () => {
    expect(parseStoredPhone('+34612345678')).toEqual({
      countryIso: 'ES',
      nationalNumber: '612345678',
    });
    expect(parseStoredPhone('+12025550123')).toEqual({
      countryIso: 'US',
      nationalNumber: '2025550123',
    });
    expect(parseStoredPhone('+5351234567')).toEqual({
      countryIso: 'CU',
      nationalNumber: '51234567',
    });
  });

  it('devuelve el país por defecto cuando no hay teléfono', () => {
    expect(parseStoredPhone('')).toEqual({ countryIso: 'CU', nationalNumber: '' });
    expect(parseStoredPhone(null)).toEqual({ countryIso: 'CU', nationalNumber: '' });
  });

  it('valida números de cualquier país con libphonenumber', () => {
    expect(isValidPhone('US', '2025550123')).toBe(true);
    expect(isValidPhone('ES', '612345678')).toBe(true);
    expect(isValidPhone('JP', '9012345678')).toBe(true);
    expect(isValidPhone('DE', '15123456789')).toBe(true);
    expect(isValidPhone('GB', '7400123456')).toBe(true);
    expect(isValidPhone('US', '12345')).toBe(false);
    expect(isValidPhone('ES', '')).toBe(false);
    expect(isValidPhone(null, '2025550123')).toBe(false);
  });

  it('en Cuba solo acepta móviles 5/6 de 8 dígitos (igual que el backend)', () => {
    expect(isValidPhone('CU', '51234567')).toBe(true);
    expect(isValidPhone('CU', '61234567')).toBe(true);
    expect(isValidPhone('CU', '71234567')).toBe(false);
    expect(isValidPhone('CU', '12345')).toBe(false);
  });

  it('construye el E.164 que espera el backend', () => {
    expect(toE164('US', '2025550123')).toBe('+12025550123');
    expect(toE164('ES', '612345678')).toBe('+34612345678');
    expect(toE164('CU', '51234567')).toBe('+5351234567');
    expect(toE164('CU', '')).toBe('');
  });

  it('formatea el número internacional para mostrarlo', () => {
    expect(formatInternationalPhone('US', '2025550123')).toBe('+1 202 555 0123');
    expect(formatInternationalPhone('ES', '612345678')).toBe('+34 612 34 56 78');
    expect(formatInternationalPhone('JP', '9012345678')).toBe('+81 90 1234 5678');
    expect(formatInternationalPhone('CU', '')).toBe('');
  });
});
