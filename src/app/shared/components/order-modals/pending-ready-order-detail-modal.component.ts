import { Component, effect, inject, input, output, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { TooltipDirective } from '../../directives/tooltip.directive';
import { OrderDetailResponse, OrderStatus, Currency } from '../../../models';
import { TimeService } from '../../../services/time.service';
import { OrdersService } from '../../../services/orders.service';

@Component({
  selector: 'app-pending-ready-order-detail-modal',
  standalone: true,
  imports: [CommonModule, FormsModule, TooltipDirective],
  templateUrl: './pending-ready-order-detail-modal.component.html',
  styleUrls: ['./pending-ready-order-detail-modal.component.scss'],
})
export class PendingReadyOrderDetailModalComponent {
  private timeService = inject(TimeService);
  private ordersService = inject(OrdersService);

  order = input.required<OrderDetailResponse | null>();
  isUrgent = input<boolean>(false);
  close = output<void>();

  readonly OrderStatus = OrderStatus;

  noteDraft = signal('');
  noteSaved = signal(false);
  noteError = signal(false);

  constructor() {
    effect(() => {
      const current = this.order();
      if (current) {
        this.noteDraft.set(current.internalNote ?? '');
      }
    });
  }

  async saveNote(): Promise<void> {
    const current = this.order();
    if (!current) return;

    this.noteError.set(false);

    try {
      await this.ordersService.updateNote(current.id, this.noteDraft().trim() || null);
      this.noteSaved.set(true);
      setTimeout(() => this.noteSaved.set(false), 2000);
    } catch {
      this.noteError.set(true);
    }
  }

  statusLabel(status: OrderStatus): string {
    return OrderStatus[status] ?? String(status);
  }

  currencyLabel(currency: Currency | string | null | undefined): string {
    if (!currency) return '';
    if (typeof currency === 'string') return currency;
    return Currency[currency] ?? '';
  }

  deliveryOwnerLabel(owner: string | number | null | undefined): string {
    if (owner === 'Restaurant' || owner === 0) return 'Restaurante';
    if (owner === 'Messenger' || owner === 1) return 'Mensajero';
    return '—';
  }

  // Tooltip de dirección
  addressTooltipVisible = signal(false);
  addressTooltipPosition = signal({ x: 0, y: 0 });
  currentAddress = signal('');

  getWhatsAppLink(order: OrderDetailResponse): string {
    const phone = order.phone || '';
    const message = encodeURIComponent(
      `Hola ${order.clientName}, tu pedido de Rey Sushi está siendo procesado.`,
    );
    return `https://wa.me/${phone}?text=${message}`;
  }

  formatTime(dateString: string | null | undefined): string {
    if (!dateString) return '—';
    return this.timeService.formatTime(dateString);
  }

  onClose(): void {
    this.closeAddressTooltip();
    this.close.emit();
  }

  // Abrir tooltip de dirección
  toggleAddressTooltip(event: MouseEvent): void {
    event.stopPropagation();
    const target = event.currentTarget as HTMLElement;
    const rect = target.getBoundingClientRect();
    const x = rect.left + rect.width / 2;
    const y = rect.top - 8;
    this.addressTooltipPosition.set({ x, y });
    this.currentAddress.set(this.order()?.formattedDeliveryAddress || '');
    this.addressTooltipVisible.set(true);
  }

  closeAddressTooltip(): void {
    this.addressTooltipVisible.set(false);
  }
}
