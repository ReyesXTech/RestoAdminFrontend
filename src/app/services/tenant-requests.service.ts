import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { TenantRequestResponse } from '../models';

@Injectable({ providedIn: 'root' })
export class TenantRequestsService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  private _requests = signal<TenantRequestResponse[]>([]);
  readonly requests = this._requests.asReadonly();

  private _loading = signal(false);
  readonly loading = this._loading.asReadonly();

  load(): void {
    this._loading.set(true);

    firstValueFrom(this.http.get<TenantRequestResponse[]>(`${this.apiUrl}/tenant-requests`))
      .then((rows) => this._requests.set(rows))
      .catch((err) => console.error('Error loading tenant requests', err))
      .finally(() => this._loading.set(false));
  }

  async approve(id: string): Promise<boolean> {
    try {
      await firstValueFrom(this.http.post(`${this.apiUrl}/tenant-requests/${id}/approve`, {}));
      this.load();
      return true;
    } catch {
      return false;
    }
  }

  async reject(id: string, reason: string): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.post(`${this.apiUrl}/tenant-requests/${id}/reject`, { reason }),
      );
      this.load();
      return true;
    } catch {
      return false;
    }
  }
}
