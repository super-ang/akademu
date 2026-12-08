import type { Question, QuestionSection, Subject } from './subject-types';

export type QuestionStatus = 'correct' | 'partial' | 'wrong' | 'blank';

export interface SectionScore {
  section: QuestionSection;
  points: number;
  maxPoints: number;
  correct: number;
  answered: number;
  total: number;
  /** `null` when the section has no passing score. */
  passed: boolean | null;
}

export interface SubjectScore {
  sections: SectionScore[];
  points: number;
  maxPoints: number;
  correct: number;
  answered: number;
  total: number;
  /** `true` only when every section with a threshold is met; `null` when no section has one. */
  passed: boolean | null;
}

export function sectionOf(subject: Subject, question: Question): QuestionSection {
  const section = subject.sections.find((item) => item.id === question.section);
  if (!section) {
    throw new Error(`Question "${question.id}" uses unknown section "${question.section}".`);
  }
  return section;
}

export function questionPoints(section: QuestionSection, question: Question, chosen: number | undefined): number {
  if (chosen === undefined) {
    return 0;
  }
  if (section.scoring === 'weighted') {
    return question.points?.[chosen] ?? 0;
  }
  return chosen === question.answer ? section.pointsPerCorrect : 0;
}

export function questionStatus(section: QuestionSection, question: Question, chosen: number | undefined): QuestionStatus {
  if (chosen === undefined) {
    return 'blank';
  }
  if (chosen === question.answer) {
    return 'correct';
  }
  return section.scoring === 'weighted' ? 'partial' : 'wrong';
}

export function scoreAnswers(subject: Subject, answers: Readonly<Record<string, number>>): SubjectScore {
  const sections = subject.sections.map((section) => {
    const questions = subject.questions.filter((question) => question.section === section.id);
    let points = 0;
    let correct = 0;
    let answered = 0;
    for (const question of questions) {
      const chosen = answers[question.id];
      points += questionPoints(section, question, chosen);
      if (chosen !== undefined) {
        answered++;
        if (chosen === question.answer) {
          correct++;
        }
      }
    }
    const maxPoints = questions.length * section.pointsPerCorrect;
    const passed = section.passingScore === undefined ? null : points >= section.passingScore;
    return { section, points, maxPoints, correct, answered, total: questions.length, passed };
  });
  const sum = (key: 'points' | 'maxPoints' | 'correct' | 'answered' | 'total') =>
    sections.reduce((total, section) => total + section[key], 0);
  const thresholds = sections.filter((section) => section.passed !== null);
  return {
    sections,
    points: sum('points'),
    maxPoints: sum('maxPoints'),
    correct: sum('correct'),
    answered: sum('answered'),
    total: sum('total'),
    passed: thresholds.length ? thresholds.every((section) => section.passed) : null,
  };
}
