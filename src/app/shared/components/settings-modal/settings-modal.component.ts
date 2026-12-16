import {
  AfterViewInit,
  Component,
  ElementRef,
  HostListener,
  OnDestroy,
  OnInit,
  ViewChild,
  computed,
  inject,
  output,
  signal,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { Theme, ThemeService } from '../../../services/theme.service';
import { TooltipDirective } from '../../directives/tooltip.directive';
import { AuthService } from '../../../services/auth.service';
import { DataService } from '../../../services/data.service';
import { SessionInfo, UserRole } from '../../../models';

@Component({
  selector: 'app-settings-modal',
  standalone: true,
  imports: [CommonModule, TooltipDirective],
  templateUrl: './settings-modal.component.html',
  styleUrls: ['./settings-modal.component.scss'],
})
export class SettingsModalComponent implements OnInit, AfterViewInit, OnDestroy {
  private themeService = inject(ThemeService);
  private auth = inject(AuthService);
  private data = inject(DataService);
  private router = inject(Router);

  close = output<void>();

  @ViewChild('closeBtn') closeBtn?: ElementRef<HTMLButtonElement>;

  readonly currentTheme = this.themeService.currentTheme;
  readonly previewEnabled = this.themeService.previewEnabled;
  readonly currentUser = this.data.currentUser;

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

  ngOnInit(): void {
    this.previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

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

  openRestaurantProfile(): void {
    this.close.emit();
    void this.router.navigate(['/restaurante']);
  }

  openWhatsApp(): void {
    this.close.emit();
    void this.router.navigate(['/whatsapp']);
  }

  setTheme(theme: Theme): void {
    this.themeService.setTheme(theme);
  }

  togglePreview(): void {
    this.themeService.togglePreview();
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
