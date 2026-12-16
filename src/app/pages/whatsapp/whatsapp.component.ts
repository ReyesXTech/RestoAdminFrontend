import { Component, OnDestroy, OnInit, computed, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { ToastService } from '../../services/toast.service';
import { WhatsAppService } from '../../services/whatsapp.service';
import { WhatsAppStatus } from '../../models/whatsapp.models';
import { TooltipDirective } from '../../shared/directives/tooltip.directive';

type ConfirmAction = 'disconnect' | 'delete';
type ConnectOrigin = 'none' | 'disconnected';

const EMPTY_STATUS: WhatsAppStatus = {
  state: 'none',
  connected: false,
  hasInstance: false,
  phoneNumber: null,
  qrBase64: null,
  qrCode: null,
  error: null,
};

@Component({
  selector: 'app-whatsapp',
  standalone: true,
  imports: [CommonModule, TooltipDirective],
  templateUrl: './whatsapp.component.html',
  styleUrls: ['./whatsapp.component.scss'],
})
export class WhatsAppComponent implements OnInit, OnDestroy {
  private whatsapp = inject(WhatsAppService);
  readonly toast = inject(ToastService);

  readonly status = signal<WhatsAppStatus>(EMPTY_STATUS);
  readonly qr = signal<string | null>(null);
  readonly pairing = signal(false);
  readonly loading = signal(true);
  readonly busy = signal(false);
  readonly busyText = signal('');
  readonly confirm = signal<ConfirmAction | null>(null);

  readonly qrSrc = computed(() => this.qr());

  readonly title = computed(() => {
    switch (this.status().state) {
      case 'connected':
        return 'Número conectado';
      case 'waiting':
        return 'Escanea el código QR';
      case 'disconnected':
        return 'Número desconectado';
      case 'error':
        return 'No pudimos consultar WhatsApp';
      default:
        return 'Sin número conectado';
    }
  });

  readonly confirmTitle = computed(() =>
    this.confirm() === 'delete' ? 'Eliminar la conexión' : 'Desconectar WhatsApp',
  );

  readonly confirmMessage = computed(() =>
    this.confirm() === 'delete'
      ? 'Se borra la instancia de WhatsApp y su historial guardado en el servidor. Para volver a conectar tendrás que escanear un código.'
      : 'Se desconecta el número y se elimina la conexión. Para volver a conectar tendrás que escanear un código QR.',
  );

  readonly confirmLabel = computed(() =>
    this.confirm() === 'delete' ? 'Sí, eliminar' : 'Sí, desconectar',
  );

  private origin: ConnectOrigin = 'none';
  private timer: ReturnType<typeof setInterval> | null = null;
  private ticks = 0;
  private graceUntil = 0;

  ngOnInit(): void {
    void this.load();
  }

  ngOnDestroy(): void {
    this.stopPolling();
  }

  async load(): Promise<void> {
    try {
      const s = await this.whatsapp.getStatus();
      this.apply(s);

      if (s.state === 'waiting') {
        this.origin = this.readOrigin();
        await this.refreshQr();
      }
    } catch (err) {
      this.fail(err, 'No pudimos cargar el estado de WhatsApp.');
    } finally {
      this.loading.set(false);
      this.startPolling();
    }
  }

  /** Conectar desde «sin conexión» o reconectar desde «desconectado». */
  async connect(from: ConnectOrigin): Promise<void> {
    this.origin = from;
    this.saveOrigin(from);
    this.graceUntil = 0;
    this.pairing.set(false);
    await this.runConnect(from === 'none' ? 'Conectando con WhatsApp…' : 'Reconectando…', false);
  }

  /** Regenerar: pide un QR nuevo de verdad (recrea la instancia). */
  async regenerate(): Promise<void> {
    this.graceUntil = 0;
    this.pairing.set(false);
    await this.runConnect('Generando un código nuevo…', true);
  }

  async cancel(): Promise<void> {
    if (this.busy()) return;

    this.busy.set(true);
    this.busyText.set('Cancelando…');

    try {
      // El backend elimina la instancia y limpia todo.
      await this.whatsapp.cancel();
      this.resetTransientState();
      await this.load();
      this.toast.show('Conexión cancelada.', 'info');
    } catch (err) {
      this.fail(err, 'No pudimos cancelar la conexión.');
    } finally {
      this.busy.set(false);
      this.busyText.set('');
    }
  }

  /** Icono de refrescar: limpia restos de intentos anteriores. */
  async cleanup(): Promise<void> {
    if (this.busy()) return;

    const hadInstance = this.status().hasInstance;
    this.busy.set(true);
    this.busyText.set('Limpiando…');

    try {
      const s = await this.whatsapp.cleanup();
      this.resetTransientState();
      this.apply(s);
      this.toast.show(
        hadInstance ? 'Conexión anterior eliminada.' : 'No había nada que limpiar.',
        'info',
      );
    } catch (err) {
      this.fail(err, 'No pudimos limpiar la conexión anterior.');
    } finally {
      this.busy.set(false);
      this.busyText.set('');
    }
  }

  requestDisconnect(): void {
    if (this.busy()) return;
    this.confirm.set('disconnect');
  }

  requestDelete(): void {
    if (this.busy()) return;
    this.confirm.set('delete');
  }

  cancelConfirm(): void {
    if (this.busy()) return;
    this.confirm.set(null);
  }

  async confirmAction(): Promise<void> {
    const action = this.confirm();
    if (!action) return;

    this.confirm.set(null);
    if (action === 'delete') {
      await this.deleteConnection();
      return;
    }

    await this.disconnect();
  }

  private async runConnect(text: string, fresh: boolean): Promise<void> {
    if (this.busy()) return;

    this.busy.set(true);
    this.busyText.set(text);

    try {
      const s = await this.whatsapp.connect(fresh);
      this.apply(s);

      if (s.state === 'connected') {
        this.toast.show('WhatsApp ya está conectado.', 'success');
        return;
      }

      if (s.qrBase64) this.qr.set(this.toDataUrl(s.qrBase64));
      this.toast.show('Escanea el código QR con el teléfono.', 'info');
    } catch (err) {
      this.fail(err, 'No pudimos conectar con WhatsApp.');
    } finally {
      this.busy.set(false);
      this.busyText.set('');
    }
  }

  private async disconnect(): Promise<void> {
    this.busy.set(true);
    this.busyText.set('Desconectando…');

    try {
      await this.whatsapp.disconnect();
      this.resetTransientState();
      await this.load();
      this.toast.show('WhatsApp desconectado.', 'success');
    } catch (err) {
      this.fail(err, 'No pudimos desconectar el número.');
    } finally {
      this.busy.set(false);
      this.busyText.set('');
    }
  }

  private async deleteConnection(): Promise<void> {
    this.busy.set(true);
    this.busyText.set('Eliminando…');

    try {
      const result = await this.whatsapp.deleteInstance();
      this.resetTransientState();
      await this.load();
      this.toast.show(
        result.deleted ? 'Conexión eliminada.' : 'No había ninguna conexión para eliminar.',
        result.deleted ? 'success' : 'info',
      );
    } catch (err) {
      this.fail(err, 'No pudimos eliminar la conexión.');
    } finally {
      this.busy.set(false);
      this.busyText.set('');
    }
  }

  private resetTransientState(): void {
    this.graceUntil = 0;
    this.pairing.set(false);
    this.qr.set(null);
  }

  private apply(s: WhatsAppStatus, notify = false): void {
    const previous = this.status();

    // Al escanear, Evolution cierra el socket un instante (error 515) y luego
    // reconecta. Ese 'close' no significa que el usuario se haya desconectado:
    // se mantiene la pantalla de espera durante un margen antes de rendirse.
    if (s.state === 'disconnected' && previous.state === 'waiting') {
      if (this.graceUntil === 0) this.graceUntil = Date.now() + 60000;

      if (Date.now() < this.graceUntil) {
        this.pairing.set(true);
        this.qr.set(null);
        this.status.set({ ...s, state: 'waiting', connected: false });
        return;
      }
    }

    if (s.state !== 'disconnected') {
      this.graceUntil = 0;
      this.pairing.set(false);
    }

    this.status.set(s);

    // Solo avisar cuando el número termina de conectarse tras estar esperando
    // escaneo (evento real). Nunca al cargar o volver a entrar a la página.
    if (notify && s.state === 'connected' && previous.state === 'waiting') {
      this.toast.show('WhatsApp conectado.', 'success');
    }

    if (s.state !== 'waiting') {
      this.qr.set(null);
      return;
    }

    if (s.qrBase64) this.qr.set(this.toDataUrl(s.qrBase64));
  }

  private startPolling(): void {
    if (this.timer) return;
    this.timer = setInterval(() => void this.poll(), 3000);
  }

  private stopPolling(): void {
    if (this.timer) clearInterval(this.timer);
    this.timer = null;
  }

  private async poll(): Promise<void> {
    if (this.busy() || this.loading()) return;

    try {
      const s = await this.whatsapp.getStatus();
      this.apply(s, true);

      // El QR de Evolution rota cada ~45 s. Mientras se espera escaneo (y no
      // se está confirmando una conexión) se refresca la imagen cada 6 s.
      if (this.status().state === 'waiting' && !this.pairing()) {
        this.ticks += 1;
        if (this.ticks % 2 === 0) await this.refreshQr();
      }
    } catch {
      // Se reintenta en el siguiente ciclo.
    }
  }

  private async refreshQr(): Promise<void> {
    try {
      const q = await this.whatsapp.getQr();
      if (q.qrBase64) this.qr.set(this.toDataUrl(q.qrBase64));
    } catch {
      // Si ya no aplica, el sondeo de estado lo resolverá.
    }
  }

  private toDataUrl(base64: string): string {
    return base64.startsWith('data:') ? base64 : `data:image/png;base64,${base64}`;
  }

  private readOrigin(): ConnectOrigin {
    const saved = sessionStorage.getItem('wa-connect-origin');
    return saved === 'disconnected' ? 'disconnected' : 'none';
  }

  private saveOrigin(origin: ConnectOrigin): void {
    sessionStorage.setItem('wa-connect-origin', origin);
  }

  private fail(err: unknown, fallback: string): void {
    const body = err instanceof HttpErrorResponse ? err.error : null;
    const detail =
      typeof body === 'string'
        ? body
        : typeof body?.detail === 'string'
          ? body.detail
          : typeof body?.message === 'string'
            ? body.message
            : null;

    this.toast.show(detail && detail.trim() ? detail : fallback, 'error');
  }
}
