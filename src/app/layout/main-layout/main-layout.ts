import {
  afterNextRender, Component, ChangeDetectionStrategy, computed, DestroyRef, effect, ElementRef, inject,
  Injector, signal, viewChild,
} from '@angular/core';
import { Header } from '../header/header';
import { Sidebar } from '../sidebar/sidebar';
import { Footer } from '../footer/footer';
import { RouterOutlet } from '@angular/router';
import { LayoutPreferences } from '../layout-preferences';

@Component({
  selector: 'app-main-layout',
  imports: [RouterOutlet, Header, Sidebar, Footer],
  templateUrl: './main-layout.html',
  changeDetection: ChangeDetectionStrategy.Eager,
  styleUrl: './main-layout.css',
  host: { '(document:keydown.escape)': 'closeMobileSidebar()' },
})

export class MainLayout {
  readonly preferences = inject(LayoutPreferences);
  readonly desktopOpen = this.preferences.sidebarExpanded;
  readonly mobileOpen = signal(false);
  readonly isMobile = signal(false);
  readonly horizontal = computed(() => this.preferences.sidebarMode() === 'horizontal');
  readonly sidebarExpanded = computed(() =>
    this.isMobile() ? this.mobileOpen() : this.desktopOpen());
  private readonly destroyRef = inject(DestroyRef);
  private readonly injector = inject(Injector);
  private readonly element = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly header = viewChild.required(Header);

  constructor() {
    effect(() => {
      this.preferences.sidebarMode();
      this.mobileOpen.set(false);
    });
    afterNextRender(() => {
      const media = window.matchMedia('(max-width: 767px)');
      this.isMobile.set(media.matches);
      const updateViewport = (event: MediaQueryListEvent) => {
        this.isMobile.set(event.matches);
        this.mobileOpen.set(false);
      };
      media.addEventListener('change', updateViewport);
      this.destroyRef.onDestroy(() => media.removeEventListener('change', updateViewport));
    });
  }

  toggleSidebar(): void {
    if (this.isMobile()) {
      this.mobileOpen.update((open) => !open);
      if (this.mobileOpen()) {
        afterNextRender(() => {
          this.element.nativeElement.querySelector<HTMLElement>('.sidebar-logo')?.focus();
        }, { injector: this.injector });
      }
    } else {
      this.desktopOpen.update((open) => !open);
    }
  }

  closeMobileSidebar(): void {
    const wasOpen = this.mobileOpen();
    this.mobileOpen.set(false);
    if (wasOpen) {
      afterNextRender(() => this.header().focusSidebarToggle(), { injector: this.injector });
    }
  }
}
