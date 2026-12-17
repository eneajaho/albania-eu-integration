import type { Routes } from '@angular/router';

// Titles are set by the shell from the i18n dictionary, so they follow the language.
export const routes: Routes = [
  { path: '', data: { nav: 'nav.explore' }, loadComponent: () => import('./pages/explore/explore-page').then((m) => m.ExplorePage) },
  { path: 'change/:id', data: { nav: 'nav.explore' }, loadComponent: () => import('./pages/change/change-page').then((m) => m.ChangePage) },
  { path: 'dates', data: { nav: 'nav.dates' }, loadComponent: () => import('./pages/dates/dates-page').then((m) => m.DatesPage) },
  { path: 'clusters', data: { nav: 'nav.clusters' }, loadComponent: () => import('./pages/clusters/clusters-page').then((m) => m.ClustersPage) },
  { path: 'cluster/:n', data: { nav: 'nav.clusters', ownTitle: true }, loadComponent: () => import('./pages/clusters/cluster-page').then((m) => m.ClusterPage) },
  { path: 'timeline', data: { nav: 'nav.timeline' }, loadComponent: () => import('./pages/timeline/timeline-page').then((m) => m.TimelinePage) },
  { path: 'saved', data: { nav: 'nav.saved' }, loadComponent: () => import('./pages/saved/saved-page').then((m) => m.SavedPage) },
  { path: 'about', data: { nav: 'nav.about' }, loadComponent: () => import('./pages/about/about-page').then((m) => m.AboutPage) },
  { path: '**', redirectTo: '' },
];
