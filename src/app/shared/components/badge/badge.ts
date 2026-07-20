import { ChangeDetectionStrategy, Component, input } from '@angular/core';

export type BadgeTone = 'neutral' | 'blue' | 'amber' | 'violet' | 'teal' | 'red';

@Component({
  selector: 'app-badge',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `<span class="badge" [class]="'tone-' + tone()"><ng-content /></span>`,
  styles: [
    `
      .badge {
        display: inline-flex;
        align-items: center;
        padding: 0.2rem 0.6rem;
        border-radius: 999px;
        font-size: 0.72rem;
        font-weight: 600;
        letter-spacing: 0.02em;
        white-space: nowrap;
      }
      .tone-neutral {
        background: #eef0f3;
        color: #4b5567;
      }
      .tone-blue {
        background: #e8eefd;
        color: #2f5cd6;
      }
      .tone-amber {
        background: #fdf1de;
        color: #b3781a;
      }
      .tone-violet {
        background: #f4e9fb;
        color: #8a3fbf;
      }
      .tone-teal {
        background: #dff3ee;
        color: #0b7d68;
      }
      .tone-red {
        background: #fbe6e8;
        color: #b32e3b;
      }
    `,
  ],
})
export class Badge {
  readonly tone = input<BadgeTone>('neutral');
}
