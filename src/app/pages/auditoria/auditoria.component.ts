import { Component, OnInit, inject } from '@angular/core';
import { CommonModule, DatePipe } from '@angular/common';
import { DataService } from '../../services/data.service';

@Component({
  selector: 'app-auditoria',
  standalone: true,
  imports: [CommonModule, DatePipe],
  templateUrl: './auditoria.component.html',
  styleUrls: ['./auditoria.component.scss'],
})
export class AuditoriaComponent implements OnInit {
  private dataService = inject(DataService);

  readonly logs = this.dataService.auditLogs;
  readonly loading = this.dataService.auditLoading;

  ngOnInit(): void {
    this.dataService.loadAuditLog();
  }

  refresh(): void {
    this.dataService.loadAuditLog();
  }

  eventLabel(eventName: string): string {
    switch (eventName) {
      case 'login': return 'Inicio de sesión';
      case 'login_failed': return 'Intento fallido';
      case 'forgot_password': return 'Recuperación solicitada';
      case 'password_reset': return 'Contraseña restablecida';
      case 'invitation_accepted': return 'Invitación aceptada';
      case 'invitation_created': return 'Invitación enviada';
      default: return eventName;
    }
  }
}
