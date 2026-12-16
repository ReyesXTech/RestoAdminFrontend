import { Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { ThemeService } from './services/theme.service';
import { ToastContainerComponent } from './shared/components/toast-container/toast-container.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, ToastContainerComponent],
  template: '<router-outlet /><app-toast-container />',
})
export class App {
  // Instancia el servicio al arrancar para aplicar el tema guardado en
  // cualquier ruta, no solo en las pantallas que lo inyectan.
  private readonly theme = inject(ThemeService);
}
