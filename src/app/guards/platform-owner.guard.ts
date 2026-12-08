import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { DataService } from '../services/data.service';

/** Solo el owner de la plataforma puede ver/gestionar las solicitudes de alta. */
export const platformOwnerGuard = () => {
  const dataService = inject(DataService);
  const router = inject(Router);

  if (dataService.currentUser()?.isPlatformOwner) {
    return true;
  }

  router.navigate(['/pedidos']);
  return false;
};
