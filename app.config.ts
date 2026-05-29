import { ApplicationConfig } from '@angular/core';
import { provideRouter, withViewTransitions } from '@angular/router';
import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    // Providing routing with modern view transitions for that premium SaaS feel
    provideRouter(routes, withViewTransitions())
  ]
};