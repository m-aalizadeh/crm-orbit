import { ChangeDetectionStrategy, inject, Component } from '@angular/core';
import { ToastService } from '../../../core/services/toast.service';

@Component({
  selector: 'app-toast-container',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<div class="stack">
    @for (toast of toastService.toasts(); track toast.id) {
      <div class="toast" [class]="'tone-' + toast.kind">
        <span>{{ toast.message }}</span>
        <button type="button" (click)="toastService.dismiss(toast.id)" aria-label="Dismiss">
          ✕
        </button>
      </div>
    }
  </div>`,
  styles: [
    `
      .stack {
        position: fixed;
        bottom: 1.25rem;
        right: 1.25rem;
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
        z-index: 200;
        max-width: 340px;
      }
      .toast {
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 0.75rem;
        padding: 0.7rem 0.9rem;
        border-radius: 10px;
        font-size: 0.85rem;
        color: white;
        box-shadow: 0 10px 30px rgba(18, 22, 31, 0.2);
        animation: slide-in 0.2s ease-out;
      }
      .tone-success {
        background: #0e9f86;
      }
      .tone-error {
        background: #d64550;
      }
      .tone-info {
        background: #1b2430;
      }
      button {
        background: none;
        border: none;
        color: inherit;
        opacity: 0.75;
        cursor: pointer;
        font-size: 0.8rem;
      }
      button:hover {
        opacity: 1;
      }
      @keyframes slide-in {
        from {
          opacity: 0;
          transform: translateX(12px);
        }
        to {
          opacity: 1;
          transform: translateX(0);
        }
      }
    `,
  ],
})
export class ToastContainer {
  readonly toastService = inject(ToastService);
}
