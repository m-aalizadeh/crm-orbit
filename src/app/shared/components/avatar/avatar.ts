import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { InitialsPipe } from '../../pipes/pipes';

const PALETTE = ['#0E9F86', '#4E7FE8', '#E8A33D', '#B36BD4', '#D64550', '#2F9BB0'];

@Component({
  selector: 'app-avatar',
  standalone: true,
  imports: [InitialsPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: ` <span class="avatar" [style.background]="color()">{{ name() | initials }}</span> `,
  styles: [
    `
      .avatar {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: var(--avatar-size, 36px);
        height: var(--avatar-size, 36px);
        border-radius: 50%;
        color: white;
        font-weight: 600;
        font-size: 0.8rem;
        letter-spacing: 0.02em;
        flex-shrink: 0;
      }
    `,
  ],
})
export class Avatar {
  readonly name = input.required<string>();

  readonly color = computed(() => {
    const str = this.name();
    let hash = 0;
    for (let i = 0; i < str.length; i++) hash = str.charCodeAt(i) + ((hash << 5) - hash);
    return PALETTE[Math.abs(hash) % PALETTE.length];
  });
}
