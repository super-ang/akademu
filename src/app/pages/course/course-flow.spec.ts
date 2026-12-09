import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { vi } from 'vitest';
import { routes } from '../../app.routes';
import { LAYOUT_STORAGE_KEY } from '../../layout/layout-preferences';
import { COURSE_PROGRESS_STORAGE_KEY, CourseProgressStore } from './course-progress-store';

const completedMaterial = {
  answers: {},
  points: 5,
  maxPoints: 10,
  correct: 5,
  total: 10,
};

describe('Course flow', () => {
  beforeEach(() => {
    localStorage.removeItem(LAYOUT_STORAGE_KEY);
    localStorage.removeItem(COURSE_PROGRESS_STORAGE_KEY);
    vi.stubGlobal('matchMedia', vi.fn(() => ({
      matches: false,
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
    })));
    vi.stubGlobal('ResizeObserver', class {
      observe = vi.fn();
      disconnect = vi.fn();
    });
    HTMLDialogElement.prototype.showModal = vi.fn(function (this: HTMLDialogElement) { this.open = true; });
    HTMLDialogElement.prototype.close = vi.fn(function (this: HTMLDialogElement) { this.open = false; });
    TestBed.configureTestingModule({ providers: [provideRouter(routes)] });
  });

  afterEach(() => vi.unstubAllGlobals());

  async function click(harness: RouterTestingHarness, element: Element | null | undefined): Promise<void> {
    if (!(element instanceof HTMLElement)) {
      throw new Error('Expected a clickable element.');
    }
    element.click();
    await harness.fixture.whenStable();
  }

  it('keeps later materials locked until the previous one is completed', async () => {
    const harness = await RouterTestingHarness.create('/belajar/cpns/materi/twk');
    await harness.fixture.whenStable();
    const root = harness.routeNativeElement!;
    const cards = root.querySelectorAll('.material-card');

    expect(root.querySelector('main h1')?.textContent).toBe('CPNS');
    expect(cards).toHaveLength(3);
    expect(cards[0].classList).not.toContain('locked');
    expect(cards[1].classList).toContain('locked');
    expect(cards[2].classList).toContain('locked');
  });

  it('shows the lesson first, then saves and submits the practice from a side panel', async () => {
    const store = TestBed.inject(CourseProgressStore);
    const harness = await RouterTestingHarness.create('/belajar/cpns/materi/tiu');
    const root = harness.routeNativeElement!;

    expect(root.querySelector('.guide-card')).not.toBeNull();
    expect(root.querySelector('.question-panel')).toBeNull();

    await click(harness, root.querySelector('.practice-cta .btn'));
    expect(root.querySelector('.guide-card')).toBeNull();
    expect(root.querySelectorAll('.number-list .number')).toHaveLength(10);

    const saveButton = () => root.querySelector<HTMLButtonElement>('.practice-actions .btn.soft')!;
    for (let question = 0; question < 10; question++) {
      await click(harness, root.querySelector('.question-panel .option input'));
      if (question === 2) {
        await click(harness, saveButton());
        expect(store.materialDraft('cpns', 'tiu')?.answers).toHaveProperty('cpns-tiu-1');
        expect(root.querySelector('.save-status')?.textContent).toContain('Tersimpan');
      }
      if (question < 9) {
        await click(harness, root.querySelector('.question-nav .btn:not(.soft)'));
      }
    }

    await click(harness, root.querySelector('.practice-actions .btn:not(.soft)'));
    const submitDialog = root.querySelector<HTMLDialogElement>('.submit-dialog')!;
    expect(submitDialog.open).toBe(true);
    await click(harness, submitDialog.querySelector('.dialog-actions .btn:not(.soft)'));

    expect(store.isMaterialCompleted('cpns', 'tiu')).toBe(true);
    expect(store.materialDraft('cpns', 'tiu')).toBeUndefined();
    expect(root.querySelector('#material-result')?.textContent).toContain('benar');
    expect(root.querySelectorAll('.review-item')).toHaveLength(10);

    await click(harness, root.querySelector('.result-actions .btn:not(.soft)'));
    const nextRoot = harness.routeNativeElement!;
    expect(nextRoot.querySelector('.guide-card')).not.toBeNull();
    expect(nextRoot.querySelector('.question-panel')).toBeNull();

    await harness.navigateByUrl('/belajar/cpns');
    const courseRoot = harness.routeNativeElement!;
    const cards = courseRoot.querySelectorAll('.material-card');
    expect(cards[0].classList).toContain('completed');
    expect(cards[1].classList).not.toContain('locked');
    expect(cards[2].classList).toContain('locked');
  });

  it('opens the exam intro with blurred questions and starts the timer only after confirmation', async () => {
    const store = TestBed.inject(CourseProgressStore);
    for (const materialId of ['tiu', 'twk', 'tkp']) {
      store.submitMaterial('cpns', materialId, completedMaterial, Date.now());
    }

    const harness = await RouterTestingHarness.create('/belajar/cpns/ujian');
    await harness.fixture.whenStable();
    const root = harness.routeNativeElement!;
    const stage = root.querySelector('.exam-stage')!;
    const dialog = root.querySelector<HTMLDialogElement>('.intro-dialog')!;

    expect(dialog.open).toBe(true);
    expect(stage.classList).toContain('blurred');
    expect(root.querySelector('.question-panel .options .option')).not.toBeNull();
    expect(store.exam('cpns')).toBeNull();

    await click(harness, dialog.querySelector('.dialog-actions .btn:not(.soft)'));

    expect(dialog.open).toBe(false);
    expect(stage.classList).not.toContain('blurred');
    expect(store.exam('cpns')?.startedAt).toEqual(expect.any(Number));
    expect(root.querySelector('.timer-value')?.textContent).toMatch(/^1:(39:5\d|40:00)$/);
  });

  it('saves answers, submits the exam, and reopens the intro when retaking it', async () => {
    const store = TestBed.inject(CourseProgressStore);
    for (const materialId of ['tiu', 'twk', 'tkp']) {
      store.submitMaterial('cpns', materialId, completedMaterial, Date.now());
    }
    store.startExam('cpns', Date.now());

    const harness = await RouterTestingHarness.create('/belajar/cpns/ujian');
    await harness.fixture.whenStable();
    const root = harness.routeNativeElement!;

    await click(harness, root.querySelector('.question-panel .option input'));
    expect(Object.keys(store.exam('cpns')!.answers)).toHaveLength(1);

    await click(harness, root.querySelector('.exam-actions .btn'));
    const submitDialog = root.querySelector<HTMLDialogElement>('.submit-dialog')!;
    expect(submitDialog.open).toBe(true);
    await click(harness, submitDialog.querySelector('.dialog-actions .btn:not(.soft)'));

    expect(store.exam('cpns')?.submittedAt).toEqual(expect.any(Number));
    expect(root.querySelector('#result-heading')?.textContent).toContain('Hasil ujian akhir');

    await click(harness, root.querySelector('.result-actions .btn:not(.soft)'));
    expect(store.exam('cpns')).toBeNull();
    expect(root.querySelector<HTMLDialogElement>('.intro-dialog')?.open).toBe(true);
    expect(root.querySelector('.exam-stage')?.classList).toContain('blurred');
  });

  it('submits the exam automatically when time runs out', async () => {
    const store = TestBed.inject(CourseProgressStore);
    for (const materialId of ['tiu', 'twk', 'tkp']) {
      store.submitMaterial('cpns', materialId, completedMaterial, Date.now());
    }
    store.startExam('cpns', Date.now() - 101 * 60 * 1000);

    const harness = await RouterTestingHarness.create('/belajar/cpns/ujian');
    await harness.fixture.whenStable();
    const root = harness.routeNativeElement!;

    expect(store.exam('cpns')?.reason).toBe('timeout');
    expect(root.querySelector('.result-score .feedback')?.textContent).toContain('Waktu habis');
  });

  it('redirects away from the exam until every material is finished', async () => {
    const harness = await RouterTestingHarness.create('/belajar/toefl/ujian');
    await harness.fixture.whenStable();
    const root = harness.routeNativeElement!;

    expect(root.querySelector('main h1')?.textContent).toBe('TOEFL');
    expect(root.querySelector('.intro-dialog')).toBeNull();
    expect(root.querySelectorAll('.material-card')).toHaveLength(2);
  });
});
