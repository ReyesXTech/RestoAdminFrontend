import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { TenantProfile, UpdateTenantProfileRequest } from '../models';

@Injectable({ providedIn: 'root' })
export class TenantProfileService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  async get(): Promise<TenantProfile | null> {
    try {
      return await firstValueFrom(this.http.get<TenantProfile>(`${this.apiUrl}/tenant/profile`));
    } catch {
      return null;
    }
  }

  async save(profile: UpdateTenantProfileRequest): Promise<boolean> {
    try {
      await firstValueFrom(this.http.put<void>(`${this.apiUrl}/tenant/profile`, profile));
      return true;
    } catch {
      return false;
    }
  }
}
