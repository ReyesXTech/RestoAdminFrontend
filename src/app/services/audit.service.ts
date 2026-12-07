import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { AuthAuditLog } from '../models';

@Injectable({ providedIn: 'root' })
export class AuditService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  private _logs = signal<AuthAuditLog[]>([]);
  readonly logs = this._logs.asReadonly();

  private _loading = signal(false);
  readonly loading = this._loading.asReadonly();

  load(): void {
    this._loading.set(true);

    firstValueFrom(this.http.get<AuthAuditLog[]>(`${this.apiUrl}/audit/auth?take=100`))
      .then((rows) => this._logs.set(rows))
      .catch((err) => console.error('Error loading audit log', err))
      .finally(() => this._loading.set(false));
  }
}
