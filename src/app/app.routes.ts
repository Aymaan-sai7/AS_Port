import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () =>
      import('./features/home/home.component').then((m) => m.HomeComponent),
    title: 'AS _ Full-Stack Developer',
    data: { sharedHome: true },
  },
  {
    path: 'projects',
    loadComponent: () =>
      import('./features/home/home.component').then((m) => m.HomeComponent),
    title: 'Projects — Ayman',
    data: { sharedHome: true },
  },
  {
    path: 'projects/:slug',
    loadComponent: () =>
      import('./features/projects/project-detail/project-detail.component').then(
        (m) => m.ProjectDetailComponent,
      ),
    title: 'Project — Ayman',
  },
  { path: 'case-portfolio/:id', redirectTo: 'projects/:id' },
  { path: 'case-portfolio', redirectTo: 'projects', pathMatch: 'full' },
  { path: '**', redirectTo: '' },
];
