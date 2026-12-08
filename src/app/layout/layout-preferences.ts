import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import {
  afterNextRender,
  computed,
  effect,
  inject,
  Injectable,
  Injector,
  PLATFORM_ID,
  signal,
} from '@angular/core';

export const LAYOUT_STORAGE_KEY = 'skyline.layout.preferences';
export type SidebarMode = 'vertical' | 'horizontal';
export const COLOR_PRESETS = {
  default: {
    id: 'default',
    label: 'Midnight Blue',
    color: '#1E3A5F',
    accent: '#87CEEB',
    ink: '#1E3A5F',
    contrast: '#FFFFFF',
  },
  purple: {
    id: 'purple',
    label: 'Twilight Purple',
    color: '#6C5B7B',
    accent: '#EEE0F5',
    ink: '#47364F',
    contrast: '#FFFFFF',
  },
  orange: {
    id: 'orange',
    label: 'Sunset Orange',
    color: '#F4A261',
    accent: '#FFD4B0',
    ink: '#59341A',
    contrast: '#59341A',
  },
} as const;
export type ColorPreset = keyof typeof COLOR_PRESETS;

interface SavedPreferences {
  language: 'id' | 'en';
  theme: 'light' | 'dark';
  rtl: boolean;
  compact: boolean;
  sidebarExpanded: boolean;
  sidebarMode?: SidebarMode;
  colorPreset?: ColorPreset;
}

function isSavedPreferences(value: unknown): value is SavedPreferences {
  return (
    typeof value === 'object' &&
    value !== null &&
    'language' in value &&
    (value.language === 'id' || value.language === 'en') &&
    'theme' in value &&
    (value.theme === 'light' || value.theme === 'dark') &&
    'rtl' in value &&
    typeof value.rtl === 'boolean' &&
    'compact' in value &&
    typeof value.compact === 'boolean' &&
    'sidebarExpanded' in value &&
    typeof value.sidebarExpanded === 'boolean' &&
    (!('sidebarMode' in value) ||
      value.sidebarMode === 'vertical' ||
      value.sidebarMode === 'horizontal') &&
    (!('colorPreset' in value) ||
      Object.values(COLOR_PRESETS).some((preset) => preset.id === value.colorPreset))
  );
}

@Injectable({ providedIn: 'root' })
export class LayoutPreferences {
  readonly language = signal<'id' | 'en'>('id');
  readonly theme = signal<'light' | 'dark'>('light');
  readonly colorPreset = signal<ColorPreset>('default');
  readonly colors = computed(() => COLOR_PRESETS[this.colorPreset()]);
  readonly rtl = signal(false);
  readonly compact = signal(false);
  readonly sidebarExpanded = signal(true);
  readonly sidebarMode = signal<SidebarMode>('vertical');
  readonly storageIssue = signal<'read' | 'invalid' | 'write' | null>(null);
  readonly storageMessage = computed(() => {
    switch (this.storageIssue()) {
      case 'read':
        return this.text(
          'Preferensi tidak dapat dibaca dari localStorage. Pengaturan bawaan digunakan.',
          'Preferences could not be read from localStorage. Default settings are being used.',
        );
      case 'invalid':
        return this.text(
          'Preferensi tersimpan tidak valid. Pengaturan bawaan digunakan.',
          'Stored preferences are invalid. Default settings are being used.',
        );
      case 'write':
        return this.text(
          'Perubahan berlaku, tetapi belum tersimpan. Periksa izin penyimpanan browser.',
          'Changes are applied but not saved. Check your browser storage permissions.',
        );
      default:
        return '';
    }
  });
  private readonly document = inject(DOCUMENT);
  private readonly injector = inject(Injector);

  constructor() {
    effect(() => {
      const root = this.document.documentElement;
      root.setAttribute('data-theme', this.theme());
      root.setAttribute('data-color-preset', this.colorPreset());
      root.dir = this.rtl() ? 'rtl' : 'ltr';
      root.lang = this.language();
    });

    if (isPlatformBrowser(inject(PLATFORM_ID))) {
      afterNextRender(() => {
        this.restore();
        let previous = JSON.stringify(this.snapshot());
        effect(
          () => {
            const preferences = this.snapshot();
            const serialized = JSON.stringify(preferences);
            if (serialized !== previous) {
              previous = serialized;
              this.save(preferences);
            }
          },
          { injector: this.injector },
        );
      });
    }
  }

  text(indonesian: string, english: string): string {
    return this.language() === 'id' ? indonesian : english;
  }

  retrySave(): void {
    this.save(this.snapshot());
  }

  private snapshot(): SavedPreferences {
    return {
      language: this.language(),
      theme: this.theme(),
      colorPreset: this.colorPreset(),
      rtl: this.rtl(),
      compact: this.compact(),
      sidebarExpanded: this.sidebarExpanded(),
      sidebarMode: this.sidebarMode(),
    };
  }

  private storage(): Storage {
    const browser = this.document.defaultView;
    if (!browser) {
      throw new Error('Browser storage is unavailable.');
    }
    return browser.localStorage;
  }

  private restore(): void {
    let stored: string | null;
    try {
      stored = this.storage().getItem(LAYOUT_STORAGE_KEY);
    } catch (error) {
      console.error('Skyline: unable to read layout preferences from localStorage.', error);
      this.storageIssue.set('read');
      return;
    }
    if (stored === null) {
      return;
    }
    let preferences: unknown;
    try {
      preferences = JSON.parse(stored);
    } catch (error) {
      console.error('Skyline: invalid layout preferences JSON.', error);
      this.storageIssue.set('invalid');
      return;
    }
    if (!isSavedPreferences(preferences)) {
      console.error('Skyline: invalid stored layout preferences.');
      this.storageIssue.set('invalid');
      return;
    }
    this.language.set(preferences.language);
    this.theme.set(preferences.theme);
    this.colorPreset.set(preferences.colorPreset ?? 'default');
    this.rtl.set(preferences.rtl);
    this.compact.set(preferences.compact);
    this.sidebarExpanded.set(preferences.sidebarExpanded);
    this.sidebarMode.set(preferences.sidebarMode ?? 'vertical');
  }

  private save(preferences: SavedPreferences): void {
    try {
      this.storage().setItem(LAYOUT_STORAGE_KEY, JSON.stringify(preferences));
    } catch (error) {
      console.error('Skyline: unable to save layout preferences to localStorage.', error);
      this.storageIssue.set('write');
      return;
    }
    this.storageIssue.set(null);
  }
}
