import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    TestBed.configureTestingModule({});
  });

  afterEach(() => {
    TestBed.resetTestingModule();
  });

  it('usa oscuro por defecto', () => {
    const service = TestBed.inject(ThemeService);

    expect(service.currentTheme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
  });

  it('aplica y guarda el tema claro', () => {
    const service = TestBed.inject(ThemeService);

    service.setTheme('light');

    expect(service.currentTheme()).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBeNull();
    expect(localStorage.getItem('dashboard-theme')).toBe('light');
  });

  it('recuerda el tema guardado al arrancar', () => {
    localStorage.setItem('dashboard-theme', 'light');

    const service = TestBed.inject(ThemeService);

    expect(service.currentTheme()).toBe('light');
    expect(document.documentElement.getAttribute('data-theme')).toBeNull();
  });

  it('si el valor guardado no es válido usa oscuro', () => {
    localStorage.setItem('dashboard-theme', 'rojo');

    const service = TestBed.inject(ThemeService);

    expect(service.currentTheme()).toBe('dark');
  });

  it('alterna entre claro y oscuro', () => {
    const service = TestBed.inject(ThemeService);

    service.toggleTheme();
    expect(service.currentTheme()).toBe('light');

    service.toggleTheme();
    expect(service.currentTheme()).toBe('dark');
  });
});
