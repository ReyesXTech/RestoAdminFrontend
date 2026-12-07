import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { AnalyticsSummary } from '../models';

@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  private _summary = signal<AnalyticsSummary | null>(null);
  readonly summary = this._summary.asReadonly();

  private _loading = signal(false);
  readonly loading = this._loading.asReadonly();

  load(days = 7): void {
    this._loading.set(true);

    firstValueFrom(this.http.get<AnalyticsSummary>(`${this.apiUrl}/analytics/summary?days=${days}`))
      .then((data) => this._summary.set(data))
      .catch((err) => console.error('Error loading analytics', err))
      .finally(() => this._loading.set(false));
  }
}
