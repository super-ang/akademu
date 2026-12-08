import { Injectable, signal } from '@angular/core';
import { scoreAnswers } from '../../data/scoring';
import type { Subject } from '../../data/subject-types';

export type SubmitReason = 'manual' | 'timeout';

export interface Submission {
  at: number;
  reason: SubmitReason;
  points: number;
  maxPoints: number;
  passed: boolean | null;
}

export interface Attempt {
  startedAt: number;
  answers: Readonly<Record<string, number>>;
  flagged: readonly string[];
  savedAt: number | null;
  submitted: Submission | null;
}

/** Short status line for catalog cards and the lesson page. */
export function describeAttempt(
  attempt: Attempt,
  questionCount: number,
  text: (indonesian: string, english: string) => string,
): string {
  const submitted = attempt.submitted;
  if (!submitted) {
    const saved = Object.keys(attempt.answers).length;
    return text(
      `Latihan berjalan: ${saved} dari ${questionCount} jawaban tersimpan.`,
      `In progress: ${saved} of ${questionCount} answers saved.`,
    );
  }
  const verdict = submitted.passed === null ? ''
    : submitted.passed ? text(' Memenuhi ambang batas.', ' Meets the thresholds.')
    : text(' Belum memenuhi ambang batas.', ' Below the thresholds.');
  return text(
    `Nilai terakhir: ${submitted.points} dari ${submitted.maxPoints}.${verdict}`,
    `Last score: ${submitted.points} of ${submitted.maxPoints}.${verdict}`,
  );
}

/** Keeps practice attempts in memory only; a page refresh starts every subject fresh. */
@Injectable({ providedIn: 'root' })
export class PracticeStore {
  private readonly state = signal<Readonly<Record<string, Attempt>>>({});
  readonly attempts = this.state.asReadonly();

  start(subjectId: string, now: number): Attempt {
    const existing = this.state()[subjectId];
    if (existing) {
      return existing;
    }
    const attempt: Attempt = { startedAt: now, answers: {}, flagged: [], savedAt: null, submitted: null };
    this.state.update((state) => ({ ...state, [subjectId]: attempt }));
    return attempt;
  }

  save(subjectId: string, answers: Readonly<Record<string, number>>, flagged: readonly string[], now: number): void {
    this.update(subjectId, (attempt) => ({ ...attempt, answers: { ...answers }, flagged: [...flagged], savedAt: now }));
  }

  submit(
    subject: Subject,
    answers: Readonly<Record<string, number>>,
    flagged: readonly string[],
    now: number,
    reason: SubmitReason,
  ): void {
    const { points, maxPoints, passed } = scoreAnswers(subject, answers);
    this.update(subject.id, (attempt) => ({
      ...attempt,
      answers: { ...answers },
      flagged: [...flagged],
      savedAt: now,
      submitted: { at: now, reason, points, maxPoints, passed },
    }));
  }

  reset(subjectId: string): void {
    this.state.update(({ [subjectId]: _removed, ...rest }) => rest);
  }

  private update(subjectId: string, change: (attempt: Attempt) => Attempt): void {
    const attempt = this.state()[subjectId];
    if (!attempt) {
      throw new Error(`No practice attempt has started for "${subjectId}".`);
    }
    if (attempt.submitted) {
      throw new Error(`The practice attempt for "${subjectId}" has already been submitted.`);
    }
    this.state.update((state) => ({ ...state, [subjectId]: change(attempt) }));
  }
}
