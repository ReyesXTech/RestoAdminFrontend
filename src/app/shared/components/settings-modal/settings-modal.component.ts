import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild,
  computed,
  effect,
  inject,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Theme, ThemeService } from '../../../services/theme.service';
import { TenantSettingsService } from '../../../services/tenant-settings.service';
import { AuthService } from '../../../services/auth.service';
import { DataService } from '../../../services/data.service';
import { SessionInfo, UserRole } from '../../../models';

@Component({
  selector: 'app-settings-modal',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './settings-modal.component.html',
  styleUrls: ['./settings-modal.component.scss'],
})
export class SettingsModalComponent implements OnInit, AfterViewInit, OnDestroy {
  private themeService = inject(ThemeService);
  private settingsService = inject(TenantSettingsService);
  private auth = inject(AuthService);
  private data = inject(DataService);

  close = output<void>();

  @ViewChild('closeBtn') closeBtn?: ElementRef<HTMLButtonElement>;

  readonly currentTheme = this.themeService.currentTheme;
  readonly previewEnabled = this.themeService.previewEnabled;
  readonly settings = this.settingsService.settings;
  readonly loading = this.settingsService.loading;
  readonly currentUser = this.data.currentUser;

  formPayment = '';
  formDelivery: number | null = null;
  saving = signal(false);
  saved = signal(false);
  saveError = signal(false);

  sessions = signal<SessionInfo[]>([]);
  sessionsLoading = signal(false);
  sessionsMessage = signal('');

  private previousOverflow = '';

  readonly roleLabel = computed(() => {
    const role = this.currentUser()?.role;
    if (role === undefined || role === null) return '';
    if (typeof role === 'number') {
      return role === UserRole.Admin ? 'Administrador' : 'Operador';
    }
    return role;
  });

  constructor() {
    effect(() => {
      const settings = this.settings();
      if (!settings) return;

      this.formPayment = settings.paymentInstructions ?? '';
      this.formDelivery = settings.deliveryEstimateMinutes ?? null;
    });
  }

  ngOnInit(): void {
    this.previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    this.settingsService.load();
    void this.loadSessions();
  }

  ngAfterViewInit(): void {
    setTimeout(() => this.closeBtn?.nativeElement.focus(), 0);
  }

  ngOnDestroy(): void {
    document.body.style.overflow = this.previousOverflow;
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    this.closeModal();
  }

  closeModal(): void {
    this.close.emit();
  }

  setTheme(theme: Theme): void {
    this.themeService.setTheme(theme);
  }

  togglePreview(): void {
    this.themeService.togglePreview();
  }

  async save(): Promise<void> {
    this.saving.set(true);
    this.saved.set(false);
    this.saveError.set(false);

    const ok = await this.settingsService.save(
      this.formPayment.trim() || null,
      this.formDelivery !== null && this.formDelivery !== undefined
        ? Number(this.formDelivery)
        : null,
    );

    this.saving.set(false);
    this.saved.set(ok);
    this.saveError.set(!ok);

    setTimeout(() => {
      this.saved.set(false);
      this.saveError.set(false);
    }, 4000);
  }

  async loadSessions(): Promise<void> {
    this.sessionsLoading.set(true);

    try {
      this.sessions.set(await this.auth.getSessions());
    } catch {
      this.sessions.set([]);
    } finally {
      this.sessionsLoading.set(false);
    }
  }

  async revoke(session: SessionInfo): Promise<void> {
    if (!confirm('¿Cerrar esta sesión? Ese dispositivo tendrá que iniciar sesión otra vez.')) return;

    const ok = await this.auth.revokeSession(session.id);
    this.sessionsMessage.set(ok ? 'Sesión cerrada.' : 'No se pudo cerrar la sesión.');

    if (ok) await this.loadSessions();
    setTimeout(() => this.sessionsMessage.set(''), 3000);
  }

  logout(): void {
    this.data.logout();
  }

  formatDate(value: string): string {
    return new Date(value).toLocaleString();
  }
}
