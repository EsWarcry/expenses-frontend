import { Routes } from '@angular/router';
import { DashboardComponent } from './modules/dashboard/pages/dashboard.component';

export const routes: Routes = [
    {
    path: '',
    component: DashboardComponent,
    loadChildren: () =>
      import('./modules/dashboard/dashboard-routing.module').then(
        (m) => m.DashboardRoutingModule
      ),
  },
  { path: '**', redirectTo: '' },
];

