import { Routes } from '@angular/router';
import { usersRoutes } from './features/users/users.feature';

export const routes: Routes = [
  { path: '', redirectTo: '/users', pathMatch: 'full' },
  { path: 'users', children: usersRoutes },
  { path: '**', redirectTo: '/users' },
];