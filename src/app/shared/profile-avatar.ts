import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import type { Profile } from './profile';
import { LayoutPreferences } from '../layout/layout-preferences';

@Component({
  selector: 'app-profile-avatar',
  template: `
    @if (failed()) {
      <span role="img" [attr.aria-label]="label()" [attr.title]="showTooltip() ? label() : null">{{ profile().initials }}</span>
    } @else {
      <img [src]="profile().photoUrl" [alt]="profile().name" [attr.title]="showTooltip() ? profile().name : null"
        width="80" height="80" loading="lazy" decoding="async" referrerpolicy="no-referrer" draggable="false"
        (error)="failedUrl.set(profile().photoUrl)">
    }
  `,
  styles: `
    :host { display: inline-flex; inline-size: var(--avatar-size, 38px); block-size: var(--avatar-size, 38px); flex-shrink: 0; border-radius: 50%; background: var(--skyline-canvas); color: var(--skyline-text); vertical-align: middle; }
    img, span { inline-size: 100%; block-size: 100%; border-radius: inherit; }
    img { display: block; object-fit: cover; }
    span { display: grid; place-items: center; font-size: 11px; font-weight: 700; }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProfileAvatar {
  readonly profile = input.required<Profile>();
  readonly showTooltip = input(true);
  readonly failedUrl = signal<string | null>(null);
  private readonly preferences = inject(LayoutPreferences);
  readonly failed = computed(() => this.failedUrl() === this.profile().photoUrl);
  readonly label = computed(() => `${this.profile().name}: ${this.preferences.text(
    'Foto profil tidak tersedia', 'Profile photo unavailable',
  )}`);
}
