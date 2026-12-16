import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ActivatedRoute, convertToParamMap, provideRouter } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AcceptInvitationComponent } from './accept-invitation.component';
import { DataService } from '../../services/data.service';

describe('AcceptInvitationComponent', () => {
  let fixture: ComponentFixture<AcceptInvitationComponent>;
  let component: AcceptInvitationComponent;
  let data: { acceptInvitation: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    data = { acceptInvitation: vi.fn().mockResolvedValue(true) };

    await TestBed.configureTestingModule({
      imports: [AcceptInvitationComponent],
      providers: [
        provideRouter([]),
        {
          provide: ActivatedRoute,
          useValue: { snapshot: { queryParamMap: convertToParamMap({ token: 'token-prueba' }) } },
        },
        { provide: DataService, useValue: data },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(AcceptInvitationComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('acepta Admin123! y rechaza contraseñas cortas o sin números', () => {
    component.password = 'Admin123!';
    component.confirmPassword = 'Admin123!';
    expect(component.isValid).toBe(true);

    component.password = 'Abc123';
    component.confirmPassword = 'Abc123';
    expect(component.isValid).toBe(false);
  });

  it('el ojo muestra la contraseña de ambos campos', () => {
    const password: HTMLInputElement = fixture.nativeElement.querySelector('#password');
    const confirm: HTMLInputElement = fixture.nativeElement.querySelector('#confirmPassword');

    fixture.nativeElement.querySelector('[data-toggle="password"]').click();
    fixture.nativeElement.querySelector('[data-toggle="confirm-password"]').click();
    fixture.detectChanges();

    expect(password.type).toBe('text');
    expect(confirm.type).toBe('text');
  });

  it('habilita el botón cuando la contraseña es válida y coincide', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('.submit-btn');
    expect(button.disabled).toBe(true);

    component.password = 'Admin123!';
    component.confirmPassword = 'Admin123!';
    fixture.detectChanges();

    expect(button.disabled).toBe(false);
  });

  it('la checklist bajo los campos explica qué falta', () => {
    const items = () =>
      Array.from(
        fixture.nativeElement.querySelectorAll('.password-rules li') as NodeListOf<HTMLElement>,
      );

    expect(items()).toHaveLength(3);
    expect(items().every((item) => !item.classList.contains('is-ok'))).toBe(true);

    component.password = 'Admin123!';
    component.confirmPassword = 'Admin123!';
    fixture.detectChanges();
    expect(items().every((item) => item.classList.contains('is-ok'))).toBe(true);
  });
});
