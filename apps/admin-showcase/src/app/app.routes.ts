import { Routes } from '@angular/router';

export const appRoutes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'overview',
  },
  {
    path: 'overview',
    title: 'Overview | Origo Admin Showcase',
    loadComponent: () =>
      import('./pages/overview/overview-page.component').then(m => m.OverviewPageComponent),
  },
  {
    path: 'auth/login',
    title: 'Login Form (Epic 1) | Origo Admin Showcase',
    loadComponent: () =>
      import('./pages/auth/login-page.component').then(m => m.LoginPageComponent),
  },
  {
    path: 'auth/register',
    title: 'Registration Form (Epic 1) | Origo Admin Showcase',
    loadComponent: () =>
      import('./pages/auth/register-page.component').then(m => m.RegistrationPageComponent),
  },
  {
    path: 'navigation',
    title: 'Navigation (Epic 2.1) | Origo Admin Showcase',
    loadComponent: () =>
      import('./pages/navigation/navigation-page.component').then(m => m.NavigationPageComponent),
  },
  {
    path: 'overlays',
    title: 'Modals & Overlays (Epic 2.2) | Origo Admin Showcase',
    loadComponent: () =>
      import('./pages/overlays/overlays-page.component').then(m => m.OverlaysPageComponent),
  },
  {
    path: 'feedback',
    title: 'Messaging & Notifications (Epic 2.3) | Origo Admin Showcase',
    loadComponent: () =>
      import('./pages/feedback/feedback-page.component').then(m => m.FeedbackPageComponent),
  },
  {
    path: 'status',
    title: 'Status & Loading (Epic 2.4) | Origo Admin Showcase',
    loadComponent: () =>
      import('./pages/status/status-page.component').then(m => m.StatusPageComponent),
  },
  {
    path: 'interactions',
    title: 'Utility & Interactions (Epic 2.5) | Origo Admin Showcase',
    loadComponent: () =>
      import('./pages/interactions/interactions-page.component').then(
        m => m.InteractionsPageComponent
      ),
  },
  {
    path: '**',
    redirectTo: 'overview',
  },
];
