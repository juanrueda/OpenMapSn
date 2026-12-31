import { Routes } from '@angular/router';
import { Admin } from './admin';

export const ADMIN_ROUTES: Routes = [
  {
    path: '',
    component: Admin,
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'eventos' },
      {
        path: 'eventos',
        title: 'Eventos · Administración',
        loadComponent: () =>
          import('./eventos/eventos-admin').then((component) => component.EventosAdmin),
      },
      {
        path: 'tipos',
        title: 'Tipos · Administración',
        loadComponent: () =>
          import('./tipos/tipos-admin').then((component) => component.TiposAdmin),
      },
      {
        path: 'subtipos',
        title: 'Subtipos · Administración',
        loadComponent: () =>
          import('./subtipos/subtipos-admin').then((component) => component.SubtiposAdmin),
      },
      { path: '**', redirectTo: 'eventos' },
    ],
  },
];
