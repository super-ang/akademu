import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  DestroyRef,
  ElementRef,
  inject,
  Injector,
  signal,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { findCourse } from '../../data/courses';
import { sectionOf } from '../../data/scoring';
import { Copy, localize, OPTION_LETTERS } from '../../data/subject-types';
import { Icon } from '../../layout/icon';
import { LayoutPreferences } from '../../layout/layout-preferences';
import { QuestionText } from '../../shared/question-text';
import { CourseProgressStore, type ExamSubmitReason } from '../course/course-progress-store';
import { FeaturePage } from '../feature-page';
import { formatDuration } from '../practice/format-duration';
import { PracticeNavigator } from '../practice/practice-navigator';
import { PracticeResult } from '../practice/practice-result';
import type { Attempt } from '../practice/practice-store';

@Component({
  selector: 'app-exam',
  imports: [FeaturePage, RouterLink, QuestionText, PracticeNavigator, PracticeResult, Icon],
  templateUrl: './exam-page.html',
  styleUrl: './exam-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ExamPage {
  readonly preferences = inject(LayoutPreferences);
  readonly letters = OPTION_LETTERS;
  readonly noFlags: readonly string[] = [];
  private readonly store = inject(CourseProgressStore);
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly injector = inject(Injector);
  private readonly destroyRef = inject(DestroyRef);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly introDialog = viewChild<ElementRef<HTMLDialogElement>>('introDialog');
  private readonly submitDialog = viewChild<ElementRef<HTMLDialogElement>>('submitDialog');
  private readonly courseId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('courseId'))),
    { initialValue: this.route.snapshot.paramMap.get('courseId') },
  );

  readonly course = computed(() => findCourse(this.courseId()));
  readonly exam = computed(() => {
    const course = this.course();
    return course ? this.store.exam(course.id) : null;
  });
  readonly answers = computed<Readonly<Record<string, number>>>(
    () => this.exam()?.answers ?? {},
  );
  readonly startedAt = computed(() => this.exam()?.startedAt ?? null);
  readonly submitted = computed(() => this.exam()?.submittedAt != null);
  readonly introOpen = signal(true);
  readonly currentIndex = signal(0);
  private readonly now = signal<number | null>(null);

  readonly total = computed(() => this.course()?.subject.questions.length ?? 0);
  readonly current = computed(() => this.course()?.subject.questions[this.currentIndex()]);
  readonly currentSection = computed(() => {
    const course = this.course();
    const question = this.current();
    return course && question ? sectionOf(course.subject, question) : undefined;
  });
  readonly answeredCount = computed(() => Object.keys(this.answers()).length);
  readonly unanswered = computed(() =>
    (this.course()?.subject.questions ?? []).flatMap((question, index) =>
      question.id in this.answers() ? [] : [index],
    ),
  );
  readonly remainingSeconds = computed(() => {
    const course = this.course();
    if (!course) {
      return 0;
    }
    const limit = course.examDurationMinutes * 60;
    const startedAt = this.startedAt();
    const now = this.now();
    if (!startedAt || now === null) {
      return limit;
    }
    return Math.max(0, limit - Math.floor((now - startedAt) / 1000));
  });
  readonly timerText = computed(() =>
    formatDuration(this.remainingSeconds(), (this.course()?.examDurationMinutes ?? 0) >= 60),
  );
  readonly timeWarning = computed(() => {
    if (!this.startedAt()) {
      return '';
    }
    const remaining = this.remainingSeconds();
    if (remaining <= 60) {
      return this.preferences.text('Sisa waktu kurang dari 1 menit.', 'Less than 1 minute left.');
    }
    if (remaining <= 300) {
      return this.preferences.text('Sisa waktu kurang dari 5 menit.', 'Less than 5 minutes left.');
    }
    return '';
  });
  readonly resultAttempt = computed<Attempt | null>(() => {
    const exam = this.exam();
    if (!exam?.startedAt || exam.submittedAt === null) {
      return null;
    }
    return {
      startedAt: exam.startedAt,
      answers: exam.answers,
      flagged: [],
      savedAt: exam.submittedAt,
      submitted: {
        at: exam.submittedAt,
        reason: exam.reason ?? 'manual',
        points: 0,
        maxPoints: 0,
        passed: null,
      },
    };
  });

  constructor() {
    afterNextRender(() => {
      this.tick();
      const timer = setInterval(() => this.tick(), 1000);
      this.destroyRef.onDestroy(() => clearInterval(timer));
      if (!this.startedAt() && !this.submitted()) {
        this.introOpen.set(true);
        this.introDialog()?.nativeElement.showModal();
      } else {
        this.introOpen.set(false);
      }
    });
  }

  t(copy: Copy): string {
    return localize(copy, this.preferences.language());
  }

  start(): void {
    const course = this.course();
    if (!course) {
      return;
    }
    this.store.startExam(course.id, Date.now());
    this.now.set(Date.now());
    this.introOpen.set(false);
    this.introDialog()?.nativeElement.close();
    afterNextRender(
      () => this.host.nativeElement.querySelector<HTMLElement>('#exam-heading')?.focus(),
      { injector: this.injector },
    );
  }

  cancelIntro(): void {
    const course = this.course();
    if (this.introDialog()?.nativeElement.open) {
      this.introDialog()?.nativeElement.close();
    }
    this.introOpen.set(false);
    void this.router.navigate(course ? ['/belajar', course.id] : ['/']);
  }

  onIntroCancel(event: Event): void {
    event.preventDefault();
    this.cancelIntro();
  }

  choose(questionId: string, option: number): void {
    const course = this.course();
    if (!course || !this.startedAt() || this.submitted()) {
      return;
    }
    this.store.setExamAnswer(course.id, questionId, option);
  }

  goTo(index: number, focusQuestion = false): void {
    if (index < 0 || index >= this.total()) {
      return;
    }
    this.currentIndex.set(index);
    if (focusQuestion) {
      afterNextRender(
        () => this.host.nativeElement.querySelector<HTMLElement>('#exam-heading')?.focus(),
        { injector: this.injector },
      );
    }
  }

  showNumberList(): void {
    const list = this.host.nativeElement.querySelector<HTMLElement>('#question-numbers');
    list?.scrollIntoView({ block: 'start' });
    list?.focus({ preventScroll: true });
  }

  openSubmitDialog(): void {
    if (!this.startedAt() || this.submitted()) {
      return;
    }
    this.submitDialog()?.nativeElement.showModal();
  }

  closeSubmitDialog(): void {
    if (this.submitDialog()?.nativeElement.open) {
      this.submitDialog()?.nativeElement.close();
    }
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
    const course = this.course();
    if (!course) {
      return;
    }
    this.store.resetExam(course.id);
    this.currentIndex.set(0);
    this.introOpen.set(true);
    afterNextRender(
      () => {
        this.now.set(Date.now());
        this.introDialog()?.nativeElement.showModal();
      },
      { injector: this.injector },
    );
  }

  private submit(reason: ExamSubmitReason): void {
    const course = this.course();
    if (!course || !this.startedAt() || this.submitted()) {
      return;
    }
    this.store.submitExam(course.id, reason, Date.now());
    afterNextRender(
      () => this.host.nativeElement.querySelector<HTMLElement>('#result-heading')?.focus(),
      { injector: this.injector },
    );
  }

  private tick(): void {
    this.now.set(Date.now());
    const exam = this.exam();
    if (exam?.startedAt && exam.submittedAt === null && this.remainingSeconds() === 0) {
      this.closeSubmitDialog();
      this.submit('timeout');
    }
  }
}
