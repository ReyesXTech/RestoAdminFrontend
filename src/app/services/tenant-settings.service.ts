import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { TenantSettings } from '../models';

@Injectable({ providedIn: 'root' })
export class TenantSettingsService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  private _settings = signal<TenantSettings | null>(null);
  readonly settings = this._settings.asReadonly();

  private _loading = signal(false);
  readonly loading = this._loading.asReadonly();

  load(): void {
    this._loading.set(true);

    firstValueFrom(this.http.get<TenantSettings>(`${this.apiUrl}/tenant/settings`))
      .then((data) => this._settings.set(data))
      .catch((err) => console.error('Error loading tenant settings', err))
      .finally(() => this._loading.set(false));
  }

  async save(paymentInstructions: string | null, deliveryEstimateMinutes: number | null): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.put<void>(`${this.apiUrl}/tenant/settings`, {
          paymentInstructions,
          deliveryEstimateMinutes,
        }),
      );
      this.load();
      return true;
    } catch {
      return false;
    }
  }
}
