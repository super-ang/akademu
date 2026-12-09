import { DOCUMENT, isPlatformBrowser } from '@angular/common';
import { afterNextRender, inject, Injectable, PLATFORM_ID, signal } from '@angular/core';

export const COURSE_PROGRESS_STORAGE_KEY = 'akademu.course.progress.v1';

export type ExamSubmitReason = 'manual' | 'timeout';

export interface MaterialResult {
  answers: Readonly<Record<string, number>>;
  submittedAt: number;
  points: number;
  maxPoints: number;
  correct: number;
  total: number;
}

export interface MaterialDraft {
  answers: Readonly<Record<string, number>>;
  savedAt: number;
}

export interface ExamProgress {
  answers: Readonly<Record<string, number>>;
  /** `null` until the learner confirms the start dialog. */
  startedAt: number | null;
  submittedAt: number | null;
  reason: ExamSubmitReason | null;
}

interface CourseProgress {
  materials: Readonly<Record<string, MaterialResult>>;
  drafts: Readonly<Record<string, MaterialDraft>>;
  exam: ExamProgress | null;
}

type ProgressState = Readonly<Record<string, CourseProgress>>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

/** Persists course progress so locked materials stay locked across reloads. */
@Injectable({ providedIn: 'root' })
export class CourseProgressStore {
  private readonly document = inject(DOCUMENT);
  private readonly browser = isPlatformBrowser(inject(PLATFORM_ID));
  private readonly state = signal<ProgressState>(this.restore());
  private readonly readyState = signal(false);
  readonly progress = this.state.asReadonly();
  /** False during SSR and the first client render, so prerendered HTML matches before progress is shown. */
  readonly ready = this.readyState.asReadonly();

  constructor() {
    if (this.browser) {
      afterNextRender(() => this.readyState.set(true));
    }
  }

  materialResult(courseId: string, materialId: string): MaterialResult | undefined {
    return this.state()[courseId]?.materials[materialId];
  }

  materialDraft(courseId: string, materialId: string): MaterialDraft | undefined {
    return this.state()[courseId]?.drafts[materialId];
  }

  saveMaterialDraft(
    courseId: string,
    materialId: string,
    answers: Readonly<Record<string, number>>,
    now: number,
  ): void {
    this.update(courseId, (progress) => ({
      ...progress,
      drafts: { ...progress.drafts, [materialId]: { answers: { ...answers }, savedAt: now } },
    }));
  }

  isMaterialCompleted(courseId: string, materialId: string): boolean {
    return this.materialResult(courseId, materialId) !== undefined;
  }

  completedMaterialCount(courseId: string): number {
    return Object.keys(this.state()[courseId]?.materials ?? {}).length;
  }

  isCourseComplete(courseId: string, materialCount: number): boolean {
    return materialCount > 0 && this.completedMaterialCount(courseId) >= materialCount;
  }

  exam(courseId: string): ExamProgress | null {
    return this.state()[courseId]?.exam ?? null;
  }

  submitMaterial(
    courseId: string,
    materialId: string,
    result: Omit<MaterialResult, 'submittedAt'>,
    now: number,
  ): void {
    this.update(courseId, (progress) => {
      const { [materialId]: _draft, ...drafts } = progress.drafts;
      return {
        ...progress,
        materials: {
          ...progress.materials,
          [materialId]: { ...result, submittedAt: now },
        },
        drafts,
      };
    });
  }

  startExam(courseId: string, now: number): void {
    this.update(courseId, (progress) => {
      if (progress.exam?.submittedAt) {
        return progress;
      }
      return {
        ...progress,
        exam: {
          answers: progress.exam?.answers ?? {},
          startedAt: progress.exam?.startedAt ?? now,
          submittedAt: null,
          reason: null,
        },
      };
    });
  }

  setExamAnswer(courseId: string, questionId: string, option: number): void {
    this.update(courseId, (progress) => {
      const exam = progress.exam;
      if (!exam?.startedAt || exam.submittedAt !== null) {
        return progress;
      }
      return {
        ...progress,
        exam: { ...exam, answers: { ...exam.answers, [questionId]: option } },
      };
    });
  }

  submitExam(courseId: string, reason: ExamSubmitReason, now: number): void {
    this.update(courseId, (progress) => {
      const exam = progress.exam;
      if (!exam?.startedAt || exam.submittedAt !== null) {
        return progress;
      }
      return { ...progress, exam: { ...exam, submittedAt: now, reason } };
    });
  }

  resetExam(courseId: string): void {
    this.update(courseId, (progress) => ({ ...progress, exam: null }));
  }

  private update(courseId: string, change: (progress: CourseProgress) => CourseProgress): void {
    this.state.update((state) => {
      const current = state[courseId] ?? { materials: {}, drafts: {}, exam: null };
      return { ...state, [courseId]: change(current) };
    });
    this.persist();
  }

  private restore(): ProgressState {
    if (!this.browser) {
      return {};
    }
    try {
      const raw = this.document.defaultView?.localStorage.getItem(COURSE_PROGRESS_STORAGE_KEY);
      if (!raw) {
        return {};
      }
      const parsed: unknown = JSON.parse(raw);
      if (!isRecord(parsed)) {
        return {};
      }
      const state: Record<string, CourseProgress> = {};
      for (const [courseId, value] of Object.entries(parsed)) {
        if (!isRecord(value)) {
          continue;
        }
        const materials = isRecord(value['materials'])
          ? (value['materials'] as Record<string, MaterialResult>)
          : {};
        const drafts = isRecord(value['drafts'])
          ? (value['drafts'] as Record<string, MaterialDraft>)
          : {};
        const exam =
          isRecord(value['exam']) && isRecord(value['exam']['answers'])
            ? (value['exam'] as unknown as ExamProgress)
            : null;
        state[courseId] = { materials, drafts, exam };
      }
      return state;
    } catch (error) {
      console.error('Akademu: unable to read saved course progress.', error);
      return {};
    }
  }

  private persist(): void {
    if (!this.browser) {
      return;
    }
    try {
      this.document.defaultView?.localStorage.setItem(
        COURSE_PROGRESS_STORAGE_KEY,
        JSON.stringify(this.state()),
      );
    } catch (error) {
      console.error('Akademu: unable to save course progress.', error);
    }
  }
}
