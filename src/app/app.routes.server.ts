import { RenderMode, ServerRoute } from '@angular/ssr';
import { SUBJECT_CATALOG } from './data/catalog';

const subjectParams = async () => SUBJECT_CATALOG.map((subject) => ({ subjectId: subject.id }));

export const serverRoutes: ServerRoute[] = [
  {
    path: 'materi/:subjectId',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: subjectParams,
  },
  {
    path: 'materi/:subjectId/soal',
    renderMode: RenderMode.Prerender,
    getPrerenderParams: subjectParams,
  },
  {
    path: 'belajar/:courseId/materi/:materialId',
    renderMode: RenderMode.Client,
  },
  {
    path: 'belajar/:courseId/ujian',
    renderMode: RenderMode.Client,
  },
  {
    path: 'belajar/:courseId',
    renderMode: RenderMode.Client,
  },
  {
    path: '**',
    renderMode: RenderMode.Prerender,
  },
];
