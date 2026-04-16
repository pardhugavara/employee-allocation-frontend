import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { EmployeeService } from '../../services/employee.service';

@Component({
  selector: 'app-add-employee',
  template: `
    <div class="form-container">
      <div class="page-header">
        <h1>
          <mat-icon style="vertical-align: middle; margin-right: 8px;">person_add</mat-icon>
          Add New Employee
        </h1>
      </div>

      <mat-card class="form-card">
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-form-field class="full-width" appearance="outline">
              <mat-label>Full Name</mat-label>
              <input matInput formControlName="fullName" placeholder="Enter full name">
              <mat-error *ngIf="form.get('fullName')?.hasError('required')">Full name is required</mat-error>
            </mat-form-field>

            <mat-form-field class="full-width" appearance="outline">
              <mat-label>Email</mat-label>
              <input matInput formControlName="email" placeholder="Enter email" type="email">
              <mat-error *ngIf="form.get('email')?.hasError('required')">Email is required</mat-error>
              <mat-error *ngIf="form.get('email')?.hasError('email')">Invalid email format</mat-error>
            </mat-form-field>

            <mat-form-field class="full-width" appearance="outline">
              <mat-label>Created By</mat-label>
              <mat-select formControlName="createdBy">
                <mat-option value="PMO">PMO</mat-option>
                <mat-option value="Delivery Manager">Delivery Manager</mat-option>
              </mat-select>
              <mat-error *ngIf="form.get('createdBy')?.hasError('required')">Creator role is required</mat-error>
            </mat-form-field>

            <div style="display: flex; gap: 12px; justify-content: flex-end;">
              <button mat-button type="button" (click)="router.navigate(['/admin/dashboard'])">Cancel</button>
              <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid || submitting">
                {{ submitting ? 'Adding...' : 'Add Employee & Send Email' }}
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class AddEmployeeComponent {
  form: FormGroup;
  submitting = false;

  constructor(
    private fb: FormBuilder,
    private employeeService: EmployeeService,
    private snackBar: MatSnackBar,
    public router: Router
  ) {
    this.form = this.fb.group({
      fullName: ['', Validators.required],
      email: ['', [Validators.required, Validators.email]],
      createdBy: ['', Validators.required]
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.submitting = true;
    this.employeeService.createEmployee(this.form.value).subscribe({
      next: (emp) => {
        this.snackBar.open(`Employee "${emp.fullName}" added! Email link sent.`, 'Close', { duration: 4000 });
        this.router.navigate(['/admin/dashboard']);
      },
      error: (err) => {
        this.submitting = false;
        const msg = err.error?.message || 'Failed to add employee';
        this.snackBar.open(msg, 'Close', { duration: 4000 });
      }
    });
  }
}
