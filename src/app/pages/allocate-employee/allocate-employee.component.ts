import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { Employee, Project } from '../../models/models';
import { EmployeeService } from '../../services/employee.service';
import { ProjectService } from '../../services/project.service';
import { AllocationService } from '../../services/allocation.service';

@Component({
  selector: 'app-allocate-employee',
  template: `
    <div class="form-container">
      <div class="page-header">
        <h1>
          <mat-icon style="vertical-align: middle; margin-right: 8px;">assignment</mat-icon>
          Allocate Employee to Project
        </h1>
      </div>

      <mat-card class="form-card">
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-form-field class="full-width" appearance="outline">
              <mat-label>Select Employee</mat-label>
              <mat-select formControlName="employeeId">
                <mat-option *ngFor="let emp of employees" [value]="emp.id">
                  {{ emp.fullName }} ({{ emp.status }})
                </mat-option>
              </mat-select>
              <mat-error>Employee is required</mat-error>
            </mat-form-field>

            <mat-form-field class="full-width" appearance="outline">
              <mat-label>Select Project</mat-label>
              <mat-select formControlName="projectId" (selectionChange)="onProjectChange()">
                <mat-option *ngFor="let proj of projects" [value]="proj.id">
                  {{ proj.name }} {{ proj.clientName ? '(' + proj.clientName + ')' : '' }}
                  <span *ngIf="proj.startDate && proj.endDate" style="color: #888; font-size: 12px;">
                    &nbsp;| {{ proj.startDate }} to {{ proj.endDate }}
                  </span>
                </mat-option>
              </mat-select>
              <mat-error>Project is required</mat-error>
            </mat-form-field>

            <!-- Project duration info -->
            <div *ngIf="selectedProject" style="background: #e3f2fd; border-radius: 8px; padding: 12px 16px; margin-bottom: 16px; font-size: 13px;">
              <mat-icon style="font-size: 16px; width: 16px; height: 16px; vertical-align: middle; margin-right: 4px;">info</mat-icon>
              <strong>{{ selectedProject.name }}</strong> duration:
              {{ selectedProject.startDate | date:'mediumDate' }} — {{ selectedProject.endDate | date:'mediumDate' }}
              <br><span style="color: #666;">Billing dates must fall within this range.</span>
            </div>

            <div style="display: flex; gap: 16px;">
              <mat-form-field appearance="outline" style="flex: 1;">
                <mat-label>Billing Start Date</mat-label>
                <input matInput [matDatepicker]="startPicker" formControlName="startDate"
                       [min]="projectMinDate" [max]="projectMaxDate">
                <mat-datepicker-toggle matIconSuffix [for]="startPicker"></mat-datepicker-toggle>
                <mat-datepicker #startPicker></mat-datepicker>
                <mat-error>Start date is required</mat-error>
              </mat-form-field>

              <mat-form-field appearance="outline" style="flex: 1;">
                <mat-label>Billing End Date</mat-label>
                <input matInput [matDatepicker]="endPicker" formControlName="endDate"
                       [min]="projectMinDate" [max]="projectMaxDate">
                <mat-datepicker-toggle matIconSuffix [for]="endPicker"></mat-datepicker-toggle>
                <mat-datepicker #endPicker></mat-datepicker>
                <mat-error>End date is required</mat-error>
              </mat-form-field>
            </div>

            <mat-form-field class="full-width" appearance="outline">
              <mat-label>Allocation Percentage</mat-label>
              <input matInput type="number" formControlName="allocationPercentage" min="1" max="100">
            </mat-form-field>

            <div style="display: flex; gap: 12px; justify-content: flex-end;">
              <button mat-button type="button" (click)="router.navigate(['/admin/dashboard'])">Cancel</button>
              <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">Allocate</button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class AllocateEmployeeComponent implements OnInit {
  form: FormGroup;
  employees: Employee[] = [];
  projects: Project[] = [];
  selectedProject: Project | null = null;
  projectMinDate: Date | null = null;
  projectMaxDate: Date | null = null;

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private projectService: ProjectService,
    private allocationService: AllocationService,
    private snackBar: MatSnackBar,
    public router: Router
  ) {
    this.form = this.fb.group({
      employeeId: [null, Validators.required],
      projectId: [null, Validators.required],
      startDate: [null, Validators.required],
      endDate: [null, Validators.required],
      allocationPercentage: [100]
    });
  }

  ngOnInit(): void {
    this.employeeService.getAllEmployees().subscribe({
      next: (emps) => this.employees = emps
    });
    this.projectService.getAllProjects().subscribe({
      next: (projs) => this.projects = projs
    });
  }

  onProjectChange(): void {
    const projectId = this.form.get('projectId')?.value;
    this.selectedProject = this.projects.find(p => p.id === projectId) || null;

    if (this.selectedProject?.startDate && this.selectedProject?.endDate) {
      this.projectMinDate = new Date(this.selectedProject.startDate);
      this.projectMaxDate = new Date(this.selectedProject.endDate);
      // Reset dates when project changes
      this.form.patchValue({ startDate: null, endDate: null });
    } else {
      this.projectMinDate = null;
      this.projectMaxDate = null;
    }
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    const formVal = this.form.value;
    // Format dates to yyyy-MM-dd for the backend
    const request = {
      ...formVal,
      startDate: this.formatDate(formVal.startDate),
      endDate: this.formatDate(formVal.endDate)
    };

    this.allocationService.createAllocation(request).subscribe({
      next: (allocation) => {
        this.snackBar.open(
          `${allocation.employeeName} allocated to ${allocation.projectName}`,
          'Close', { duration: 3000 }
        );
        this.router.navigate(['/admin/dashboard']);
      },
      error: (err) => {
        const msg = err.error?.message || 'Failed to allocate';
        this.snackBar.open(msg, 'Close', { duration: 3000 });
      }
    });
  }

  private formatDate(date: any): string | null {
    if (!date) return null;
    const d = new Date(date);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  }
}
