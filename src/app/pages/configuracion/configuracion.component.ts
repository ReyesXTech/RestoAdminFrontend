import { Component, OnInit, effect, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { TenantSettingsService } from '../../services/tenant-settings.service';
import { AuthService } from '../../services/auth.service';
import { ToastService } from '../../services/toast.service';
import { SessionInfo } from '../../models';

@Component({
  selector: 'app-configuracion',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './configuracion.component.html',
  styleUrls: ['./configuracion.component.scss'],
})
export class ConfiguracionComponent implements OnInit {
  private settingsService = inject(TenantSettingsService);
  private auth = inject(AuthService);
  private toast = inject(ToastService);

  readonly settings = this.settingsService.settings;
  readonly loading = this.settingsService.loading;

  formPayment = '';
  formDelivery: number | null = null;
  saving = signal(false);
  saved = signal(false);
  saveError = signal(false);

  sessions = signal<SessionInfo[]>([]);

  constructor() {
    effect(() => {
      const s = this.settings();
      if (!s) return;

      this.formPayment = s.paymentInstructions ?? '';
      this.formDelivery = s.deliveryEstimateMinutes ?? null;
    });
  }

  ngOnInit(): void {
    this.settingsService.load();
    void this.loadSessions();
  }

  async loadSessions(): Promise<void> {
    try {
      this.sessions.set(await this.auth.getSessions());
    } catch {
      this.sessions.set([]);
    }
  }

  async save(): Promise<void> {
    this.saving.set(true);
    this.saved.set(false);
    this.saveError.set(false);

    const ok = await this.settingsService.save(
      this.formPayment.trim() || null,
      this.formDelivery !== null && this.formDelivery !== undefined ? Number(this.formDelivery) : null,
    );

    this.saving.set(false);
    this.saved.set(ok);
    this.saveError.set(!ok);

    this.toast.show(
      ok ? 'Configuración guardada' : 'No se pudo guardar',
      ok ? 'success' : 'error',
    );

    setTimeout(() => {
      this.saved.set(false);
      this.saveError.set(false);
    }, 4000);
  }

  async revoke(session: SessionInfo): Promise<void> {
    if (!confirm('¿Cerrar esta sesión? Ese dispositivo tendrá que iniciar sesión otra vez.')) return;

    const ok = await this.auth.revokeSession(session.id);
    this.toast.show(ok ? 'Sesión cerrada' : 'No se pudo cerrar', ok ? 'success' : 'error');
    await this.loadSessions();
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleString();
  }
}
