import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { LoginCommand, LoginResponse, SessionInfo, UserResponse } from '../models';

interface MeResponse {
  id: string;
  fullName: string;
  email?: string | null;
  role: string;
  tenantId: string;
  isPlatformOwner?: boolean;
}

/**
 * Sesión con cookies httpOnly.
 *
 * El token NO se guarda en JavaScript: viaja en cookies que el navegador envía
 * solas (withCredentials). Si el access caduca, se renueva con /auth/refresh.
 * En localStorage solo queda el usuario (dato no sensible) para pintar la UI
 * más rápido; el servidor siempre valida con /auth/me.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private router = inject(Router);
  private apiUrl = environment.apiUrl;

  private _isLoggedIn = signal<boolean>(false);
  readonly isLoggedIn = this._isLoggedIn.asReadonly();

  private _currentUser = signal<UserResponse | null>(null);
  readonly currentUser = this._currentUser.asReadonly();

  constructor() {
    if (typeof window !== 'undefined') {
      this.restoreSession();
    }
  }

  private restoreSession(): void {
    const stored = localStorage.getItem('user');
    if (stored) {
      try {
        this._currentUser.set(JSON.parse(stored));
        this._isLoggedIn.set(true);
      } catch {
        localStorage.removeItem('user');
      }
    }
    // Valida la cookie contra el servidor (y renueva si hace falta).
    void this.validateSession();
  }

  private async validateSession(): Promise<void> {
    try {
      const me = await firstValueFrom(
        this.http.get<MeResponse>(`${this.apiUrl}/auth/me`, { withCredentials: true }),
      );
      this.applyUser(me);
    } catch {
      const renewed = await this.refresh();
      if (!renewed) this.clearAuth(false);
    }
  }

  async login(credentials: LoginCommand): Promise<boolean> {
    try {
      const response = await firstValueFrom(
        this.http.post<LoginResponse>(`${this.apiUrl}/auth/login`, credentials, {
          withCredentials: true,
        }),
      );
      this.applyLogin(response);
      return true;
    } catch {
      return false;
    }
  }

  /** Renueva la sesión con el refresh token (cookie httpOnly). */
  async refresh(): Promise<boolean> {
    try {
      const response = await firstValueFrom(
        this.http.post<LoginResponse>(`${this.apiUrl}/auth/refresh`, {}, { withCredentials: true }),
      );
      this.applyLogin(response);
      return true;
    } catch {
      return false;
    }
  }

  async logout(): Promise<void> {
    try {
      await firstValueFrom(
        this.http.post(`${this.apiUrl}/auth/logout`, {}, { withCredentials: true }),
      );
    } catch {
      // Aunque falle, cerramos la sesión local.
    }
    this.clearAuth(true);
  }

  async forgotPassword(email: string): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.post(`${this.apiUrl}/auth/forgot-password`, { email }),
      );
      return true;
    } catch {
      return false;
    }
  }

  async resetPassword(token: string, newPassword: string): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.post(`${this.apiUrl}/auth/reset-password`, { token, newPassword }),
      );
      return true;
    } catch {
      return false;
    }
  }

  async acceptInvitation(token: string, password: string): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.post(`${this.apiUrl}/auth/accept-invitation`, { token, password }),
      );
      return true;
    } catch {
      return false;
    }
  }

  getSessions(): Promise<SessionInfo[]> {
    return firstValueFrom(
      this.http.get<SessionInfo[]>(`${this.apiUrl}/auth/sessions`, { withCredentials: true }),
    );
  }

  async revokeSession(id: string): Promise<boolean> {
    try {
      await firstValueFrom(
        this.http.delete(`${this.apiUrl}/auth/sessions/${id}`, { withCredentials: true }),
      );
      return true;
    } catch {
      return false;
    }
  }

  private applyLogin(response: LoginResponse): void {
    this.applyUser({
      id: response.userId,
      fullName: response.fullName,
      email: response.email ?? null,
      role: response.role,
      isPlatformOwner: response.isPlatformOwner ?? false,
    });
  }

  private applyUser(u: {
    id: string;
    fullName: string;
    email?: string | null;
    role: string;
    isPlatformOwner?: boolean;
  }): void {
    const user: UserResponse = {
      id: u.id,
      fullName: u.fullName,
      email: u.email ?? null,
      phone: null,
      role: u.role as never,
      createdAtUtc: '',
      lastLoginUtc: null,
      isActive: true,
      isPlatformOwner: u.isPlatformOwner ?? false,
    };

    this._currentUser.set(user);
    this._isLoggedIn.set(true);

    if (typeof window !== 'undefined') {
      localStorage.setItem('user', JSON.stringify(user));
    }
  }

  private clearAuth(redirect: boolean): void {
    this._currentUser.set(null);
    this._isLoggedIn.set(false);

    if (typeof window !== 'undefined') {
      localStorage.removeItem('user');
    }

    if (redirect) {
      this.router.navigate(['/login']);
    }
  }
}
