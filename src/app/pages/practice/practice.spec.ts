import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { routes } from '../../app.routes';
import { AUTH_STORAGE_KEY, AuthStore } from '../../auth/auth-store';
import { LAYOUT_STORAGE_KEY } from '../../layout/layout-preferences';
import { PracticeStore } from './practice-store';

describe('Practice page', () => {
  beforeEach(() => {
    localStorage.removeItem(LAYOUT_STORAGE_KEY);
    localStorage.removeItem(AUTH_STORAGE_KEY);
    vi.stubGlobal('matchMedia', vi.fn(() => ({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() })));
    vi.stubGlobal('ResizeObserver', class {
      observe = vi.fn();
      disconnect = vi.fn();
    });
    HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) { this.open = true; });
    HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) { this.open = false; });
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
    TestBed.inject(AuthStore).login('academu', 'P@ssw0rd312');
  });

  afterEach(() => vi.unstubAllGlobals());

  async function click(harness: RouterTestingHarness, element: Element | null | undefined): Promise<void> {
    if (!(element instanceof HTMLElement)) {
      throw new Error('Expected a clickable element.');
    }
    element.click();
    await harness.fixture.whenStable();
  }

  it('saves answers in memory, then submits them for a score and explanations', async () => {
    const harness = await RouterTestingHarness.create('/materi/psikotest/soal');
    const root = harness.routeNativeElement!;
    const options = () => root.querySelectorAll('.option input');
    const saveButton = () => root.querySelector<HTMLButtonElement>('.exam-actions .btn.soft')!;

    expect(saveButton().disabled).toBe(true);
    await click(harness, options()[2]);
    expect(root.querySelector('.numbers .number')?.classList).toContain('answered');
    expect(root.querySelector('.save-status')?.textContent).toContain('belum disimpan');

    await click(harness, saveButton());
    expect(TestBed.inject(PracticeStore).attempts()['psikotest'].answers).toEqual({ 'psikotest-deret-1': 2 });
    expect(root.querySelector('.save-status')?.textContent).toContain('Tersimpan pukul');
    expect(saveButton().disabled).toBe(true);

    await click(harness, root.querySelector('.question-nav .btn:not(.soft)'));
    expect(root.querySelector('#question-heading')?.textContent).toContain('Soal 2');
    await click(harness, options()[0]);

    await click(harness, root.querySelector('.exam-actions .btn:not(.soft)'));
    const dialog = root.querySelector('dialog')!;
    expect(dialog.open).toBe(true);
    expect(Array.from(dialog.querySelectorAll('dd'), (item) => item.textContent)).toEqual(['2', '38', '0']);

    await click(harness, dialog.querySelector('.dialog-actions .btn:not(.soft)'));
    expect(root.querySelector('.score-value')?.textContent?.replace(/\s/g, '')).toBe('1/40');
    expect(root.querySelectorAll('.review-item')).toHaveLength(40);

    await click(harness, root.querySelectorAll('.filters .segmented:last-child button')[1]);
    expect(root.querySelectorAll('.review-item')).toHaveLength(39);
  });

  it('groups question numbers by section and follows the open question', async () => {
    const harness = await RouterTestingHarness.create('/materi/cpns/soal');
    const root = harness.routeNativeElement!;
    const tabs = () => Array.from(root.querySelectorAll('.section-tabs button'), (tab) => tab.textContent?.replace(/\s+/g, ' ').trim());

    expect(tabs()).toEqual(['TWK0/30', 'TIU0/35', 'TKP0/45']);
    expect(root.querySelectorAll('.numbers .number')).toHaveLength(30);
    expect(root.querySelector('.timer-value')?.textContent).toMatch(/^1:(40:00|39:5\d)$/);

    await click(harness, root.querySelectorAll('.section-tabs button')[2]);
    expect(root.querySelector('.numbers .number')?.textContent?.trim()).toBe('66');
    await click(harness, root.querySelector('.numbers .number'));
    expect(root.querySelector('#question-heading')?.textContent).toContain('Soal 66');
    expect(root.querySelector('.instruction')?.textContent).toContain('bernilai 1 sampai 5');
  });

  it('submits saved answers automatically when the time limit has passed', async () => {
    TestBed.inject(PracticeStore).start('cpns', Date.now() - 101 * 60 * 1000);
    const harness = await RouterTestingHarness.create('/materi/cpns/soal');
    await harness.fixture.whenStable();
    const root = harness.routeNativeElement!;

    expect(TestBed.inject(PracticeStore).attempts()['cpns'].submitted?.reason).toBe('timeout');
    expect(root.querySelector('.result-score .feedback')?.textContent).toContain('Waktu habis');
  });

  it('shows a recovery link for an unknown subject', async () => {
    const harness = await RouterTestingHarness.create('/materi/unknown/soal');
    const root = harness.routeNativeElement!;

    expect(root.querySelector('main h1')?.textContent).toBe('Materi tidak ditemukan');
    expect(root.querySelector('.empty-state a')?.getAttribute('href')).toBe('/');
  });
});
