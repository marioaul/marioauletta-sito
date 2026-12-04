import { Routes } from '@angular/router';
import { Home } from './home/home';

export const routes: Routes = [
  { path: '', component: Home, title: 'Mario Auletta - Player One' },
  {
    path: 'classic',
    loadComponent: () => import('./classic/classic').then((m) => m.Classic),
    title: 'Mario Auletta, carta d’identità',
  },
  { path: '**', redirectTo: '' },
];
