import { Routes } from '@angular/router';
import { MainLayout } from './layout/main-layout/main-layout';
import { FEATURE_PAGE_ROUTES } from './pages/feature-page.routes';

export const routes: Routes = [
  {
    path: 'login',
    title: 'Masuk | Akademu',
    loadComponent: () => import('./pages/login/login').then((m) => m.Login),
  },
  {
    path: '',
    component: MainLayout,
    children: [
      {
        path: '',
        pathMatch: 'full',
        title: 'Pilih Ilmu | Akademu',
        loadComponent: () => import('./pages/home/home').then((m) => m.Home),
      },
      ...FEATURE_PAGE_ROUTES,
    ],
  },
];
