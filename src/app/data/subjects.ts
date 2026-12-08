import { CPNS } from './cpns';
import { PSIKOTEST } from './psikotest';
import type { Subject } from './subject-types';
import { TOEFL } from './toefl';

export * from './subject-types';

/** Full lesson and question data. Import only from lazy-loaded pages; menus use `catalog.ts`. */
export const SUBJECTS: readonly Subject[] = [CPNS, TOEFL, PSIKOTEST];

export function findSubject(id: string | null | undefined): Subject | undefined {
  return SUBJECTS.find((subject) => subject.id === id);
}
