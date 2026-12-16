import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { ConfirmModalComponent } from './confirm-modal.component';

describe('ConfirmModalComponent', () => {
  let fixture: ComponentFixture<ConfirmModalComponent>;
  let component: ConfirmModalComponent;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ConfirmModalComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(ConfirmModalComponent);
    component = fixture.componentInstance;
  });

  it('no pinta nada cuando está cerrado', () => {
    fixture.componentRef.setInput('open', false);
    fixture.componentRef.setInput('title', '¿Eliminar usuario?');
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelector('.confirm-card')).toBeNull();
  });

  it('muestra el título, el mensaje y las etiquetas de los botones', () => {
    fixture.componentRef.setInput('open', true);
    fixture.componentRef.setInput('title', '¿Restaurar pedido?');
    fixture.componentRef.setInput('message', 'El pedido volverá a la lista de pendientes de hoy.');
    fixture.componentRef.setInput('confirmLabel', 'Sí, restaurar');
    fixture.componentRef.setInput('cancelLabel', 'Cancelar');
    fixture.detectChanges();

    const text = fixture.nativeElement.textContent;
    expect(text).toContain('¿Restaurar pedido?');
    expect(text).toContain('El pedido volverá a la lista de pendientes de hoy.');
    expect(text).toContain('Sí, restaurar');
    expect(text).toContain('Cancelar');
  });

  it('emite confirm y cancel con los botones', () => {
    fixture.componentRef.setInput('open', true);
    fixture.componentRef.setInput('title', '¿Eliminar?');
    fixture.detectChanges();

    let confirmed = 0;
    let cancelled = 0;
    component.confirm.subscribe(() => confirmed++);
    component.cancel.subscribe(() => cancelled++);

    const buttons: NodeListOf<HTMLButtonElement> =
      fixture.nativeElement.querySelectorAll('.confirm-actions button');
    buttons[1].click();
    expect(confirmed).toBe(1);

    buttons[0].click();
    expect(cancelled).toBe(1);

    // Clic en el fondo = cancelar
    fixture.nativeElement.querySelector('.confirm-overlay').click();
    expect(cancelled).toBe(2);
  });

  it('emite cancel con Escape cuando está abierto', () => {
    fixture.componentRef.setInput('open', true);
    fixture.componentRef.setInput('title', '¿Eliminar?');
    fixture.detectChanges();

    let cancelled = 0;
    component.cancel.subscribe(() => cancelled++);

    component.onEscape();

    expect(cancelled).toBe(1);
  });
});
