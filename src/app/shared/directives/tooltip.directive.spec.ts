import { Component } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { TooltipDirective } from './tooltip.directive';
import { TooltipService } from '../../services/tooltip.service';

@Component({
  standalone: true,
  imports: [TooltipDirective],
  template: '<button appTooltip="Editar">Editar</button>',
})
class HostComponent {}

describe('TooltipDirective', () => {
  let fixture: ComponentFixture<HostComponent>;
  let tooltip: { show: ReturnType<typeof vi.fn>; hide: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    tooltip = { show: vi.fn(), hide: vi.fn() };

    await TestBed.configureTestingModule({
      imports: [HostComponent],
      providers: [{ provide: TooltipService, useValue: tooltip }],
    }).compileComponents();

    fixture = TestBed.createComponent(HostComponent);
    fixture.detectChanges();
  });

  it('muestra el tooltip al pasar el ratón con el texto y la posición del botón', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');

    button.dispatchEvent(new MouseEvent('mouseenter'));

    expect(tooltip.show).toHaveBeenCalledWith('Editar', expect.any(Number), expect.any(Number));
  });

  it('oculta el tooltip al salir, hacer clic o perder el foco', () => {
    const button: HTMLButtonElement = fixture.nativeElement.querySelector('button');

    button.dispatchEvent(new MouseEvent('mouseleave'));
    button.dispatchEvent(new MouseEvent('click'));
    button.dispatchEvent(new Event('blur'));

    expect(tooltip.hide).toHaveBeenCalledTimes(3);
  });
});
