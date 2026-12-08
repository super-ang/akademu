import { isPlatformBrowser } from '@angular/common';
import {
  afterNextRender, ChangeDetectionStrategy, Component, computed, DestroyRef, effect, ElementRef,
  inject, Injector, PLATFORM_ID, signal, untracked, viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { sectionOf } from '../../data/scoring';
import { Copy, findSubject, localize, OPTION_LETTERS, Subject } from '../../data/subjects';
import { Icon } from '../../layout/icon';
import { LayoutPreferences } from '../../layout/layout-preferences';
import { QuestionText } from '../../shared/question-text';
import { StageSteps } from '../../shared/stage-steps';
import { FeaturePage } from '../feature-page';
import { formatDuration } from './format-duration';
import { PracticeNavigator } from './practice-navigator';
import { PracticeResult } from './practice-result';
import { PracticeStore, SubmitReason } from './practice-store';

@Component({
  selector: 'app-practice',
  imports: [FeaturePage, StageSteps, PracticeNavigator, PracticeResult, QuestionText, RouterLink, Icon],
  templateUrl: './practice.html',
  styleUrl: './practice.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class Practice {
  readonly preferences = inject(LayoutPreferences);
  readonly letters = OPTION_LETTERS;
  private readonly store = inject(PracticeStore);
  private readonly route = inject(ActivatedRoute);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly submitDialog = viewChild<ElementRef<HTMLDialogElement>>('submitDialog');

  private readonly subjectId = toSignal(this.route.paramMap.pipe(map((params) => params.get('subjectId'))), {
    initialValue: this.route.snapshot.paramMap.get('subjectId'),
  });
  readonly subject = computed(() => findSubject(this.subjectId()));
  readonly attempt = computed(() => {
    const subject = this.subject();
    return subject ? this.store.attempts()[subject.id] : undefined;
  });
  readonly submitted = computed(() => this.attempt()?.submitted ?? null);

  readonly answers = signal<Readonly<Record<string, number>>>({});
  readonly flagged = signal<readonly string[]>([]);
  readonly currentIndex = signal(0);
  readonly dirty = signal(false);
  private readonly now = signal<number | null>(null);

  readonly total = computed(() => this.subject()?.questions.length ?? 0);
  readonly current = computed(() => this.subject()?.questions[this.currentIndex()]);
  readonly currentSection = computed(() => {
    const subject = this.subject();
    const question = this.current();
    return subject && question ? sectionOf(subject, question) : undefined;
  });
  readonly answeredCount = computed(() => Object.keys(this.answers()).length);
  readonly unanswered = computed(() =>
    (this.subject()?.questions ?? []).flatMap((question, index) => (question.id in this.answers() ? [] : [index])));
  /** Unanswered counts per section for the submit dialog. */
  readonly unansweredBySection = computed(() => {
    const subject = this.subject();
    if (!subject) {
      return [];
    }
    return subject.sections.map((section) => ({
      name: section.name,
      count: subject.questions.filter((question) => question.section === section.id && !(question.id in this.answers())).length,
    }));
  });
  readonly languageNote = computed(() => {
    const subject = this.subject();
    if (!subject || subject.contentLanguage === this.preferences.language()) {
      return '';
    }
    return subject.contentLanguage === 'en'
      ? 'Soal ditulis dalam bahasa Inggris seperti ujian aslinya; pembahasan tersedia dalam bahasa Indonesia.'
      : 'Questions are written in Indonesian, as in the real test.';
  });
  readonly remainingSeconds = computed(() => {
    const subject = this.subject();
    const attempt = this.attempt();
    const now = this.now();
    if (!subject) {
      return 0;
    }
    const limit = subject.durationMinutes * 60;
    if (!attempt || now === null) {
      return limit;
    }
    return Math.max(0, limit - Math.floor((now - attempt.startedAt) / 1000));
  });
  readonly timerText = computed(() => formatDuration(this.remainingSeconds(), (this.subject()?.durationMinutes ?? 0) >= 60));
  readonly timeWarning = computed(() => {
    const remaining = this.remainingSeconds();
    if (remaining <= 60) {
      return this.preferences.text('Sisa waktu kurang dari 1 menit.', 'Less than 1 minute left.');
    }
    if (remaining <= 300) {
      return this.preferences.text('Sisa waktu kurang dari 5 menit.', 'Less than 5 minutes left.');
    }
    return '';
  });
  readonly saveStatus = computed(() => {
    if (this.dirty()) {
      return this.preferences.text(
        'Ada perubahan yang belum disimpan. Jawaban yang belum disimpan hilang jika kamu meninggalkan halaman ini.',
        'You have unsaved changes. Unsaved answers are lost if you leave this page.',
      );
    }
    const savedAt = this.attempt()?.savedAt;
    if (savedAt) {
      return this.preferences.text(`Tersimpan pukul ${this.formatTime(savedAt)}.`, `Saved at ${this.formatTime(savedAt)}.`);
    }
    return this.preferences.text('Belum ada jawaban yang disimpan.', 'No answers saved yet.');
  });

  constructor() {
    effect(() => {
      const subject = this.subject();
      untracked(() => this.load(subject));
    });
    afterNextRender(() => {
      this.tick();
      const timer = setInterval(() => this.tick(), 1000);
      this.destroyRef.onDestroy(() => clearInterval(timer));
    });
  }

  t(copy: Copy): string {
    return localize(copy, this.preferences.language());
  }

  isAnswered(questionId: string): boolean {
    return questionId in this.answers();
  }

  isFlagged(questionId: string): boolean {
    return this.flagged().includes(questionId);
  }

  choose(questionId: string, option: number): void {
    this.answers.update((answers) => ({ ...answers, [questionId]: option }));
    this.dirty.set(true);
  }

  clearAnswer(questionId: string): void {
    this.answers.update(({ [questionId]: _removed, ...rest }) => rest);
    this.dirty.set(true);
  }

  toggleFlag(questionId: string): void {
    this.flagged.update((flagged) =>
      flagged.includes(questionId) ? flagged.filter((id) => id !== questionId) : [...flagged, questionId]);
    this.dirty.set(true);
  }

  goTo(index: number, focusQuestion = false): void {
    if (index < 0 || index >= this.total()) {
      return;
    }
    this.currentIndex.set(index);
    if (focusQuestion) {
      afterNextRender(() => this.host.nativeElement.querySelector<HTMLElement>('#question-heading')?.focus(), {
        injector: this.injector,
      });
    }
  }

  showNumberList(): void {
    const list = this.host.nativeElement.querySelector<HTMLElement>('#question-numbers');
    list?.scrollIntoView({ block: 'start' });
    list?.focus({ preventScroll: true });
  }

  save(): void {
    const subject = this.requireSubject();
    this.store.save(subject.id, this.answers(), this.flagged(), Date.now());
    this.dirty.set(false);
  }

  openSubmitDialog(): void {
    this.submitDialog()?.nativeElement.showModal();
  }

  closeSubmitDialog(): void {
    this.submitDialog()?.nativeElement.close();
  }

  reviewQuestion(index: number): void {
    this.closeSubmitDialog();
    this.goTo(index, true);
  }

  confirmSubmit(): void {
    this.closeSubmitDialog();
    this.submit('manual');
  }

  restart(): void {
    const subject = this.requireSubject();
    this.store.reset(subject.id);
    this.load(subject);
    this.goTo(0, true);
  }

  private submit(reason: SubmitReason): void {
    const subject = this.requireSubject();
    this.store.submit(subject, this.answers(), this.flagged(), Date.now(), reason);
    this.dirty.set(false);
    afterNextRender(() => this.host.nativeElement.querySelector<HTMLElement>('#result-heading')?.focus(), {
      injector: this.injector,
    });
  }

  private tick(): void {
    this.now.set(Date.now());
    if (this.subject() && this.attempt() && !this.submitted() && this.remainingSeconds() === 0) {
      this.closeSubmitDialog();
      this.submit('timeout');
    }
  }

  private load(subject: Subject | undefined): void {
    this.currentIndex.set(0);
    this.dirty.set(false);
    if (!subject) {
      this.answers.set({});
      this.flagged.set([]);
      return;
    }
    // The timer only starts in the browser, so prerendered HTML never contains a stale start time.
    const attempt = this.browser ? this.store.start(subject.id, Date.now()) : undefined;
    this.answers.set({ ...(attempt?.answers ?? {}) });
    this.flagged.set([...(attempt?.flagged ?? [])]);
  }

  private requireSubject(): Subject {
    const subject = this.subject();
    if (!subject) {
      throw new Error('No practice subject is loaded.');
    }
    return subject;
  }

  private formatTime(timestamp: number): string {
    return new Intl.DateTimeFormat(this.preferences.language() === 'id' ? 'id-ID' : 'en-US', {
      hour: '2-digit',
      minute: '2-digit',
    }).format(timestamp);
  }
}
