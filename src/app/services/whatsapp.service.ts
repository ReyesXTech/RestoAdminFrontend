import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import {
  DeleteInstanceResult,
  WhatsAppQr,
  WhatsAppStatus,
} from '../models/whatsapp.models';

@Injectable({ providedIn: 'root' })
export class WhatsAppService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  getStatus(): Promise<WhatsAppStatus> {
    return firstValueFrom(this.http.get<WhatsAppStatus>(`${this.apiUrl}/whatsapp/status`));
  }

  getQr(): Promise<WhatsAppQr> {
    return firstValueFrom(this.http.get<WhatsAppQr>(`${this.apiUrl}/whatsapp/qr`));
  }

  connect(fresh = false): Promise<WhatsAppStatus> {
    const url = `${this.apiUrl}/whatsapp/connect${fresh ? '?fresh=true' : ''}`;
    return firstValueFrom(this.http.post<WhatsAppStatus>(url, {}));
  }

  cancel(): Promise<void> {
    return firstValueFrom(this.http.post<void>(`${this.apiUrl}/whatsapp/cancel`, {}));
  }

  cleanup(): Promise<WhatsAppStatus> {
    return firstValueFrom(this.http.post<WhatsAppStatus>(`${this.apiUrl}/whatsapp/cleanup`, {}));
  }

  disconnect(): Promise<void> {
    return firstValueFrom(this.http.delete<void>(`${this.apiUrl}/whatsapp/disconnect`));
  }

  deleteInstance(): Promise<DeleteInstanceResult> {
    return firstValueFrom(
      this.http.delete<DeleteInstanceResult>(`${this.apiUrl}/whatsapp/instance`),
    );
  }
}
