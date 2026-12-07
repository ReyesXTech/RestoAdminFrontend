import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-estilo',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './estilo.component.html',
  styleUrls: ['./estilo.component.scss'],
})
export class EstiloComponent {
  readonly typeScale = [
    { token: '--text-xs', size: '12 / 16', use: 'Badges, metadatos, timestamps' },
    { token: '--text-sm', size: '14 / 20', use: 'Texto secundario, tablas, labels' },
    { token: '--text-base', size: '16 / 24', use: 'Cuerpo, inputs, botones' },
    { token: '--text-lg', size: '18 / 28', use: 'Subtítulos, nombre del cliente' },
    { token: '--text-xl', size: '20 / 28', use: 'Título de tarjeta' },
    { token: '--text-2xl', size: '24 / 32', use: 'Título de página' },
    { token: '--text-3xl', size: '30 / 38', use: 'Total destacado / display' },
  ];

  readonly surfaces = [
    { token: '--bg-canvas', label: 'Canvas (fondo de la app)' },
    { token: '--bg-surface', label: 'Superficie (tarjetas, tablas)' },
    { token: '--bg-subtle', label: 'Superficie sutil (headers de tabla)' },
    { token: '--border', label: 'Borde' },
    { token: '--border-strong', label: 'Borde fuerte' },
  ];

  readonly textColors = [
    { token: '--text-primary', label: 'Texto principal' },
    { token: '--text-secondary', label: 'Texto secundario' },
    { token: '--text-muted', label: 'Texto atenuado' },
    { token: '--brand', label: 'Marca' },
  ];

  readonly statusColors = [
    { token: '--success', bg: '--success-bg', text: '--success-text', label: 'Éxito' },
    { token: '--warning', bg: '--warning-bg', text: '--warning-text', label: 'Aviso' },
    { token: '--danger', bg: '--danger-bg', text: '--danger-text', label: 'Peligro' },
    { token: '--info', bg: '--info-bg', text: '--info-text', label: 'Información' },
  ];

  readonly spacing = [4, 8, 12, 16, 24, 32, 48];
}
