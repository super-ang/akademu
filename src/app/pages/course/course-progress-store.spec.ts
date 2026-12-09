import { TestBed } from '@angular/core/testing';
import { beforeEach, describe, expect, it } from 'vitest';
import { COURSE_PROGRESS_STORAGE_KEY, CourseProgressStore } from './course-progress-store';

const materialResult = (id: number) => ({
  answers: { [`question-${id}`]: 0 },
  points: 5,
  maxPoints: 10,
  correct: 1,
  total: 10,
});

describe('CourseProgressStore', () => {
  beforeEach(() => {
    localStorage.removeItem(COURSE_PROGRESS_STORAGE_KEY);
    TestBed.configureTestingModule({});
  });

  it('records material results and reports when the whole course is complete', () => {
    const store = TestBed.inject(CourseProgressStore);

    expect(store.completedMaterialCount('cpns')).toBe(0);
    expect(store.isCourseComplete('cpns', 3)).toBe(false);

    store.submitMaterial('cpns', 'tiu', materialResult(1), 1000);
    expect(store.isMaterialCompleted('cpns', 'tiu')).toBe(true);
    expect(store.completedMaterialCount('cpns')).toBe(1);
    expect(store.isCourseComplete('cpns', 3)).toBe(false);

    store.submitMaterial('cpns', 'twk', materialResult(2), 2000);
    store.submitMaterial('cpns', 'tkp', materialResult(3), 3000);
    expect(store.isCourseComplete('cpns', 3)).toBe(true);
  });

  it('keeps material drafts separate from submitted results', () => {
    const store = TestBed.inject(CourseProgressStore);

    store.saveMaterialDraft('cpns', 'tiu', { 'cpns-tiu-1': 2, 'cpns-tiu-2': 3 }, 1234);
    expect(store.materialDraft('cpns', 'tiu')).toEqual({
      answers: { 'cpns-tiu-1': 2, 'cpns-tiu-2': 3 },
      savedAt: 1234,
    });
    expect(store.isMaterialCompleted('cpns', 'tiu')).toBe(false);

    store.submitMaterial('cpns', 'tiu', materialResult(1), 2000);
    expect(store.materialDraft('cpns', 'tiu')).toBeUndefined();
    expect(store.isMaterialCompleted('cpns', 'tiu')).toBe(true);
  });

  it('starts and submits the exam, then resets only the exam', () => {
    const store = TestBed.inject(CourseProgressStore);
    store.submitMaterial('toefl', 'structure', materialResult(1), 1000);

    store.startExam('toefl', 5000);
    expect(store.exam('toefl')?.startedAt).toBe(5000);
    expect(store.exam('toefl')?.submittedAt).toBeNull();

    store.setExamAnswer('toefl', 'toefl-s-1', 2);
    expect(store.exam('toefl')?.answers).toEqual({ 'toefl-s-1': 2 });

    store.submitExam('toefl', 'manual', 9000);
    expect(store.exam('toefl')?.submittedAt).toBe(9000);
    expect(store.exam('toefl')?.reason).toBe('manual');

    store.resetExam('toefl');
    expect(store.exam('toefl')).toBeNull();
    expect(store.isMaterialCompleted('toefl', 'structure')).toBe(true);
  });
});
