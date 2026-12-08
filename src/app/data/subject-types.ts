import type { IconName } from '../layout/icon';

export interface Localized {
  id: string;
  en: string;
}

/** Plain strings are language-neutral or written in the test's own language; objects are translated. */
export type Copy = string | Localized;

export interface QuestionSection {
  id: string;
  /** Short label used in navigation, for example "TWK" or "Structure". */
  name: string;
  title: Copy;
  instruction: Copy;
  /** `single`: one correct option worth `pointsPerCorrect`. `weighted`: every option carries its own points. */
  scoring: 'single' | 'weighted';
  pointsPerCorrect: number;
  passingScore?: number;
}

export interface Question {
  id: string;
  section: string;
  topic: Copy;
  /** Underlined test parts are written as `{A:text}` and rendered with their letter. */
  prompt: Copy;
  options: readonly Copy[];
  /** Index of the correct option, or of the highest-scoring option for weighted sections. */
  answer: number;
  /** Points per option for weighted sections. */
  points?: readonly number[];
  explanation: Copy;
}

export interface LessonSection {
  id: string;
  title: Copy;
  paragraphs: readonly Copy[];
  points?: readonly Copy[];
}

/** Lightweight data used by menus, the catalog, and route titles. */
export interface SubjectInfo {
  id: string;
  name: string;
  icon: IconName;
  summary: Copy;
  audience: Copy;
  durationMinutes: number;
  questionCount: number;
  /** Section names in order, for example "TWK · TIU · TKP". */
  parts: string;
  /** Language the questions are written in, matching the real test. */
  contentLanguage: 'id' | 'en';
  /** Where the format comes from, shown next to the practice. */
  formatNote: Copy;
}

export interface Subject extends SubjectInfo {
  lessons: readonly LessonSection[];
  examples: readonly Question[];
  sections: readonly QuestionSection[];
  questions: readonly Question[];
}

export const OPTION_LETTERS = ['A', 'B', 'C', 'D', 'E'] as const;

export function localize(copy: Copy, language: 'id' | 'en'): string {
  return typeof copy === 'string' ? copy : copy[language];
}

export interface TextPart {
  text: string;
  mark?: string;
}

/** Splits `{A:text}` markers into underlined parts. */
export function parseMarkedText(text: string): TextPart[] {
  const parts: TextPart[] = [];
  const pattern = /\{([A-E]):([^}]+)\}/g;
  let last = 0;
  for (const match of text.matchAll(pattern)) {
    if (match.index > last) {
      parts.push({ text: text.slice(last, match.index) });
    }
    parts.push({ text: match[2], mark: match[1] });
    last = match.index + match[0].length;
  }
  if (last < text.length) {
    parts.push({ text: text.slice(last) });
  }
  return parts;
}

/** Builds a single-answer question; `answer` is the option letter. */
export function single(
  id: string,
  section: string,
  topic: Copy,
  prompt: Copy,
  options: readonly Copy[],
  answer: (typeof OPTION_LETTERS)[number],
  explanation: Copy,
): Question {
  return { id, section, topic, prompt, options, answer: OPTION_LETTERS.indexOf(answer), explanation };
}

/** Builds a weighted question from `[option, points]` pairs; the 5-point option becomes the answer. */
export function weighted(
  id: string,
  section: string,
  topic: Copy,
  prompt: Copy,
  options: readonly (readonly [Copy, number])[],
  explanation: Copy,
): Question {
  const points = options.map(([, value]) => value);
  return {
    id,
    section,
    topic,
    prompt,
    options: options.map(([option]) => option),
    points,
    answer: points.indexOf(Math.max(...points)),
    explanation,
  };
}
