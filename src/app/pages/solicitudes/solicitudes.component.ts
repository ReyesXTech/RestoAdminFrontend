import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { DataService } from '../../services/data.service';
import { ToastService } from '../../services/toast.service';
import { TenantRequestResponse } from '../../models';

@Component({
  selector: 'app-solicitudes',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './solicitudes.component.html',
  styleUrls: ['./solicitudes.component.scss'],
})
export class SolicitudesComponent implements OnInit {
  private dataService = inject(DataService);
  private toast = inject(ToastService);

  readonly requests = this.dataService.tenantRequests;
  readonly loading = this.dataService.tenantRequestsLoading;

  ngOnInit(): void {
    this.dataService.loadTenantRequests();
  }

  refresh(): void {
    this.dataService.loadTenantRequests();
  }

  approve(request: TenantRequestResponse): void {
    const ok = confirm(
      `¿Aprobar "${request.restaurantName}"?\n\nSe creará el restaurante y se invitará a ${request.email} para que cree su contraseña.`,
    );
    if (!ok) return;

    void this.dataService.approveTenantRequest(request.id).then((success) => {
      this.toast.show(
        success ? 'Solicitud aprobada' : 'No se pudo aprobar la solicitud',
        success ? 'success' : 'error',
      );
    });
  }

  reject(request: TenantRequestResponse): void {
    const reason = prompt(`Motivo del rechazo de "${request.restaurantName}" (opcional):`, '');
    if (reason === null) return;

    void this.dataService.rejectTenantRequest(request.id, reason).then((success) => {
      this.toast.show(
        success ? 'Solicitud rechazada' : 'No se pudo rechazar la solicitud',
        success ? 'success' : 'error',
      );
    });
  }

  statusLabel(status: string): string {
    switch (status) {
      case 'Pending': return 'Pendiente';
      case 'Approved': return 'Aprobada';
      case 'Rejected': return 'Rechazada';
      default: return status;
    }
  }
}
