import { Component, inject, PLATFORM_ID } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { vi } from 'vitest';
import { COLOR_PRESETS, LAYOUT_STORAGE_KEY, LayoutPreferences } from './layout-preferences';

@Component({ template: '' })
class PreferencesHost {
  readonly preferences = inject(LayoutPreferences);
}

describe('LayoutPreferences', () => {
  let fixture: ComponentFixture<PreferencesHost>;
  const legacySaved = {
    language: 'en',
    theme: 'dark',
    rtl: true,
    compact: true,
    sidebarExpanded: false,
  };
  const saved = { ...legacySaved, sidebarMode: 'horizontal', colorPreset: 'purple' };

  beforeEach(() => {
    localStorage.removeItem(LAYOUT_STORAGE_KEY);
    TestBed.configureTestingModule({ imports: [PreferencesHost] });
  });

  afterEach(() => {
    localStorage.removeItem(LAYOUT_STORAGE_KEY);
    vi.restoreAllMocks();
  });

  async function createPreferences(): Promise<LayoutPreferences> {
    fixture = TestBed.createComponent(PreferencesHost);
    await fixture.whenStable();
    return fixture.componentInstance.preferences;
  }

  it('uses light/LTR defaults without writing storage during initialization', async () => {
    const writes = vi.spyOn(Storage.prototype, 'setItem');
    const preferences = await createPreferences();
    expect(preferences.theme()).toBe('light');
    expect(preferences.rtl()).toBe(false);
    expect(preferences.language()).toBe('id');
    expect(preferences.compact()).toBe(false);
    expect(preferences.sidebarExpanded()).toBe(true);
    expect(preferences.sidebarMode()).toBe('vertical');
    expect(preferences.colorPreset()).toBe('default');
    expect(document.documentElement.getAttribute('data-color-preset')).toBe('default');
    expect(writes).not.toHaveBeenCalled();
  });

  it('restores every preference and applies theme, direction and language to the document', async () => {
    localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(saved));
    const writes = vi.spyOn(Storage.prototype, 'setItem');
    const preferences = await createPreferences();
    expect(preferences.theme()).toBe('dark');
    expect(preferences.rtl()).toBe(true);
    expect(preferences.language()).toBe('en');
    expect(preferences.compact()).toBe(true);
    expect(preferences.sidebarExpanded()).toBe(false);
    expect(preferences.sidebarMode()).toBe('horizontal');
    expect(preferences.colorPreset()).toBe('purple');
    expect(preferences.colors().color).toBe('#6C5B7B');
    expect(document.documentElement.getAttribute('data-color-preset')).toBe('purple');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(document.documentElement.dir).toBe('rtl');
    expect(document.documentElement.lang).toBe('en');
    expect(writes).not.toHaveBeenCalled();
  });

  it('saves all changed preferences automatically', async () => {
    const preferences = await createPreferences();
    preferences.language.set('en');
    preferences.theme.set('dark');
    preferences.rtl.set(true);
    preferences.compact.set(true);
    preferences.sidebarExpanded.set(false);
    preferences.sidebarMode.set('horizontal');
    preferences.colorPreset.set('purple');
    await fixture.whenStable();
    expect(JSON.parse(localStorage.getItem(LAYOUT_STORAGE_KEY)!)).toEqual(saved);
  });

  it('restores older preferences without resetting their values and defaults sidebar mode to vertical', async () => {
    localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(legacySaved));
    const preferences = await createPreferences();
    expect(preferences.sidebarMode()).toBe('vertical');
    expect(preferences.theme()).toBe('dark');
    expect(preferences.language()).toBe('en');
    expect(preferences.rtl()).toBe(true);
    expect(preferences.compact()).toBe(true);
    expect(preferences.sidebarExpanded()).toBe(false);
    expect(preferences.colorPreset()).toBe('default');
    expect(preferences.storageIssue()).toBeNull();
    expect(JSON.parse(localStorage.getItem(LAYOUT_STORAGE_KEY)!)).toEqual(legacySaved);
  });

  it.each(Object.values(COLOR_PRESETS))('restores the $id color preset independently of appearance', async (color) => {
    localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify({ ...saved, colorPreset: color.id }));
    const preferences = await createPreferences();
    expect(preferences.colors()).toEqual(color);
    expect(preferences.theme()).toBe('dark');
    expect(document.documentElement.getAttribute('data-color-preset')).toBe(color.id);
    preferences.theme.set('light');
    await fixture.whenStable();
    expect(preferences.colorPreset()).toBe(color.id);
    expect(document.documentElement.getAttribute('data-color-preset')).toBe(color.id);
  });

  it('preserves saved sidebar mode when older storage has no color preset', async () => {
    const older = { ...legacySaved, sidebarMode: 'horizontal' };
    localStorage.setItem(LAYOUT_STORAGE_KEY, JSON.stringify(older));
    const writes = vi.spyOn(Storage.prototype, 'setItem');
    const preferences = await createPreferences();
    expect(preferences.colorPreset()).toBe('default');
    expect(preferences.sidebarMode()).toBe('horizontal');
    expect(preferences.rtl()).toBe(true);
    expect(preferences.theme()).toBe('dark');
    expect(writes).not.toHaveBeenCalled();
    expect(JSON.parse(localStorage.getItem(LAYOUT_STORAGE_KEY)!)).toEqual(older);
  });

  it.each([
    '{broken',
    JSON.stringify({ ...saved, theme: 'sepia' }),
    JSON.stringify({ ...saved, rtl: 'yes' }),
    JSON.stringify({ ...saved, sidebarMode: 'diagonal' }),
    JSON.stringify({ ...saved, colorPreset: '#123456' }),
    JSON.stringify({ ...saved, colorPreset: '__proto__' }),
    JSON.stringify({ ...saved, colorPreset: null }),
    JSON.stringify({ language: 'en' }),
  ])('reports invalid storage without silently overwriting it: %s', async (stored) => {
    localStorage.setItem(LAYOUT_STORAGE_KEY, stored);
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const preferences = await createPreferences();
    expect(preferences.storageIssue()).toBe('invalid');
    expect(preferences.storageMessage()).toContain('tidak valid');
    expect(preferences.theme()).toBe('light');
    expect(preferences.colorPreset()).toBe('default');
    expect(localStorage.getItem(LAYOUT_STORAGE_KEY)).toBe(stored);
    expect(errors).toHaveBeenCalledOnce();
  });

  it('reports storage access errors while retaining usable default settings', async () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementationOnce(() => {
      throw new DOMException('Storage denied', 'SecurityError');
    });
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    const preferences = await createPreferences();
    expect(preferences.storageIssue()).toBe('read');
    expect(preferences.theme()).toBe('light');
    expect(errors).toHaveBeenCalledOnce();
  });

  it('reports failed saves, keeps the applied mode, and supports retrying', async () => {
    const preferences = await createPreferences();
    const writes = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage full', 'QuotaExceededError');
    });
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    preferences.theme.set('dark');
    await fixture.whenStable();
    expect(preferences.storageIssue()).toBe('write');
    expect(document.documentElement.getAttribute('data-theme')).toBe('dark');
    expect(errors).toHaveBeenCalledOnce();
    writes.mockRestore();
    preferences.retrySave();
    await fixture.whenStable();
    expect(preferences.storageIssue()).toBeNull();
    expect(JSON.parse(localStorage.getItem(LAYOUT_STORAGE_KEY)!)['theme']).toBe('dark');
  });

  it('never accesses browser storage during server rendering', async () => {
    TestBed.overrideProvider(PLATFORM_ID, { useValue: 'server' });
    const reads = vi.spyOn(Storage.prototype, 'getItem');
    const writes = vi.spyOn(Storage.prototype, 'setItem');
    await createPreferences();
    expect(reads).not.toHaveBeenCalled();
    expect(writes).not.toHaveBeenCalled();
  });

  it('keeps custom colors applied when saving fails and persists them on retry', async () => {
    const preferences = await createPreferences();
    const writes = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('Storage full', 'QuotaExceededError');
    });
    const errors = vi.spyOn(console, 'error').mockImplementation(() => {});
    preferences.colorPreset.set('orange');
    await fixture.whenStable();
    expect(document.documentElement.getAttribute('data-color-preset')).toBe('orange');
    expect(preferences.storageIssue()).toBe('write');
    expect(errors).toHaveBeenCalledOnce();
    writes.mockRestore();
    preferences.retrySave();
    expect(JSON.parse(localStorage.getItem(LAYOUT_STORAGE_KEY)!)['colorPreset']).toBe('orange');
    expect(preferences.storageIssue()).toBeNull();
  });
});
