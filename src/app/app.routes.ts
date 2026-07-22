import { Routes } from '@angular/router';
import { authGuard, guestGuard } from './core/guards/auth.guard';

export const routes: Routes = [
  {
    path: 'login',
    canActivate: [guestGuard],
    loadComponent: () => import('./features/auth/login/login').then((m) => m.Login),
  },
  {
    path: '',
    canActivate: [authGuard],
    loadComponent: () => import('./layout/shell/shell').then((m) => m.Shell),
    children: [
      { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
      {
        path: 'dashboard',
        loadComponent: () => import('./features/dashboard/dashboard').then((m) => m.Dashboard),
        title: 'Dashboard · Orbit CRM',
      },
      {
        path: 'contacts',
        loadComponent: () =>
          import('./features/contacts/contact-list/contact-list').then((m) => m.ContactList),
        title: 'Contacts · Orbit CRM',
      },
      {
        path: 'companies',
        loadComponent: () => import('./features/companies/company-list').then((m) => m.CompanyList),
        title: 'Companies · Orbit CRM',
      },
      // {
      //   path: 'deals',
      //   loadComponent: () =>
      //     import('./features/deals/deal-board/deal-board').then((m) => m.DealBoard),
      //   title: 'Pipeline · Orbit CRM',
      // },
      {
        path: 'activities',
        loadComponent: () =>
          import('./features/activities/activity-list').then((m) => m.ActivityList),
        title: 'Activities · Orbit CRM',
      },
    ],
  },
  { path: '**', redirectTo: 'dashboard' },
];
