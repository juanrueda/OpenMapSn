import { Routes } from '@angular/router';
import { MapPage } from './map-page/map-page';

export const routes: Routes = [
  { path: '', component: MapPage, title: 'Mapas abiertos San Nicolás' },
  {
    path: 'admin',
    title: 'Administración',
    loadChildren: () => import('./admin/admin.routes').then((module) => module.ADMIN_ROUTES),
  },
  { path: '**', redirectTo: '' },
];
