import { Component, computed, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DataService } from '../../services/data.service';
import { ClipboardService } from '../../services/clipboard.service';
import { ToastService } from '../../services/toast.service';
import { OrderListItemDto, OrderDetailResponse } from '../../models';
import { CancelledOrderDetailModalComponent } from '../../shared/components/order-modals/cancelled-order-detail-modal.component';
import { ConfirmModalComponent } from '../../shared/components/confirm-modal/confirm-modal.component';
import { TooltipService } from '../../services/tooltip.service';

@Component({
  selector: 'app-cancelados',
  standalone: true,
  imports: [CommonModule, CancelledOrderDetailModalComponent, ConfirmModalComponent],
  templateUrl: './cancelados.component.html',
  styleUrls: ['./cancelados.component.scss'],
})
export class CanceladosComponent implements OnInit {
  private dataService = inject(DataService);
  private clipboardService = inject(ClipboardService);
  private tooltipService = inject(TooltipService);
  public toastService = inject(ToastService);

  readonly cancelledOrders = this.dataService.cancelledOrders;
  readonly loading = this.dataService.cancelledLoading;
  readonly hasMore = this.dataService.cancelledHasMore;

  selectedOrder = signal<OrderDetailResponse | null>(null);
  readonly pendingRestore = signal<OrderListItemDto | null>(null);

  readonly restoreMessage = computed(() => {
    const order = this.pendingRestore();
    return order
      ? `El pedido de ${order.clientName} volverá a la lista de pendientes de hoy.`
      : '';
  });

  ngOnInit(): void {
    this.dataService.loadCancelledOrders();
  }

  /** Solo se puede restaurar un pedido del día actual (la lista de pendientes es de hoy). */
  isToday(order: OrderListItemDto): boolean {
    const created = new Date(order.creationAtLocalTime);
    if (Number.isNaN(created.getTime())) return false;

    const now = new Date();
    return (
      created.getFullYear() === now.getFullYear() &&
      created.getMonth() === now.getMonth() &&
      created.getDate() === now.getDate()
    );
  }

  onContentScroll(event: Event): void {
    const element = event.target as HTMLElement;
    const threshold = 100;
    const nearBottom = element.scrollHeight - element.scrollTop - element.clientHeight < threshold;
    if (nearBottom && this.hasMore() && !this.loading()) {
      this.dataService.loadNextCancelledPage();
    }
  }

  async viewOrder(order: OrderListItemDto): Promise<void> {
    try {
      const fullOrder = await this.dataService.getOrderById(order.id);
      this.selectedOrder.set(fullOrder);
    } catch {
      this.toastService.show('Error al cargar los detalles del pedido', 'error');
    }
  }

  closeDetail(): void {
    this.selectedOrder.set(null);
  }

  copyPhone(phone: string): void {
    this.clipboardService.copyPhone(phone);
  }

  requestRestore(order: OrderListItemDto): void {
    this.tooltipService.hide();
    if (!this.isToday(order)) return;
    this.pendingRestore.set(order);
  }

  cancelRestore(): void {
    this.pendingRestore.set(null);
  }

  async confirmRestore(): Promise<void> {
    const order = this.pendingRestore();
    if (!order) return;

    this.pendingRestore.set(null);
    await this.restoreOrder(order.id);
  }

  async restoreOrder(orderId: string): Promise<void> {
    try {
      await this.dataService.revertToPending(orderId);
      this.toastService.show('Pedido restaurado a pendiente', 'success');
      // Recargar las listas afectadas (pendientes, listos, y los propios cancelados)
      this.dataService.loadPendingOrders();
      this.dataService.loadReadyOrders();
      this.dataService.loadCancelledOrders();
    } catch {
      this.toastService.show('Error al restaurar pedido', 'error');
    }
  }

  showTooltip(event: MouseEvent, text: string): void {
    const button = event.currentTarget as HTMLElement;
    const rect = button.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top - 8;
    this.tooltipService.show(text, x, y);
  }

  hideTooltip(): void {
    this.tooltipService.hide();
  }
}
