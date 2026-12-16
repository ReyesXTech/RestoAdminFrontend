import {
  Injectable,
  ApplicationRef,
  ComponentRef,
  createComponent,
  EnvironmentInjector,
  OnDestroy,
} from '@angular/core';
import { NavigationStart, Router } from '@angular/router';
import { filter, Subscription } from 'rxjs';
import { TooltipComponent } from '../shared/components/tooltip/tooltip.component';

@Injectable({ providedIn: 'root' })
export class TooltipService implements OnDestroy {
  private tooltipRef: ComponentRef<TooltipComponent> | null = null;
  private hideTimer: ReturnType<typeof setTimeout> | null = null;
  private listenersBound = false;
  private routerSubscription?: Subscription;

  private readonly autoHide = () => this.hide();
  private readonly onScroll = () => this.hide();

  constructor(
    private appRef: ApplicationRef,
    private injector: EnvironmentInjector,
    private router: Router,
  ) {}

  show(text: string, x: number, y: number): void {
    if (!this.tooltipRef) {
      // Crear el componente dinámicamente
      this.tooltipRef = createComponent(TooltipComponent, {
        environmentInjector: this.injector,
        hostElement: document.body.appendChild(document.createElement('div')),
      });
      this.appRef.attachView(this.tooltipRef.hostView);
    }

    this.bindGlobalListeners();

    this.tooltipRef.setInput('text', text);
    this.tooltipRef.setInput('x', x);
    this.tooltipRef.setInput('y', y);
    this.tooltipRef.setInput('visible', true);

    // Red de seguridad: si el botón desaparece sin disparar mouseleave (por
    // ejemplo al recargar la lista), el tooltip no queda pegado en pantalla.
    this.clearTimer();
    this.hideTimer = setTimeout(() => this.hide(), 6000);
  }

  hide(): void {
    this.clearTimer();
    if (this.tooltipRef) {
      this.tooltipRef.setInput('visible', false);
    }
  }

  ngOnDestroy(): void {
    this.clearTimer();
    this.unbindGlobalListeners();
  }

  private readonly onPointerDown = () => this.hide();

  private bindGlobalListeners(): void {
    if (this.listenersBound) return;
    this.listenersBound = true;

    // Un clic, scroll, cambio de tamaño o navegación ocultan el tooltip.
    document.addEventListener('pointerdown', this.onPointerDown, true);
    document.addEventListener('scroll', this.onScroll, true);
    window.addEventListener('resize', this.onScroll);
    window.addEventListener('blur', this.onScroll);

    this.routerSubscription = this.router.events
      .pipe(filter((event) => event instanceof NavigationStart))
      .subscribe(() => this.hide());
  }

  private unbindGlobalListeners(): void {
    if (!this.listenersBound) return;
    this.listenersBound = false;

    document.removeEventListener('pointerdown', this.onPointerDown, true);
    document.removeEventListener('scroll', this.onScroll, true);
    window.removeEventListener('resize', this.onScroll);
    window.removeEventListener('blur', this.onScroll);
    this.routerSubscription?.unsubscribe();
    this.routerSubscription = undefined;
  }

  private clearTimer(): void {
    if (this.hideTimer) {
      clearTimeout(this.hideTimer);
      this.hideTimer = null;
    }
  }
}
