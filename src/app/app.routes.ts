import { Routes } from '@angular/router';
import { LayoutComponent } from './layout/layout.component';
import { authGuard } from './guards/auth.guard';
import { platformOwnerGuard } from './guards/platform-owner.guard';

export const routes: Routes = [
  {
    path: 'login',
    loadComponent: () =>
      import('./pages/login/login.component').then(m => m.LoginComponent),
  },
  {
    path: 'forgot-password',
    loadComponent: () =>
      import('./pages/forgot-password/forgot-password.component').then(m => m.ForgotPasswordComponent),
  },
  {
    path: 'reset-password',
    loadComponent: () =>
      import('./pages/reset-password/reset-password.component').then(m => m.ResetPasswordComponent),
  },
  {
    path: 'accept-invitation',
    loadComponent: () =>
      import('./pages/accept-invitation/accept-invitation.component').then(m => m.AcceptInvitationComponent),
  },
  {
    path: '',
    component: LayoutComponent,
    canActivate: [authGuard],
    children: [
      { path: '', redirectTo: 'pedidos', pathMatch: 'full' },
      {
        path: 'pedidos',
        loadComponent: () =>
          import('./pages/pedidos/pedidos.component').then(m => m.PedidosComponent),
      },
      {
        path: 'cancelados',
        loadComponent: () =>
          import('./pages/cancelados/cancelados.component').then(m => m.CanceladosComponent),
      },
      {
        path: 'historial',
        loadComponent: () =>
          import('./pages/historial/historial.component').then(m => m.HistorialComponent),
      },
      {
        path: 'productos',
        loadComponent: () =>
          import('./pages/menu/menu.component').then(m => m.MenuComponent),
      },
      {
        path: 'usuarios',
        loadComponent: () =>
          import('./pages/usuarios/usuarios.component').then(m => m.UsuariosComponent),
      },
      {
        path: 'auditoria',
        loadComponent: () =>
          import('./pages/auditoria/auditoria.component').then(m => m.AuditoriaComponent),
      },
      {
        path: 'solicitudes',
        canActivate: [platformOwnerGuard],
        loadComponent: () =>
          import('./pages/solicitudes/solicitudes.component').then(m => m.SolicitudesComponent),
      },
      {
        path: 'resumen',
        loadComponent: () =>
          import('./pages/resumen/resumen.component').then(m => m.ResumenComponent),
      },
      {
        path: 'clientes',
        loadComponent: () =>
          import('./pages/clientes/clientes.component').then(m => m.ClientesComponent),
      },
      {
        path: 'restaurante',
        loadComponent: () =>
          import('./pages/restaurante/restaurante.component').then(m => m.RestauranteComponent),
      },
      {
        path: 'whatsapp',
        loadComponent: () =>
          import('./pages/whatsapp/whatsapp.component').then(m => m.WhatsAppComponent),
      },
      {
        path: 'ayuda',
        loadComponent: () =>
          import('./pages/ayuda/ayuda.component').then(m => m.AyudaComponent),
      },
      {
        path: 'estilo',
        loadComponent: () =>
          import('./pages/estilo/estilo.component').then(m => m.EstiloComponent),
      },
    ],
  },
  { path: '**', redirectTo: '' },
];
