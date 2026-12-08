import { InjectionToken } from '@angular/core';
import type { Profile } from '../../shared/profile';
import type { IconName } from '../icon';

interface NotificationText {
  readonly id: string;
  readonly en: string;
}

export interface NotificationEntry {
  readonly id: string;
  readonly source: string;
  readonly icon: IconName;
  readonly actor: Profile;
  readonly title: NotificationText;
  readonly message: NotificationText;
  readonly time: NotificationText;
  readonly path: string;
  readonly read: boolean;
}

interface HeaderContent {
  readonly profile?: Profile;
  readonly notifications?: readonly NotificationEntry[];
}

export const HEADER_CONTENT = new InjectionToken<HeaderContent>('Skyline header content');
