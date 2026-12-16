import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { ToastContainerComponent } from './toast-container.component';
import { ToastService } from '../../../services/toast.service';

describe('ToastContainerComponent', () => {
  let fixture: ComponentFixture<ToastContainerComponent>;
  let service: ToastService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [ToastContainerComponent],
    }).compileComponents();

    service = TestBed.inject(ToastService);
    fixture = TestBed.createComponent(ToastContainerComponent);
    fixture.detectChanges();
  });

  it('pinta las notificaciones del servicio con su tipo', () => {
    service.show('Guardado', 'success');
    service.show('Falló', 'error');
    service.show('Aviso', 'info');
    fixture.detectChanges();

    const toasts: NodeListOf<HTMLElement> = fixture.nativeElement.querySelectorAll('.toast');
    expect(toasts).toHaveLength(3);
    expect(toasts[0].classList).toContain('toast--success');
    expect(toasts[1].classList).toContain('toast--error');
    expect(toasts[2].classList).toContain('toast--info');
    expect(fixture.nativeElement.textContent).toContain('Guardado');
  });

  it('el botón de cerrar elimina la notificación', () => {
    service.show('Cerrar', 'info');
    fixture.detectChanges();

    fixture.nativeElement.querySelector('.toast-close').click();
    fixture.detectChanges();

    expect(fixture.nativeElement.querySelectorAll('.toast')).toHaveLength(0);
  });

  it('no pinta nada si no hay notificaciones', () => {
    expect(fixture.nativeElement.querySelectorAll('.toast')).toHaveLength(0);
  });
});
