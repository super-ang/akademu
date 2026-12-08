import {
  afterRenderEffect, Component, ChangeDetectionStrategy, computed, ElementRef, inject, input,
  OnChanges, output, signal, untracked,
} from '@angular/core';
import { NavigationEnd, Router, RouterLink, RouterLinkActive } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Icon } from '../icon';
import { LayoutPreferences, SidebarMode } from '../layout-preferences';
import { COMPONENT_NAVIGATION, EXTRAS_NAVIGATION, HOME_NAVIGATION, MAIN_NAVIGATION, UI_ELEMENT_NAVIGATION } from '../navigation';

type NavigationGroup = 'ui' | 'maps' | 'extras';

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive, Icon],
  templateUrl: './sidebar.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './sidebar.css',
  host: {
    '(document:keydown.escape)': 'closeMenus(true)',
    '(document:click)': 'onDocumentClick($event)',
    '(window:resize)': 'positionMenuTooltips()',
  },
})
export class Sidebar implements OnChanges {
  readonly collapsed = input(false);
  readonly mode = input<SidebarMode>('vertical');
  readonly isFlyout = computed(() => this.collapsed() || this.mode() === 'horizontal');
  readonly navigate = output<void>();
  readonly preferences = inject(LayoutPreferences);
  readonly homeLabel = HOME_NAVIGATION.label;
  readonly mainItems = MAIN_NAVIGATION;
  readonly componentItems = COMPONENT_NAVIGATION;
  readonly extrasItems = EXTRAS_NAVIGATION;
  readonly uiItems = UI_ELEMENT_NAVIGATION;
  readonly componentStart = this.mainItems.length + Number(this.uiItems.length > 0);
  readonly extrasStart = this.componentStart + this.componentItems.length;
  readonly hasMoreMenu = this.extrasStart + Number(this.extrasItems.length > 0) > 1;
  readonly router = inject(Router);
  readonly currentPath = signal(this.router.url);
  readonly uiExpanded = signal(this.router.url.startsWith('/ui-elements/'));
  readonly mapsExpanded = signal(this.router.url.startsWith('/maps/'));
  readonly extrasExpanded = signal(this.isExtrasPath(this.router.url));
  private readonly activeFlyout = signal<NavigationGroup | null>(null);
  readonly flyoutOpen = computed(() => this.activeFlyout() === 'ui');
  readonly mapsFlyoutOpen = computed(() => this.activeFlyout() === 'maps');
  readonly extrasFlyoutOpen = computed(() => this.activeFlyout() === 'extras');
  readonly extrasActive = computed(() => this.isExtrasPath(this.currentPath()));
  readonly flyoutPosition = signal<{ top: string; start: string } | null>(null);
  readonly visibleCount = signal(this.extrasStart);
  readonly moreOpen = signal(false);
  readonly morePosition = signal<{ top: string; start: string } | null>(null);
  readonly overflowMain = computed(() => this.mainItems.slice(this.visibleCount()));
  readonly overflowUi = computed(() => this.uiItems.length > 0 && this.visibleCount() <= this.mainItems.length);
  readonly overflowComponents = computed(() =>
    this.componentItems.slice(Math.max(0, this.visibleCount() - this.componentStart)));
  readonly overflowExtras = computed(() => this.isOverflow(this.extrasStart) ? this.extrasItems : []);
  readonly overflowActive = computed(() => {
    const path = this.currentPath().split(/[?#]/)[0];
    return [...this.overflowMain(), ...this.overflowComponents(), ...this.overflowExtras()].some((item) =>
      item.path === path || (item.path !== '/' && path.startsWith(`${item.path}/`))
      || item.children?.some((child) => child.path === path))
      || (this.overflowUi() && path.startsWith('/ui-elements/'));
  });
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);

  constructor() {
    this.router.events.pipe(takeUntilDestroyed()).subscribe((event) => {
      if (event instanceof NavigationEnd && event.urlAfterRedirects.startsWith('/ui-elements/')) {
        this.uiExpanded.set(true);
      }
      if (event instanceof NavigationEnd) {
        if (event.urlAfterRedirects.startsWith('/maps/')) { this.mapsExpanded.set(true); }
        if (this.isExtrasPath(event.urlAfterRedirects)) { this.extrasExpanded.set(true); }
        this.currentPath.set(event.urlAfterRedirects);
        this.closeMenus();
      }
    });
    afterRenderEffect((onCleanup) => {
      if (this.mode() !== 'horizontal') {
        const collapsed = this.collapsed();
        this.preferences.compact();
        this.preferences.rtl();
        const activeFlyout = this.activeFlyout();
        untracked(() => {
          this.positionMenuTooltips();
          if (collapsed && activeFlyout) { this.positionFlyout(activeFlyout); }
        });
        return;
      }
      if (!this.hasMoreMenu) { return; }
      const root = this.element.nativeElement;
      const navigation = root.querySelector<HTMLElement>('.sidebar-navigation');
      const more = root.querySelector<HTMLButtonElement>('.more-toggle');
      const browser = root.ownerDocument.defaultView;
      if (!navigation || !more || !browser) {
        throw new Error('Horizontal navigation requires its menu controls and a browser viewport.');
      }
      const items = Array.from(root.querySelectorAll<HTMLElement>('.horizontal-item'));
      const updateFit = () => {
        const styles = browser.getComputedStyle(navigation);
        const available = navigation.clientWidth
          - (Number.parseFloat(styles.paddingLeft) || 0) - (Number.parseFloat(styles.paddingRight) || 0);
        const gap = Number.parseFloat(styles.columnGap) || 0;
        let width = more.getBoundingClientRect().width;
        let count = 0;
        // Keep at least one entry in More even when the entire menu fits.
        for (const item of items.slice(0, -1)) {
          const next = width + gap + item.getBoundingClientRect().width;
          if (next > available) {
            break;
          }
          width = next;
          count++;
        }
        if (count !== this.visibleCount()) {
          this.closeMenus();
          this.visibleCount.set(count);
        } else {
          if (this.moreOpen()) {
            this.morePosition.set(this.overlayPosition(more));
          }
          if (this.activeFlyout()) {
            this.positionFlyout();
          }
        }
      };
      const observer = new ResizeObserver(updateFit);
      for (const target of [navigation, more, ...items]) {
        observer.observe(target);
      }
      untracked(updateFit);
      onCleanup(() => observer.disconnect());
    });
  }

  ngOnChanges(): void {
    this.closeMenus();
    this.flyoutPosition.set(null);
    this.morePosition.set(null);
  }

  positionMenuTooltip(event: Event): void {
    if (!this.collapsed() || this.mode() !== 'vertical') { return; }
    const trigger = event.target instanceof Element ? event.target.closest<HTMLElement>('.menu-item') : null;
    if (trigger) { this.positionMenuTooltipFor(trigger); }
  }

  positionMenuTooltips(): void {
    if (!this.collapsed() || this.mode() !== 'vertical') { return; }
    for (const trigger of this.element.nativeElement.querySelectorAll<HTMLElement>('.sidebar-navigation .menu-item')) {
      this.positionMenuTooltipFor(trigger);
    }
  }

  onNavigationScroll(): void {
    this.closeMenus();
    this.positionMenuTooltips();
  }

  private positionMenuTooltipFor(trigger: HTMLElement): void {
    const sidebar = trigger.closest<HTMLElement>('.sidebar');
    const browser = trigger.ownerDocument.defaultView;
    if (!sidebar || !browser) {
      throw new Error('Sidebar labels require their sidebar and a browser viewport.');
    }
    const bounds = trigger.getBoundingClientRect();
    const rail = sidebar.getBoundingClientRect();
    const start = this.preferences.rtl() ? browser.innerWidth - rail.left + 8 : rail.right + 8;
    trigger.style.setProperty('--sidebar-tooltip-top', `${bounds.top + bounds.height / 2}px`);
    trigger.style.setProperty('--sidebar-tooltip-start', `${start}px`);
  }

  isOverflow(index: number): boolean {
    return this.mode() === 'horizontal' && index >= this.visibleCount();
  }

  toggleUi(): void {
    this.toggleGroup('ui');
  }

  toggleMaps(): void {
    this.toggleGroup('maps');
  }

  toggleExtras(): void {
    this.toggleGroup('extras');
  }

  private toggleGroup(group: NavigationGroup): void {
    if (this.isFlyout()) {
      this.closeMore();
      this.activeFlyout.update((active) => active === group ? null : group);
      if (this.activeFlyout()) { this.positionFlyout(group); }
    } else {
      const expanded = group === 'ui' ? this.uiExpanded
        : group === 'maps' ? this.mapsExpanded : this.extrasExpanded;
      expanded.update((value) => !value);
    }
  }

  openFlyout(group: NavigationGroup = 'ui'): void {
    if (this.isFlyout()) {
      this.closeMore();
      this.activeFlyout.set(group);
      this.positionFlyout(group);
    }
  }

  closeFlyout(returnFocus = false, group?: NavigationGroup): void {
    const active = this.activeFlyout();
    if (group && active !== group) { return; }
    this.activeFlyout.set(null);
    if (active && returnFocus) {
      this.element.nativeElement.querySelector<HTMLButtonElement>(`[data-navigation-group="${active}"] .submenu-toggle`)?.focus();
    }
  }

  closeMenus(returnFocus = false): void {
    this.closeMore(returnFocus);
    this.closeFlyout(returnFocus);
  }

  toggleMore(): void {
    const trigger = this.element.nativeElement.querySelector<HTMLButtonElement>('.more-toggle');
    if (!trigger) {
      throw new Error('The More menu requires its toggle button.');
    }
    this.closeFlyout();
    this.morePosition.set(this.overlayPosition(trigger));
    this.moreOpen.update((open) => !open);
  }

  closeMore(returnFocus = false): void {
    const wasOpen = this.moreOpen();
    this.moreOpen.set(false);
    if (wasOpen && returnFocus) {
      this.element.nativeElement.querySelector<HTMLButtonElement>('.more-toggle')?.focus();
    }
  }

  onMenuFocusOut(event: FocusEvent): void {
    if (event.currentTarget instanceof HTMLElement
      && (!(event.relatedTarget instanceof Node) || !event.currentTarget.contains(event.relatedTarget))) {
      this.closeMenus();
    }
  }

  onDocumentClick(event: Event): void {
    const section = this.element.nativeElement.querySelector(`[data-navigation-group="${this.activeFlyout()}"]`);
    if (event.target instanceof Node && !section?.contains(event.target)) {
      this.closeFlyout();
    }
    const more = this.element.nativeElement.querySelector('.more-section');
    if (event.target instanceof Node && !more?.contains(event.target)) {
      this.closeMore();
    }
  }

  private positionFlyout(group: NavigationGroup = this.activeFlyout() ?? 'ui'): void {
    const trigger = this.element.nativeElement.querySelector<HTMLButtonElement>(`[data-navigation-group="${group}"] .submenu-toggle`);
    if (!trigger) {
      throw new Error('Navigation flyouts require a trigger button.');
    }
    if (this.mode() === 'horizontal') {
      this.flyoutPosition.set(this.overlayPosition(trigger));
      return;
    }

    const bounds = trigger.getBoundingClientRect();
    const browser = trigger.ownerDocument.defaultView;
    if (!browser) {
      throw new Error('Sidebar flyouts require a browser viewport.');
    }
    let top = bounds.top;
    const panel = this.element.nativeElement.querySelector<HTMLElement>(
      `[data-navigation-group="${group}"] .submenu.flyout`,
    );
    const scroll = panel?.querySelector<HTMLElement>('.navigation-menu-scroll');
    if (panel && scroll) {
      const heading = panel.querySelector<HTMLElement>('h3');
      const height = scroll.scrollHeight + (heading?.getBoundingClientRect().height ?? 0) + 26;
      const spaceBelow = browser.innerHeight - 12 - bounds.top;
      const spaceAbove = bounds.bottom - 12;
      if (height > spaceBelow && spaceAbove > spaceBelow) {
        top = Math.max(12, bounds.bottom - height);
      }
    }
    this.flyoutPosition.set({ top: `${top}px`, start: 'var(--akademu-sidebar-rail-width)' });
  }

  private overlayPosition(trigger: HTMLElement): { top: string; start: string } {
    const browser = trigger.ownerDocument.defaultView;
    if (!browser) {
      throw new Error('Navigation overlays require a browser viewport.');
    }
    const bounds = trigger.getBoundingClientRect();
    const start = this.preferences.rtl() ? browser.innerWidth - bounds.right : bounds.left;
    return {
      top: `${bounds.bottom + 8}px`,
      start: `${Math.max(12, Math.min(start, browser.innerWidth - 252))}px`,
    };
  }

  private isExtrasPath(path: string): boolean {
    return this.extrasItems.some((item) => path.startsWith(item.path));
  }
}
