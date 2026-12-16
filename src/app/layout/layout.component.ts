import { Component, OnDestroy, OnInit, inject, signal, computed } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { DataService } from '../services/data.service';
import { TenantSettingsService } from '../services/tenant-settings.service';
import { UserRole } from '../models';
import { SettingsModalComponent } from '../shared/components/settings-modal/settings-modal.component';
import { TooltipDirective } from '../shared/directives/tooltip.directive';
import { ThemeService } from '../services/theme.service';

const SIDEBAR_STORAGE_KEY = 'sidebar-collapsed';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, SettingsModalComponent, TooltipDirective],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
})
export class LayoutComponent implements OnInit, OnDestroy {
  private router = inject(Router);
  private dataService = inject(DataService);
  private tenantSettings = inject(TenantSettingsService);
  readonly themeService = inject(ThemeService);

  currentUser = this.dataService.currentUser;
  settingsModalOpen = signal(false);
  sidebarOpen = signal(false);
  advancedOpen = signal(false);

  /** Menú recogido en escritorio (se recuerda entre sesiones). */
  readonly sidebarCollapsed = signal(false);
  /** Pantalla estrecha: el menú funciona como panel deslizante. */
  readonly isMobile = signal(false);

  readonly sidebarToggleLabel = computed(() => {
    const visible = this.isMobile() ? this.sidebarOpen() : !this.sidebarCollapsed();
    return visible ? 'Ocultar menú' : 'Mostrar menú';
  });

  private mediaQuery?: MediaQueryList;
  private readonly onMediaChange = (event: MediaQueryListEvent) => this.isMobile.set(event.matches);

  ngOnInit(): void {
    this.tenantSettings.load();
    const adminPaths = ['/usuarios', '/auditoria', '/solicitudes'];
    this.advancedOpen.set(adminPaths.some((path) => this.router.url.startsWith(path)));
    this.initSidebarState();
  }

  ngOnDestroy(): void {
    this.mediaQuery?.removeEventListener('change', this.onMediaChange);
  }

  private initSidebarState(): void {
    if (typeof window === 'undefined') return;

    try {
      this.sidebarCollapsed.set(localStorage.getItem(SIDEBAR_STORAGE_KEY) === '1');
    } catch {
      // Si el navegador bloquea localStorage, se queda expandido.
    }

    this.mediaQuery = window.matchMedia('(max-width: 992px)');
    this.isMobile.set(this.mediaQuery.matches);
    this.mediaQuery.addEventListener('change', this.onMediaChange);
  }

  /** En escritorio recoge/expande el menú; en móvil abre/cierra el panel. */
  toggleSidebar(): void {
    if (this.isMobile()) {
      this.sidebarOpen.update((open) => !open);
      return;
    }

    this.sidebarCollapsed.update((collapsed) => !collapsed);

    try {
      localStorage.setItem(SIDEBAR_STORAGE_KEY, this.sidebarCollapsed() ? '1' : '0');
    } catch {
      // Sin persistencia si el navegador no deja.
    }
  }

  readonly trialDaysLeft = computed(() => {
    const settings = this.tenantSettings.settings();
    if (!settings?.trialEndsAtUtc || settings.status !== 'Trial') return null;

    const end = new Date(settings.trialEndsAtUtc).getTime();
    const days = Math.ceil((end - Date.now()) / 86_400_000);
    return days >= 0 && days <= 7 ? days : null;
  });

  readonly tenantName = computed(() => this.tenantSettings.settings()?.name?.trim() || 'Por definir…');

  readonly pageTitles: Record<string, string> = {
    '/pedidos': 'Pedidos',
    '/productos': 'Productos',
    '/usuarios': 'Usuarios',
    '/cancelados': 'Pedidos Cancelados',
    '/historial': 'Historial',
    '/resumen': 'Resumen',
    '/clientes': 'Clientes',
    '/restaurante': 'Mi restaurante',
    '/ayuda': 'Ayuda',
    '/estilo': 'Guía de estilo',
  };

  readonly UserRole = UserRole;

  get pageTitle(): string {
    return this.pageTitles[this.router.url] ?? this.tenantName();
  }

  logout(): void {
    this.dataService.logout();
  }

  toggleSettings(): void {
    this.settingsModalOpen.update((open) => !open);
  }

  closeSidebar(): void {
    this.sidebarOpen.set(false);
  }

  toggleAdvanced(): void {
    this.advancedOpen.update((open) => !open);
  }

  openSettings(): void {
    this.settingsModalOpen.set(true);
  }

  closeSettings(): void {
    this.settingsModalOpen.set(false);
  }

  readonly isAdmin = computed(() => {
    const user = this.currentUser();
    if (!user) return false;
    // El rol puede venir como string ('Admin') o como número (UserRole.Admin = 1)
    if (typeof user.role === 'number') {
      return user.role === UserRole.Admin;
    }
    return (user.role as string)?.toLowerCase() === 'admin';
  });
}
