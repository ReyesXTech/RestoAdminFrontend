import { Component, inject } from '@angular/core';
import { ToastService } from '../../../services/toast.service';

/**
 * Único lugar donde se pintan las notificaciones (toasts) de la app.
 * Se monta en el componente raíz para que siempre estén en el mismo sitio y
 * no dependan de la página actual.
 */
@Component({
  selector: 'app-toast-container',
  standalone: true,
  template: `
    <div class="toast-region" aria-live="polite" aria-atomic="false">
      @for (toast of toastService.toasts(); track toast.id) {
        <div
          class="toast"
          [class.toast--success]="toast.type === 'success'"
          [class.toast--error]="toast.type === 'error'"
          [class.toast--info]="toast.type === 'info'"
          role="status"
        >
          <svg class="toast-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
            @if (toast.type === 'success') {
              <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
              <polyline points="22 4 12 14.01 9 11.01" />
            } @else if (toast.type === 'error') {
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="8" x2="12" y2="12" />
              <line x1="12" y1="16" x2="12.01" y2="16" />
            } @else {
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            }
          </svg>

          <span class="toast-message">{{ toast.message }}</span>

          <button
            type="button"
            class="toast-close"
            (click)="toastService.dismiss(toast.id)"
            aria-label="Cerrar notificación"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>
      }
    </div>
  `,
  styles: [
    `
      .toast-region {
        position: fixed;
        right: 1.5rem;
        bottom: 1.5rem;
        z-index: 1300;
        display: flex;
        flex-direction: column;
        align-items: flex-end;
        gap: 0.6rem;
        max-width: min(380px, calc(100vw - 2rem));
        pointer-events: none;
      }

      .toast {
        pointer-events: auto;
        display: flex;
        align-items: center;
        gap: 0.7rem;
        width: 100%;
        padding: 0.8rem 0.9rem 0.8rem 1rem;
        border-radius: var(--radius-lg);
        border: 1px solid var(--border);
        background: var(--bg-raised);
        color: var(--text-primary);
        box-shadow: var(--shadow-lg);
        font-size: var(--text-sm);
        font-weight: var(--weight-semibold);
        line-height: var(--leading-sm);
        animation: toast-in 220ms ease-out;
      }

      .toast--success {
        background: var(--toast-success-bg);
        border-color: transparent;
        color: var(--toast-text);
      }

      .toast--error {
        background: var(--toast-danger-bg);
        border-color: transparent;
        color: var(--toast-text);
      }

      .toast--info {
        background: var(--bg-raised);
        color: var(--text-primary);
        border-color: var(--border);
      }

      .toast-icon {
        width: 1.15rem;
        height: 1.15rem;
        flex-shrink: 0;
      }

      .toast-message {
        flex: 1;
        min-width: 0;
        overflow-wrap: anywhere;
      }

      .toast-close {
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 0.25rem;
        border: none;
        border-radius: var(--radius-sm);
        background: transparent;
        color: inherit;
        opacity: 0.75;
        transition: opacity 150ms ease;
      }

      .toast-close:hover {
        opacity: 1;
      }

      .toast-close svg {
        width: 1rem;
        height: 1rem;
      }

      @keyframes toast-in {
        from {
          opacity: 0;
          transform: translateY(8px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }

      @media (max-width: 640px) {
        .toast-region {
          left: 1rem;
          right: 1rem;
          bottom: 1rem;
          max-width: none;
          align-items: stretch;
        }
      }
    `,
  ],
})
export class ToastContainerComponent {
  readonly toastService = inject(ToastService);
}
