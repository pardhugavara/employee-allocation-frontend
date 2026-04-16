import { Component } from '@angular/core';

@Component({
  selector: 'app-root',
  template: `
    <mat-toolbar color="primary">
      <mat-icon>assignment_ind</mat-icon>
      <span style="margin-left: 8px; font-weight: 500;">Admin Portal</span>
      <span class="toolbar-spacer"></span>
      <div class="nav-links">
        <a routerLink="/admin/dashboard" routerLinkActive="active">Dashboard</a>
        <a routerLink="/admin/add-employee" routerLinkActive="active">Add Employee</a>
        <a routerLink="/admin/add-project" routerLinkActive="active">Add Project</a>
        <a routerLink="/admin/allocate" routerLinkActive="active">Allocate</a>
      </div>
    </mat-toolbar>
    <div class="container">
      <router-outlet></router-outlet>
    </div>
  `
})
export class AppComponent {
  title = 'Resource Allocation System';
}
