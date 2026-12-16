import { TestBed } from '@angular/core/testing';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ToastService } from './toast.service';

describe('ToastService', () => {
  let service: ToastService;

  beforeEach(() => {
    vi.useFakeTimers();
    TestBed.configureTestingModule({});
    service = TestBed.inject(ToastService);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('agrega una notificación con su tipo', () => {
    service.show('Pedido creado', 'success');

    expect(service.toasts()).toHaveLength(1);
    expect(service.toasts()[0]).toMatchObject({ message: 'Pedido creado', type: 'success' });
  });

  it('la descarta automáticamente a los 4 segundos', () => {
    service.show('Pedido creado', 'success');

    vi.advanceTimersByTime(3999);
    expect(service.toasts()).toHaveLength(1);

    vi.advanceTimersByTime(1);
    expect(service.toasts()).toHaveLength(0);
  });

  it('mantiene como máximo 4 notificaciones visibles', () => {
    for (let i = 1; i <= 5; i++) {
      service.show(`Toast ${i}`, 'info');
    }

    const toasts = service.toasts();
    expect(toasts).toHaveLength(4);
    expect(toasts.map((t) => t.message)).toEqual(['Toast 2', 'Toast 3', 'Toast 4', 'Toast 5']);
  });

  it('dismiss elimina solo la notificación indicada', () => {
    service.show('Primera', 'info');
    service.show('Segunda', 'error');

    service.dismiss(service.toasts()[0].id);

    expect(service.toasts().map((t) => t.message)).toEqual(['Segunda']);
  });

  it('clear elimina todas las notificaciones', () => {
    service.show('Una', 'success');
    service.show('Otra', 'error');

    service.clear();

    expect(service.toasts()).toHaveLength(0);
  });
});
