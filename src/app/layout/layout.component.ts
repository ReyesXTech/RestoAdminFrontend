import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { RouterOutlet, RouterLink, RouterLinkActive, Router } from '@angular/router';
import { DataService } from '../services/data.service';
import { TenantSettingsService } from '../services/tenant-settings.service';
import { UserRole } from '../models';
import { SettingsModalComponent } from '../shared/components/settings-modal/settings-modal.component';

@Component({
  selector: 'app-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, SettingsModalComponent],
  templateUrl: './layout.component.html',
  styleUrls: ['./layout.component.scss'],
})
export class LayoutComponent implements OnInit {
  private router = inject(Router);
  private dataService = inject(DataService);
  private tenantSettings = inject(TenantSettingsService);

  currentUser = this.dataService.currentUser;
  settingsModalOpen = signal(false);
  sidebarOpen = signal(false);
  advancedOpen = signal(false);

  ngOnInit(): void {
    this.tenantSettings.load();
    const adminPaths = ['/usuarios', '/auditoria', '/solicitudes'];
    this.advancedOpen.set(adminPaths.some((path) => this.router.url.startsWith(path)));
  }

  readonly trialDaysLeft = computed(() => {
    const settings = this.tenantSettings.settings();
    if (!settings?.trialEndsAtUtc || settings.status !== 'Trial') return null;

    const end = new Date(settings.trialEndsAtUtc).getTime();
    const days = Math.ceil((end - Date.now()) / 86_400_000);
    return days >= 0 && days <= 7 ? days : null;
  });

  readonly tenantName = computed(() => this.tenantSettings.settings()?.name?.trim() || 'RestoAdmin');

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

  toggleSidebar(): void {
    this.sidebarOpen.update((open) => !open);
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
