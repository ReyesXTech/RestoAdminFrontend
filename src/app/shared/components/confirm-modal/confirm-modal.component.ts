import { Component, HostListener, input, output } from '@angular/core';

/**
 * Confirmación propia de la app (nada de confirm() del navegador).
 * Se usa antes de acciones que cambian el estado de forma importante.
 */
@Component({
  selector: 'app-confirm-modal',
  standalone: true,
  template: `
    @if (open()) {
      <div class="confirm-overlay" (click)="onCancel()">
        <div
          class="confirm-card"
          role="dialog"
          aria-modal="true"
          [attr.aria-label]="title()"
          (click)="$event.stopPropagation()"
        >
          <h3 class="confirm-title">{{ title() }}</h3>
          <p class="confirm-message">{{ message() }}</p>
          <div class="confirm-actions">
            <button type="button" class="btn ghost" (click)="onCancel()">
              {{ cancelLabel() }}
            </button>
            <button type="button" class="btn danger" (click)="confirm.emit()">
              {{ confirmLabel() }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styles: [
    `
      .confirm-overlay {
        position: fixed;
        inset: 0;
        z-index: 1400;
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 1rem;
        background: var(--modal-overlay);
        animation: confirm-fade 150ms ease-out;
      }

      .confirm-card {
        width: min(420px, 100%);
        padding: 1.5rem;
        border-radius: var(--radius-xl);
        border: 1px solid var(--border);
        background: var(--bg-raised);
        color: var(--text-primary);
        box-shadow: var(--shadow-xl);
      }

      .confirm-title {
        margin: 0 0 0.5rem;
        font-size: var(--text-lg);
        font-weight: var(--weight-bold);
        line-height: var(--leading-lg);
      }

      .confirm-message {
        margin: 0;
        font-size: var(--text-sm);
        line-height: var(--leading-sm);
        color: var(--text-secondary);
      }

      .confirm-actions {
        display: flex;
        justify-content: flex-end;
        gap: 0.6rem;
        margin-top: 1.25rem;
      }

      .btn {
        border: 1px solid transparent;
        border-radius: 0.6rem;
        padding: 0.6rem 0.9rem;
        font: inherit;
        font-size: var(--text-sm);
        font-weight: var(--weight-semibold);
        cursor: pointer;
      }

      .btn.ghost {
        background: transparent;
        border-color: var(--border);
        color: var(--text-primary);
      }

      .btn.ghost:hover {
        background: var(--bg-subtle);
      }

      .btn.danger {
        background: var(--danger-bg);
        color: var(--danger-text);
      }

      .btn.danger:hover {
        border-color: var(--danger-border);
      }

      @keyframes confirm-fade {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
    `,
  ],
})
export class ConfirmModalComponent {
  open = input(false);
  title = input.required<string>();
  message = input('');
  confirmLabel = input('Confirmar');
  cancelLabel = input('Cancelar');

  confirm = output<void>();
  cancel = output<void>();

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open()) this.onCancel();
  }

  onCancel(): void {
    this.cancel.emit();
  }
}
