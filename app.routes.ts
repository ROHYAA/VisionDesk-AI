import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    redirectTo: 'dashboard',
    pathMatch: 'full'
  },
  {
    path: 'dashboard',
    loadComponent: () => import('./dashboard.component').then(c => c.DashboardComponent)
  },
  {
    path: 'analytics',
    loadComponent: () => import('./analytics.component').then(c => c.AnalyticsComponent)
  },
  {
    path: 'presentation',
    loadComponent: () => import('./presentation.component').then(c => c.PresentationComponent)
  },
  {
    path: 'calibration',
    loadComponent: () => import('./calibration.component').then(c => c.CalibrationComponent)
  }
  // Notes and Settings routes can be seamlessly added here following the same pattern
];