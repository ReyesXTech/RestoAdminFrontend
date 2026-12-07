// ==========================================
// SESIÓN CON COOKIES httpOnly
// ==========================================
// 1. Añade withCredentials a todas las peticiones (la cookie viaja sola).
// 2. Si una petición devuelve 401, intenta renovar la sesión una vez con el
//    refresh token y reintenta. El token nunca es accesible desde JavaScript.
// ==========================================

import { inject } from '@angular/core';
import { HttpEvent, HttpHandlerFn, HttpRequest } from '@angular/common/http';
import { Observable, from, throwError } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { AuthService } from '../services/auth.service';

export function jwtInterceptorFn(
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
): Observable<HttpEvent<unknown>> {
  const authService = inject(AuthService);
  const withCredentialsReq = req.clone({ withCredentials: true });

  return next(withCredentialsReq).pipe(
    catchError((error) => {
      // No reintentar en los propios endpoints de auth (evita bucles).
      const isAuthCall = req.url.includes('/auth/');

      if (error?.status === 401 && !isAuthCall) {
        return from(authService.refresh()).pipe(
          switchMap((renewed) =>
            renewed
              ? next(req.clone({ withCredentials: true }))
              : throwError(() => error),
          ),
        );
      }

      return throwError(() => error);
    }),
  );
}
