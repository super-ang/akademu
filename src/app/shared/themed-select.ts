import {
  afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, ElementRef, forwardRef,
  inject, Injector, input, signal, viewChild, viewChildren,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR } from '@angular/forms';
import { Icon } from '../layout/icon';
import { LayoutPreferences } from '../layout/layout-preferences';

export interface SelectOption { readonly id: string; readonly name: string; }

@Component({
  selector: 'app-themed-select',
  imports: [Icon],
  templateUrl: './themed-select.html',
  styleUrl: './themed-select.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: NG_VALUE_ACCESSOR, useExisting: forwardRef(() => ThemedSelect), multi: true }],
  host: {
    '(document:click)': 'onOutsideClick($event)',
    '(focusout)': 'onFocusOut($event)',
    '(keydown.escape)': 'onEscape($event)',
  },
})
export class ThemedSelect implements ControlValueAccessor {
  readonly options = input.required<readonly SelectOption[]>();
  readonly controlId = input.required<string>();
  readonly label = input.required<string>();
  readonly invalid = input(false);
  readonly describedBy = input<string | null>(null);
  readonly multiple = input(false);
  readonly searchable = input(false);
  readonly preferences = inject(LayoutPreferences);
  readonly expanded = signal(false);
  readonly disabled = signal(false);
  readonly above = signal(false);
  readonly menuHeight = signal(300);
  readonly menuLeft = signal(0);
  readonly menuWidth = signal(0);
  readonly menuTop = signal(0);
  readonly menuBottom = signal(0);
  readonly query = signal('');
  readonly values = signal<readonly string[]>([]);
  readonly filtered = computed(() => this.options().filter((option) =>
    option.name.toLowerCase().includes(this.query().trim().toLowerCase())));
  readonly selected = computed(() => this.options().filter((option) => this.values().includes(option.id)));
  readonly selectionLabel = computed(() => this.multiple()
    ? `${this.selected().length} ${this.preferences.text('dipilih', 'selected')}`
    : this.selected()[0]?.name ?? this.preferences.text('Pilih opsi', 'Choose an option'));
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly injector = inject(Injector);
  private readonly trigger = viewChild.required<ElementRef<HTMLButtonElement>>('trigger');
  private readonly menu = viewChild<ElementRef<HTMLElement>>('menu');
  private readonly searchInput = viewChild<ElementRef<HTMLInputElement>>('searchInput');
  private readonly optionButtons = viewChildren<ElementRef<HTMLButtonElement>>('optionButton');
  private openingBounds: DOMRect | null = null;
  private onChange: (value: string | string[]) => void = () => {};
  private onTouched: () => void = () => {};

  constructor() {
    const document = this.host.nativeElement.ownerDocument;
    const window = document.defaultView;
    const dismissOnScroll = (event: Event) => {
      if (!this.expanded() || !this.openingBounds) { return; }
      if (event.target instanceof Node && this.menu()?.nativeElement.contains(event.target)) { return; }
      const bounds = this.trigger().nativeElement.getBoundingClientRect();
      if (bounds.top !== this.openingBounds.top || bounds.left !== this.openingBounds.left) { this.close(); }
    };
    const dismissOnResize = () => this.close();
    document.addEventListener('scroll', dismissOnScroll, true);
    window?.addEventListener('resize', dismissOnResize);
    inject(DestroyRef).onDestroy(() => {
      document.removeEventListener('scroll', dismissOnScroll, true);
      window?.removeEventListener('resize', dismissOnResize);
    });
  }

  writeValue(value: unknown): void {
    if (value === null || value === undefined) {
      this.values.set([]);
    } else if (typeof value === 'string') {
      this.values.set(value ? [value] : []);
    } else if (Array.isArray(value) && value.every((entry): entry is string => typeof entry === 'string')) {
      this.values.set([...value]);
    } else {
      throw new Error('Themed select requires a string or an array of strings.');
    }
    this.close();
  }

  registerOnChange(fn: (value: string | string[]) => void): void { this.onChange = fn; }
  registerOnTouched(fn: () => void): void { this.onTouched = fn; }
  setDisabledState(disabled: boolean): void {
    this.disabled.set(disabled);
    if (disabled) { this.close(); }
  }

