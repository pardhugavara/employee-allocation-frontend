import { Routes } from '@angular/router';
import { AdminDashboardComponent } from './pages/admin-dashboard/admin-dashboard.component';
import { AddEmployeeComponent } from './pages/add-employee/add-employee.component';
import { AddProjectComponent } from './pages/add-project/add-project.component';
import { AllocateEmployeeComponent } from './pages/allocate-employee/allocate-employee.component';
import { EmployeeProfileComponent } from './pages/employee-profile/employee-profile.component';

export const routes: Routes = [
  { path: '', redirectTo: '/admin/dashboard', pathMatch: 'full' },
  { path: 'admin/dashboard', component: AdminDashboardComponent },
  { path: 'admin/add-employee', component: AddEmployeeComponent },
  { path: 'admin/add-project', component: AddProjectComponent },
  { path: 'admin/allocate', component: AllocateEmployeeComponent },
  { path: 'employee/profile', component: EmployeeProfileComponent }
];
