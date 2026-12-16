import { Directive, ElementRef, HostListener, inject, input } from '@angular/core';
import { TooltipService } from '../../services/tooltip.service';

/**
 * Muestra el tooltip global (el mismo estilo de la app) al pasar el mouse o
 * enfocar el elemento. Uso: <button [appTooltip]="'Eliminar'">...</button>
 */
@Directive({
  selector: '[appTooltip]',
  standalone: true,
})
export class TooltipDirective {
  private readonly el = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly tooltip = inject(TooltipService);

  readonly appTooltip = input.required<string>();

  @HostListener('mouseenter')
  onMouseEnter(): void {
    this.show();
  }

  @HostListener('mouseleave')
  onMouseLeave(): void {
    this.tooltip.hide();
  }

  @HostListener('click')
  onClick(): void {
    // Al pulsar, el tooltip se oculta (el texto puede cambiar tras la acción).
    this.tooltip.hide();
  }

  @HostListener('focus')
  onFocus(): void {
    // Solo cuando el foco llega por teclado. El foco programático (p. ej. el
    // botón de cerrar de un modal al abrirse) no debe mostrar el tooltip.
    if (this.el.nativeElement.matches(':focus-visible')) {
      this.show();
    }
  }

  @HostListener('blur')
  onBlur(): void {
    this.tooltip.hide();
  }

  private show(): void {
    const text = this.appTooltip();
    if (!text) return;

    const rect = this.el.nativeElement.getBoundingClientRect();
    this.tooltip.show(text, rect.left + rect.width / 2, rect.top - 8);
  }
}
