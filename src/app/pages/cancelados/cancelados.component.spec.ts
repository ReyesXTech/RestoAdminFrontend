import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { CanceladosComponent } from './cancelados.component';
import { DataService } from '../../services/data.service';
import { ClipboardService } from '../../services/clipboard.service';
import { ToastService } from '../../services/toast.service';
import { TooltipService } from '../../services/tooltip.service';
import { OrderListItemDto } from '../../models';

function orderOn(date: Date, id = 'order-1'): OrderListItemDto {
  const local = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(
    date.getDate(),
  ).padStart(2, '0')}T12:00:00`;
  return { id, clientName: 'Cliente Prueba', creationAtLocalTime: local } as OrderListItemDto;
}

describe('CanceladosComponent', () => {
  let fixture: ComponentFixture<CanceladosComponent>;
  let component: CanceladosComponent;
  let data: {
    cancelledOrders: ReturnType<typeof signal<OrderListItemDto[]>>;
    cancelledLoading: ReturnType<typeof signal<boolean>>;
    cancelledHasMore: ReturnType<typeof signal<boolean>>;
    loadCancelledOrders: ReturnType<typeof vi.fn>;
    loadNextCancelledPage: ReturnType<typeof vi.fn>;
    getOrderById: ReturnType<typeof vi.fn>;
    loadPendingOrders: ReturnType<typeof vi.fn>;
    loadReadyOrders: ReturnType<typeof vi.fn>;
    revertToPending: ReturnType<typeof vi.fn>;
  };
  let toast: { show: ReturnType<typeof vi.fn> };
  let tooltip: { show: ReturnType<typeof vi.fn>; hide: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    data = {
      cancelledOrders: signal<OrderListItemDto[]>([]),
      cancelledLoading: signal(false),
      cancelledHasMore: signal(false),
      loadCancelledOrders: vi.fn(),
      loadNextCancelledPage: vi.fn(),
      getOrderById: vi.fn(),
      loadPendingOrders: vi.fn(),
      loadReadyOrders: vi.fn(),
      revertToPending: vi.fn().mockResolvedValue(undefined),
    };
    toast = { show: vi.fn() };
    tooltip = { show: vi.fn(), hide: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [CanceladosComponent],
      providers: [
        { provide: DataService, useValue: data },
        { provide: ToastService, useValue: toast },
        { provide: TooltipService, useValue: tooltip },
        { provide: ClipboardService, useValue: { copyPhone: vi.fn() } },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(CanceladosComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('carga los pedidos cancelados al iniciar', () => {
    expect(data.loadCancelledOrders).toHaveBeenCalledTimes(1);
  });

  it('isToday solo es cierto para pedidos del día actual', () => {
    const today = new Date();
    const yesterday = new Date(today);
    yesterday.setDate(today.getDate() - 1);

    expect(component.isToday(orderOn(today))).toBe(true);
    expect(component.isToday(orderOn(yesterday))).toBe(false);
  });

  it('no permite restaurar un pedido de otro día', () => {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);

    component.requestRestore(orderOn(yesterday));

    expect(component.pendingRestore()).toBeNull();
    expect(tooltip.hide).toHaveBeenCalled();
  });

  it('pide confirmación para un pedido de hoy y se puede cancelar', () => {
    const order = orderOn(new Date());

    component.requestRestore(order);
    expect(component.pendingRestore()).toBe(order);
    expect(component.restoreMessage()).toContain('volverá a la lista de pendientes de hoy');

    component.cancelRestore();
    expect(component.pendingRestore()).toBeNull();
  });

  it('confirmar restaura el pedido, avisa y recarga las listas', async () => {
    const order = orderOn(new Date(), 'order-9');
    component.requestRestore(order);

    await component.confirmRestore();

    expect(data.revertToPending).toHaveBeenCalledWith('order-9');
    expect(toast.show).toHaveBeenCalledWith('Pedido restaurado a pendiente', 'success');
    expect(data.loadPendingOrders).toHaveBeenCalled();
    expect(data.loadReadyOrders).toHaveBeenCalled();
    expect(component.pendingRestore()).toBeNull();
  });

  it('si el backend falla muestra una toast de error', async () => {
    data.revertToPending.mockRejectedValueOnce(new Error('fallo'));
    component.requestRestore(orderOn(new Date()));

    await component.confirmRestore();

    expect(toast.show).toHaveBeenCalledWith('Error al restaurar pedido', 'error');
  });
});
