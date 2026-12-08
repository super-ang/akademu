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
    path: '**',
    renderMode: RenderMode.Prerender
  }
];
