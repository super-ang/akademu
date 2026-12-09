import type { ResolveFn, Routes } from '@angular/router';
import { findCourseInfo } from '../../data/course-catalog';
import { examGuard, materialGuard } from './course.guard';

const courseTitle =
  (stage: string): ResolveFn<string> =>
  (route) => {
    const name = findCourseInfo(route.paramMap.get('courseId'))?.name ?? 'Belajar';
    return `${name} · ${stage} | Akademu`;
  };

export const COURSE_ROUTES: Routes = [
  {
    path: 'belajar/:courseId/materi/:materialId',
    title: courseTitle('Materi'),
    canActivate: [materialGuard],
    loadComponent: () => import('../material/material-page').then((m) => m.MaterialPage),
  },
  {
    path: 'belajar/:courseId/ujian',
    title: courseTitle('Ujian'),
    canActivate: [examGuard],
    loadComponent: () => import('../exam/exam-page').then((m) => m.ExamPage),
  },
  {
    path: 'belajar/:courseId',
    pathMatch: 'full',
    title: courseTitle('Daftar Materi'),
    loadComponent: () => import('./course-page').then((m) => m.CoursePage),
  },
];
