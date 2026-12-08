import { SUBJECT_CATALOG } from './catalog';
import { scoreAnswers } from './scoring';
import { findSubject, parseMarkedText, SUBJECTS } from './subjects';

const sectionCounts = (id: string) => {
  const subject = findSubject(id)!;
  return Object.fromEntries(subject.sections.map((section) =>
    [section.id, subject.questions.filter((question) => question.section === section.id).length]));
};

describe('Subject data', () => {
  it('follows the documented formats', () => {
    expect(sectionCounts('cpns')).toEqual({ twk: 30, tiu: 35, tkp: 45 });
    expect(findSubject('cpns')!.durationMinutes).toBe(100);
    expect(sectionCounts('toefl')).toEqual({ structure: 15, written: 25 });
    expect(findSubject('toefl')!.durationMinutes).toBe(25);
    expect(sectionCounts('psikotest')).toEqual({ deret: 15, verbal: 15, penalaran: 10 });
  });

  it('keeps the lightweight catalog in sync with the full data', () => {
    expect(SUBJECTS.map((subject) => subject.id)).toEqual(SUBJECT_CATALOG.map((subject) => subject.id));
    for (const subject of SUBJECTS) {
      expect(subject.questions.length).toBe(subject.questionCount);
      expect(subject.questions.length).toBeGreaterThanOrEqual(30);
      expect(subject.parts).toBe(subject.sections.map((section) => section.name).join(' · '));
    }
  });

  it('has unique ids, valid keys, and complete weighted options', () => {
    for (const subject of SUBJECTS) {
      const ids = subject.questions.map((question) => question.id);
      expect(new Set(ids).size).toBe(ids.length);
      for (const question of [...subject.examples, ...subject.questions]) {
        const section = subject.sections.find((item) => item.id === question.section);
        expect(section, question.id).toBeDefined();
        expect(question.options.length, question.id).toBeGreaterThanOrEqual(4);
        expect(question.answer, question.id).toBeGreaterThanOrEqual(0);
        expect(question.answer, question.id).toBeLessThan(question.options.length);
        if (section!.scoring === 'weighted') {
          expect([...question.points!].sort(), question.id).toEqual([1, 2, 3, 4, 5]);
          expect(question.points![question.answer], question.id).toBe(5);
        }
        const marks = typeof question.prompt === 'string' ? parseMarkedText(question.prompt).filter((part) => part.mark) : [];
        if (marks.length) {
          expect(marks.map((part) => part.mark), question.id).toEqual(['A', 'B', 'C', 'D']);
          expect(marks.map((part) => part.text), question.id).toEqual(question.options);
        }
      }
    }
  });
});

describe('Scoring', () => {
  const cpns = findSubject('cpns')!;
  const best = Object.fromEntries(cpns.questions.map((question) => [question.id, question.answer]));

  it('scores CPNS like the SKD: 5 per correct TWK/TIU answer and weighted TKP up to 550', () => {
    const score = scoreAnswers(cpns, best);
    expect(score.sections.map((section) => [section.section.name, section.points, section.maxPoints])).toEqual([
      ['TWK', 150, 150], ['TIU', 175, 175], ['TKP', 225, 225],
    ]);
    expect(score.passed).toBe(true);
    expect(scoreAnswers(cpns, {}).passed).toBe(false);
  });

  it('fails the whole SKD when one subtest is below its threshold', () => {
    const tkp = cpns.questions.filter((question) => question.section === 'tkp');
    const lowest = Object.fromEntries(tkp.map((question) => [question.id, question.points!.indexOf(3)]));
    const score = scoreAnswers(cpns, { ...best, ...lowest });
    expect(score.sections[2].points).toBe(135);
    expect(score.sections[2].passed).toBe(false);
    expect(score.passed).toBe(false);
  });

  it('counts correct answers for subjects without thresholds', () => {
    const toefl = findSubject('toefl')!;
    const score = scoreAnswers(toefl, { [toefl.questions[0].id]: toefl.questions[0].answer, [toefl.questions[1].id]: 0 });
    expect([score.points, score.maxPoints, score.passed]).toEqual([1, 40, null]);
  });
});
