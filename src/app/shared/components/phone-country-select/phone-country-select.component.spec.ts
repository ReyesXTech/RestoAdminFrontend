import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { PhoneCountrySelectComponent } from './phone-country-select.component';

describe('PhoneCountrySelectComponent', () => {
  let fixture: ComponentFixture<PhoneCountrySelectComponent>;
  let component: PhoneCountrySelectComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [PhoneCountrySelectComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(PhoneCountrySelectComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('muestra Cuba (+53) por defecto', () => {
    expect(component.triggerLabel()).toBe('Cuba (+53)');
    expect(fixture.nativeElement.querySelector('.country-trigger')?.textContent).toContain(
      'Cuba (+53)',
    );
  });

  it('filtra por nombre sin importar acentos ni mayúsculas', () => {
    component.query.set('mexico');
    expect(component.filtered().map((c) => c.iso)).toEqual(['MX']);

    component.query.set('ESPA');
    expect(component.filtered().map((c) => c.iso)).toEqual(['ES']);

    component.query.set('japon');
    expect(component.filtered().map((c) => c.iso)).toEqual(['JP']);
  });

  it('filtra por código telefónico', () => {
    component.query.set('34');
    expect(component.filtered().map((c) => c.iso)).toContain('ES');

    component.query.set('+1');
    expect(component.filtered().length).toBeGreaterThan(5);
    expect(component.filtered().every((c) => c.dial === '+1')).toBe(true);

    component.query.set('53');
    expect(component.filtered().map((c) => c.iso)).toContain('CU');
  });

  it('no muestra resultados cuando nada coincide', () => {
    component.query.set('zzzzz');
    expect(component.filtered()).toHaveLength(0);
  });

  it('al elegir un país notifica el cambio y cierra el panel', () => {
    let selected: string | undefined;
    component.registerOnChange((value) => (selected = value));

    const spain = component.countries.find((c) => c.iso === 'ES')!;
    component.select(spain);

    expect(selected).toBe('ES');
    expect(component.triggerLabel()).toBe('España (+34)');
    expect(component.open()).toBe(false);
  });

  it('abre el panel con el botón y lo cierra con Escape', async () => {
    fixture.nativeElement.querySelector('.country-trigger').click();
    fixture.detectChanges();

    expect(component.open()).toBe(true);
    expect(fixture.nativeElement.querySelector('.country-panel')).not.toBeNull();

    await new Promise((resolve) => setTimeout(resolve, 0));
    const search: HTMLInputElement = fixture.nativeElement.querySelector('.country-search');
    expect(document.activeElement).toBe(search);

    search.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    fixture.detectChanges();

    expect(component.open()).toBe(false);
    expect(fixture.nativeElement.querySelector('.country-panel')).toBeNull();
  });

  it('se cierra al hacer clic fuera', () => {
    component.toggle();
    fixture.detectChanges();
    expect(component.open()).toBe(true);

    document.body.dispatchEvent(new Event('pointerdown', { bubbles: true }));
    fixture.detectChanges();

    expect(component.open()).toBe(false);
  });
});