  toggle(): void {
    if (this.disabled()) { return; }
    if (this.expanded()) { this.close(); return; }
    this.positionMenu();
    this.query.set('');
    this.expanded.set(true);
    afterNextRender(() => {
      if (!this.expanded()) { return; }
      this.positionMenu();
      this.menu()?.nativeElement.showPopover();
      if (this.searchable()) {
        this.searchInput()?.nativeElement.focus({ preventScroll: true });
      } else {
        const index = this.filtered().findIndex((option) => this.values().includes(option.id));
        this.focusOption(Math.max(0, index));
      }
    }, { injector: this.injector });
  }

  private positionMenu(): void {
    const bounds = this.trigger().nativeElement.getBoundingClientRect();
    this.openingBounds = bounds;
    const inDialog = this.host.nativeElement.closest('dialog[open]');
    const content = inDialog ? null : this.host.nativeElement.closest('main')?.getBoundingClientRect();
    const top = Math.max(8, content?.top ?? 0);
    const bottom = Math.min(window.innerHeight - 8, content?.bottom ?? window.innerHeight);
    const below = bottom - bounds.bottom - 6;
    const above = bounds.top - top - 6;
    this.above.set(below < 300 && above > below);
    this.menuHeight.set(Math.max(0, this.above() ? above : below));
    const width = Math.min(bounds.width, window.innerWidth - 16);
    this.menuWidth.set(width);
    this.menuLeft.set(Math.max(8, Math.min(bounds.left, window.innerWidth - width - 8)));
    this.menuTop.set(bounds.bottom + 6);
    this.menuBottom.set(window.innerHeight - bounds.top + 6);
  }

  choose(id: string): void {
    if (this.disabled()) { return; }
    if (!this.options().some((option) => option.id === id)) {
      throw new Error('Unknown themed select option.');
    }
    const next = this.multiple()
      ? this.values().includes(id) ? this.values().filter((value) => value !== id) : [...this.values(), id]
      : [id];
    this.values.set(next);
    this.onChange(this.multiple() ? [...next] : id);
    this.onTouched();
    if (!this.multiple()) { this.close(true); }
  }

  clear(): void {
    if (this.disabled()) { return; }
    this.values.set([]);
    this.onChange(this.multiple() ? [] : '');
    this.onTouched();
  }

  close(returnFocus = false): void {
    const menu = this.menu()?.nativeElement;
    if (menu?.isConnected) { menu.hidePopover(); }
    this.expanded.set(false);
    this.openingBounds = null;
    this.query.set('');
    if (returnFocus) { this.trigger().nativeElement.focus(); }
  }

  onTriggerKey(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      if (!this.expanded()) { this.toggle(); }
      else { this.focusOption(event.key === 'ArrowDown' ? 0 : this.filtered().length - 1); }
    }
  }

  onSearchKey(event: KeyboardEvent): void {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      this.focusOption(event.key === 'ArrowDown' ? 0 : this.filtered().length - 1);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const first = this.filtered()[0];
      if (first) { this.choose(first.id); }
    }
  }

  onOptionKey(event: KeyboardEvent, index: number): void {
    let next = index;
    switch (event.key) {
      case 'ArrowDown': next++; break;
      case 'ArrowUp': next--; break;
      case 'Home': next = 0; break;
      case 'End': next = this.filtered().length - 1; break;
      default: return;
    }
    event.preventDefault();
    this.focusOption((next + this.filtered().length) % this.filtered().length);
  }

  onEscape(event: Event): void {
    if (this.expanded()) {
      event.preventDefault();
      event.stopPropagation();
      this.close(true);
    }
  }

  onOutsideClick(event: Event): void {
    if (event.target instanceof Node && !this.host.nativeElement.contains(event.target)) {
      this.close();
    }
  }

  onFocusOut(event: FocusEvent): void {
    if (!(event.relatedTarget instanceof Node) || !this.host.nativeElement.contains(event.relatedTarget)) {
      this.onTouched();
      this.close();
    }
  }

  private focusOption(index: number): void {
    const option = this.optionButtons()[index]?.nativeElement;
    if (!option) { return; }
    option.focus({ preventScroll: true });
    const list = option.parentElement;
    if (!list) { return; }
    const bounds = option.getBoundingClientRect();
    const viewport = list.getBoundingClientRect();
    if (bounds.top < viewport.top) {
      list.scrollTop -= viewport.top - bounds.top;
    } else if (bounds.bottom > viewport.bottom) {
      list.scrollTop += bounds.bottom - viewport.bottom;
    }
  }
}
