import {
  afterNextRender,
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  Injector,
  signal,
  untracked,
  viewChild,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { map } from 'rxjs';
import { findCourse, findMaterial, materialIndex } from '../../data/courses';
import { questionPoints, questionStatus, sectionOf } from '../../data/scoring';
import { Copy, localize, OPTION_LETTERS } from '../../data/subject-types';
import { Icon } from '../../layout/icon';
import { LayoutPreferences } from '../../layout/layout-preferences';
import { QuestionText } from '../../shared/question-text';
import { CourseProgressStore } from '../course/course-progress-store';
import { FeaturePage } from '../feature-page';

type MaterialStage = 'lesson' | 'practice';

@Component({
  selector: 'app-material',
  imports: [FeaturePage, RouterLink, QuestionText, Icon],
  templateUrl: './material-page.html',
  styleUrl: './material-page.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MaterialPage {
  readonly preferences = inject(LayoutPreferences);
  readonly letters = OPTION_LETTERS;
  private readonly store = inject(CourseProgressStore);
  private readonly route = inject(ActivatedRoute);
  private readonly injector = inject(Injector);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly submitDialog = viewChild<ElementRef<HTMLDialogElement>>('submitDialog');
  private readonly courseId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('courseId'))),
    { initialValue: this.route.snapshot.paramMap.get('courseId') },
  );
  private readonly materialId = toSignal(
    this.route.paramMap.pipe(map((params) => params.get('materialId'))),
    { initialValue: this.route.snapshot.paramMap.get('materialId') },
  );

  readonly stage = signal<MaterialStage>('lesson');
  readonly currentIndex = signal(0);
  readonly answers = signal<Readonly<Record<string, number>>>({});
  readonly dirty = signal(false);
  private activeMaterialKey: string | null = null;
  readonly course = computed(() => findCourse(this.courseId()));
  readonly material = computed(() => {
    const course = this.course();
    return course ? findMaterial(course, this.materialId()) : undefined;
  });
  readonly index = computed(() => {
    const course = this.course();
    return course ? materialIndex(course, this.materialId()) : -1;
  });
  readonly page = computed(() => {
    const course = this.course();
    const material = this.material();
    return course && material ? { course, material } : null;
  });
  readonly result = computed(() => {
    const course = this.course();
    const material = this.material();
    return course && material ? this.store.materialResult(course.id, material.id) : undefined;
  });
  readonly draft = computed(() => {
    const course = this.course();
    const material = this.material();
    return course && material ? this.store.materialDraft(course.id, material.id) : undefined;
  });
  readonly submitted = computed(() => this.result() !== undefined);
  readonly groupLabel = computed(() => {
    const course = this.course();
    const index = this.index();
    if (!course || index < 0) {
      return this.preferences.text('Materi', 'Material');
    }
    return this.preferences.text(
      `Materi ${index + 1} dari ${course.materials.length} · ${course.name}`,
      `Material ${index + 1} of ${course.materials.length} · ${course.name}`,
    );
  });
  readonly total = computed(() => this.material()?.questions.length ?? 0);
  readonly current = computed(() => this.material()?.questions[this.currentIndex()]);
  readonly currentSection = computed(() => {
    const course = this.course();
    const question = this.current();
    return course && question ? sectionOf(course.subject, question) : undefined;
  });
  readonly answeredCount = computed(() => Object.keys(this.answers()).length);
  readonly unanswered = computed(() =>
    (this.material()?.questions ?? []).flatMap((question, index) =>
      question.id in this.answers() ? [] : [index],
    ),
  );
  readonly questionViews = computed(() => {
    const course = this.course();
    const material = this.material();
    if (!course || !material) {
      return [];
    }
    const result = this.result();
    return material.questions.map((question, questionIndex) => {
      const section = sectionOf(course.subject, question);
      const chosen = result?.answers[question.id];
      return {
        question,
        section,
        number: questionIndex + 1,
        chosen,
        status: result ? questionStatus(section, question, chosen) : null,
        points: result ? questionPoints(section, question, chosen) : 0,
      };
    });
  });
  readonly nextMaterial = computed(() => {
    const course = this.course();
    const index = this.index();
    return course && index >= 0 ? course.materials[index + 1] : undefined;
  });
  readonly allCompleted = computed(() => {
    const course = this.course();
    return course ? this.store.isCourseComplete(course.id, course.materials.length) : false;
  });
  readonly submittedAt = computed(() => {
    const result = this.result();
    if (!result) {
      return '';
    }
    return new Intl.DateTimeFormat(
      this.preferences.language() === 'id' ? 'id-ID' : 'en-US',
      { dateStyle: 'medium', timeStyle: 'short' },
    ).format(result.submittedAt);
  });
  readonly saveStatus = computed(() => {
    if (this.submitted()) {
      return this.preferences.text('Jawaban sudah dikirim.', 'Answers submitted.');
    }
    if (this.dirty()) {
      return this.preferences.text(
        'Ada jawaban yang belum disimpan.',
        'You have unsaved answers.',
      );
    }
    const savedAt = this.draft()?.savedAt;
    if (savedAt) {
      return this.preferences.text(
        `Tersimpan pukul ${this.formatTime(savedAt)}.`,
        `Saved at ${this.formatTime(savedAt)}.`,
      );
    }
    return this.preferences.text('Belum ada jawaban yang disimpan.', 'No answers saved yet.');
  });

  constructor() {
    effect(() => {
      const material = this.material();
      const result = this.result();
      untracked(() => {
        const course = this.course();
        const key = course && material ? `${course.id}:${material.id}` : null;
        if (key !== this.activeMaterialKey) {
          this.activeMaterialKey = key;
          this.stage.set('lesson');
        }
        const draft = course && material ? this.store.materialDraft(course.id, material.id) : undefined;
        this.answers.set(result ? { ...result.answers } : draft ? { ...draft.answers } : {});
        this.dirty.set(false);
        this.currentIndex.set(0);
      });
    });
  }

  t(copy: Copy): string {
    return localize(copy, this.preferences.language());
  }

  isAnswered(questionId: string): boolean {
    return questionId in this.answers();
  }

  choose(questionId: string, option: number): void {
    if (this.submitted()) {
      return;
    }
    this.answers.update((answers) => ({ ...answers, [questionId]: option }));
    this.dirty.set(true);
  }

  save(): void {
    const course = this.course();
    const material = this.material();
    if (!course || !material || this.submitted()) {
      return;
    }
    this.store.saveMaterialDraft(course.id, material.id, this.answers(), Date.now());
    this.dirty.set(false);
  }

  goTo(index: number, focusQuestion = false): void {
    if (index < 0 || index >= this.total()) {
      return;
    }
    this.currentIndex.set(index);
    if (focusQuestion) {
      afterNextRender(
        () => this.host.nativeElement.querySelector<HTMLElement>('#practice-heading')?.focus(),
        { injector: this.injector },
      );
    }
  }

  startPractice(): void {
    this.stage.set('practice');
    afterNextRender(
      () =>
        this.host.nativeElement
          .querySelector<HTMLElement>(this.submitted() ? '#material-result' : '#practice-heading')
          ?.focus(),
      { injector: this.injector },
    );
  }

  showLesson(): void {
    this.stage.set('lesson');
    afterNextRender(
      () => this.host.nativeElement.querySelector<HTMLElement>('#guide-title')?.focus(),
      { injector: this.injector },
    );
  }

  openSubmitDialog(): void {
    if (this.submitted()) {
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
    this.submit();
  }

  private submit(): void {
    const course = this.course();
    const material = this.material();
    if (!course || !material || this.submitted()) {
      return;
    }
    const answers = { ...this.answers() };
    let points = 0;
    let maxPoints = 0;
    let correct = 0;
    for (const question of material.questions) {
      const section = sectionOf(course.subject, question);
      const chosen = answers[question.id];
      points += questionPoints(section, question, chosen);
      maxPoints += section.pointsPerCorrect;
      if (chosen === question.answer) {
        correct++;
      }
    }
    this.store.submitMaterial(
      course.id,
      material.id,
      { answers, points, maxPoints, correct, total: material.questions.length },
      Date.now(),
    );
    this.dirty.set(false);
    afterNextRender(
      () => this.host.nativeElement.querySelector<HTMLElement>('#material-result')?.focus(),
      { injector: this.injector },
    );
  }

  private formatTime(timestamp: number): string {
    return new Intl.DateTimeFormat(
      this.preferences.language() === 'id' ? 'id-ID' : 'en-US',
      { hour: '2-digit', minute: '2-digit' },
    ).format(timestamp);
  }
}
