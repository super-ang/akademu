import {
  Component, ChangeDetectionStrategy, computed, ElementRef, inject, input, output, signal,
} from '@angular/core';
import { RouterLink, Router } from '@angular/router';
import { NgTemplateOutlet } from '@angular/common';
import { Icon } from '../icon';
import { COLOR_PRESETS, LayoutPreferences } from '../layout-preferences';
import { HOME_NAVIGATION, NAVIGATION_ITEMS } from '../navigation';
import { ProfileAvatar } from '../../shared/profile-avatar';
import { AuthStore } from '../../auth/auth-store';
import { HEADER_CONTENT, NotificationEntry } from './header-content';

type HeaderPanel = 'search' | 'language' | 'notifications' | 'profile' | 'settings';

@Component({
  selector: 'app-header',
  imports: [RouterLink, Icon, NgTemplateOutlet, ProfileAvatar],
  templateUrl: './header.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './header.css',
  host: {
    '(document:click)': 'onDocumentClick($event)',
    '(document:keydown.escape)': 'onEscape()',
    '(mouseover)': 'resetTooltip($event)',
    '(focusin)': 'resetTooltip($event)',
  },
})
export class Header {
  readonly sidebarExpanded = input(true);
  readonly sidebarToggle = output<void>();
  readonly preferences = inject(LayoutPreferences);
  readonly colorOptions = Object.values(COLOR_PRESETS);
  readonly homeLabel = HOME_NAVIGATION.label;
  private readonly content = inject(HEADER_CONTENT, { optional: true });
  private readonly auth = inject(AuthStore);
  private readonly router = inject(Router);
  readonly profile = computed(() => this.auth.user());
  readonly showNotifications = this.content?.notifications !== undefined;
  readonly activePanel = signal<HeaderPanel | null>(null);
  readonly tooltipsHidden = signal(false);
  readonly query = signal('');
  readonly avatarLoadFailed = signal(false);
  readonly notifications = signal<readonly NotificationEntry[]>(this.content?.notifications ?? []);
  readonly unreadCount = computed(() => this.notifications().filter((notification) => !notification.read).length);
  readonly notificationLabel = computed(() =>
    `${this.preferences.text('Notifikasi', 'Notifications')}, ${this.unreadCount()} ${this.preferences.text('belum dibaca', 'unread')}`);
  readonly searchResults = computed(() => {
    const query = this.query().trim().toLowerCase();
    return NAVIGATION_ITEMS.filter((item) => `${item.label} ${item.path}`.toLowerCase().includes(query));
  });
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  togglePanel(panel: HeaderPanel): void {
    this.activePanel.update((active) => active === panel ? null : panel);
  }

  logout(): void {
    this.auth.logout();
    this.closePanel();
    void this.router.navigateByUrl('/');
  }

  openNotification(id: string): void {
    if (!this.notifications().some((notification) => notification.id === id)) {
      throw new Error('Unknown notification.');
    }
    this.notifications.update((notifications) => notifications.map((notification) =>
      notification.id === id ? { ...notification, read: true } : notification));
    this.closePanel(true);
  }

  markAllNotificationsRead(): void {
    this.notifications.update((notifications) => notifications.map((notification) => ({ ...notification, read: true })));
  }

  search(event: Event): void {
    event.preventDefault();
    this.activePanel.set('search');
  }

  closePanel(returnFocus = false): void {
    const panel = this.activePanel();
    this.activePanel.set(null);
    if (returnFocus && panel) {
      this.element.nativeElement.querySelector<HTMLElement>(`[data-panel="${panel}"]`)?.focus();
    }
  }

  onEscape(): void {
    this.closePanel(true);
    this.tooltipsHidden.set(true);
  }

  resetTooltip(event: MouseEvent | FocusEvent): void {
    const trigger = event.target instanceof Element ? event.target.closest('.tooltip-trigger') : null;
    if (trigger && (!(event.relatedTarget instanceof Node) || !trigger.contains(event.relatedTarget))) {
      this.tooltipsHidden.set(false);
    }
  }

  onDocumentClick(event: Event): void {
    if (event.target instanceof Node && !this.element.nativeElement.contains(event.target)) {
      this.closePanel();
    }
  }

  focusSidebarToggle(): void {
    this.element.nativeElement.querySelector<HTMLButtonElement>('.sidebar-toggle')?.focus();
  }
}
