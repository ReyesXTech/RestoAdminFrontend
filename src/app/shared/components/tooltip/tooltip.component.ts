import { Component, Input } from '@angular/core';

@Component({
  selector: 'app-global-tooltip',
  standalone: true,
  template: `
    <div class="global-tooltip" [class.visible]="visible" [style.left.px]="x" [style.top.px]="y">
      {{ text }}
    </div>
  `,
  styles: [
    `
      .global-tooltip {
        position: fixed;
        transform: translate(-50%, -100%);
        margin-top: -8px;
        padding: 0.35rem 0.65rem;
        border-radius: var(--radius-md);
        background: var(--tooltip-bg);
        color: var(--text-on-brand);
        font-size: var(--text-xs);
        font-weight: var(--weight-medium);
        line-height: var(--leading-xs);
        white-space: nowrap;
        box-shadow: var(--shadow-md);
        opacity: 0;
        visibility: hidden;
        transition:
          opacity 0.15s,
          visibility 0.15s;
        pointer-events: none;
        z-index: 99999;
      }
      .global-tooltip::after {
        content: '';
        position: absolute;
        top: 100%;
        left: 50%;
        transform: translateX(-50%);
        border: 4px solid transparent;
        border-top-color: var(--tooltip-bg);
      }
      .global-tooltip.visible {
        opacity: 1;
        visibility: visible;
      }
    `,
  ],
})
export class TooltipComponent {
  @Input() text: string = '';
  @Input() x: number = 0;
  @Input() y: number = 0;
  @Input() visible: boolean = false;
}
