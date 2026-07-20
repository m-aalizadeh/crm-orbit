import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-stat-card',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="card">
      <div class="top">
        <span class="label">{{ label() }}</span>
        <span class="icon" [style.background]="accent() + '1a'" [style.color]="accent()">{{
          icon()
        }}</span>
      </div>
      <div class="value">{{ value() }}</div>
      @if (hint()) {
        <div class="hint">{{ hint() }}</div>
      }
    </div>
  `,
  styles: [
    `
      .card {
        background: var(--surface);
        border: 1px solid var(--border);
        border-radius: 14px;
        padding: 1.1rem 1.25rem;
        display: flex;
        flex-direction: column;
        gap: 0.6rem;
        min-width: 0;
      }
      .top {
        display: flex;
        align-items: center;
        justify-content: space-between;
      }
      .label {
        font-size: 0.78rem;
        font-weight: 600;
        color: var(--text-muted);
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .icon {
        width: 30px;
        height: 30px;
        border-radius: 9px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        font-size: 0.95rem;
      }
      .value {
        font-family: var(--font-display);
        font-size: 1.7rem;
        font-weight: 600;
        color: var(--text);
        line-height: 1;
      }
      .hint {
        font-size: 0.78rem;
        color: var(--text-muted);
      }
    `,
  ],
})
export class StatCard {
  readonly label = input.required<string>();
  readonly value = input.required<string>();
  readonly hint = input<string>('');
  readonly icon = input<string>('◆');
  readonly accent = input<string>('#0E9F86');
}
