import { ChangeDetectionStrategy, Component, output } from '@angular/core';

@Component({
  selector: 'app-modal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="backdrop" (click)="close.emit()">
      <div class="panel" (click)="$event.stopPropagation()">
        <ng-content />
      </div>
    </div>
  `,
  styles: [
    `
      .backdrop {
        position: fixed;
        inset: 0;
        background: rgba(18, 22, 31, 0.5);
        display: flex;
        align-items: flex-start;
        justify-content: center;
        padding: 6vh 1rem;
        z-index: 100;
        animation: fade 0.15s ease-out;
      }
      .panel {
        background: var(--surface);
        border-radius: 16px;
        width: 100%;
        max-width: 520px;
        max-height: 88vh;
        overflow-y: auto;
        box-shadow: 0 20px 60px rgba(18, 22, 31, 0.25);
        animation: rise 0.18s ease-out;
      }
      @keyframes fade {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      @keyframes rise {
        from {
          opacity: 0;
          transform: translateY(8px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
    `,
  ],
})
export class Modal {
  readonly close = output<void>();
}
