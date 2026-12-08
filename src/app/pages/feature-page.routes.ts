import type { ResolveFn, Routes } from '@angular/router';
import { authGuard } from '../auth/auth.guard';
import { findSubjectInfo } from '../data/catalog';

const subjectTitle = (stage: string): ResolveFn<string> => (route) =>
  `${findSubjectInfo(route.paramMap.get('subjectId'))?.name ?? 'Materi tidak ditemukan'} · ${stage} | Akademu`;

export const FEATURE_PAGE_ROUTES: Routes = [
  {
    path: 'materi/:subjectId',
    title: subjectTitle('Belajar'),
    canActivate: [authGuard],
    loadComponent: () => import('./learn/learn').then((m) => m.Learn),
  },
  {
    path: 'materi/:subjectId/soal',
    title: subjectTitle('Kerjakan Soal'),
    canActivate: [authGuard],
    loadComponent: () => import('./practice/practice').then((m) => m.Practice),
  },
];
