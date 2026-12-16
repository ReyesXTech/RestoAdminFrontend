import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ResetPasswordComponent } from './reset-password.component';
import { DataService } from '../../services/data.service';

describe('ResetPasswordComponent', () => {
  let fixture: ComponentFixture<ResetPasswordComponent>;
  let component: ResetPasswordComponent;
  let data: { resetPassword: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    data = { resetPassword: vi.fn().mockResolvedValue(true) };

    await TestBed.configureTestingModule({
      imports: [ResetPasswordComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap({ token: 'token-prueba' }) } },
        },
        { provide: DataService, useValue: data },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ResetPasswordComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('acepta Admin123! (9 caracteres) como contraseña válida', () => {
    component.newPassword = 'Admin123!';
    component.confirmPassword = 'Admin123!';

    expect(component.isValid).toBe(true);
  });

  it('rechaza contraseñas de menos de 8 caracteres o sin números', () => {
    component.newPassword = 'Abc123';
    component.confirmPassword = 'Abc123';
    expect(component.isValid).toBe(false);

    component.newPassword = 'Abcdefgh';
    component.confirmPassword = 'Abcdefgh';
    expect(component.isValid).toBe(false);
  });

  it('rechaza si las contraseñas no coinciden', () => {
    component.newPassword = 'Admin123!';
    component.confirmPassword = 'Admin123?';

    expect(component.isValid).toBe(false);
  });

  it('el ojo muestra y oculta la contraseña', () => {
    const input: HTMLInputElement = fixture.nativeElement.querySelector('#newPassword');
    expect(input.type).toBe('password');

    fixture.nativeElement.querySelector('[data-toggle="new-password"]').click();
    fixture.detectChanges();
    expect(input.type).toBe('text');

    fixture.nativeElement.querySelector('[data-toggle="new-password"]').click();
    fixture.detectChanges();
    expect(input.type).toBe('password');
  });

  it('habilita el botón cuando la contraseña cumple las reglas', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.submit-btn');
    expect(button.disabled).toBe(true);

    component.newPassword = 'Admin123!';
    component.confirmPassword = 'Admin123!';
    fixture.detectChanges();

    expect(button.disabled).toBe(false);
  });

  it('la checklist bajo los campos explica qué falta y se completa en vivo', async () => {
    const items = () =>
      Array.from(
        fixture.nativeElement.querySelectorAll('.password-rules li') as NodeListOf<HTMLElement>,
      );
    const newPass: HTMLInputElement = fixture.nativeElement.querySelector('#newPassword');
    const confirm: HTMLInputElement = fixture.nativeElement.querySelector('#confirmPassword');

    expect(items()).toHaveLength(3);
    expect(items().every((item) => !item.classList.contains('is-ok'))).toBe(true);

    newPass.value = 'Admin123!';
    newPass.dispatchEvent(new Event('input'));
    confirm.value = 'Admin123!';
    confirm.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(items().every((item) => item.classList.contains('is-ok'))).toBe(true);

    confirm.value = 'Otra123!';
    confirm.dispatchEvent(new Event('input'));
    await fixture.whenStable();
    fixture.detectChanges();
    expect(items()[2].classList.contains('is-error')).toBe(true);
    expect(items()[2].classList.contains('is-ok')).toBe(false);
  });
});
