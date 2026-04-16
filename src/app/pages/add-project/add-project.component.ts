import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { ProjectService } from '../../services/project.service';

@Component({
  selector: 'app-add-project',
  template: `
    <div class="form-container">
      <div class="page-header">
        <h1>
          <mat-icon style="vertical-align: middle; margin-right: 8px;">folder_special</mat-icon>
          Add New Project
        </h1>
      </div>

      <mat-card class="form-card">
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-form-field class="full-width" appearance="outline">
              <mat-label>Project Name</mat-label>
              <input matInput formControlName="name" placeholder="Enter project name">
              <mat-error *ngIf="form.get('name')?.hasError('required')">Project name is required</mat-error>
            </mat-form-field>

            <mat-form-field class="full-width" appearance="outline">
              <mat-label>Description</mat-label>
              <textarea matInput formControlName="description" rows="3" placeholder="Project description"></textarea>
            </mat-form-field>

            <mat-form-field class="full-width" appearance="outline">
              <mat-label>Client Name</mat-label>
              <input matInput formControlName="clientName" placeholder="Client name">
            </mat-form-field>

            <div style="display: flex; gap: 16px;">
              <mat-form-field appearance="outline" style="flex: 1;">
                <mat-label>Start Date</mat-label>
                <input matInput [matDatepicker]="startPicker" formControlName="startDate">
                <mat-datepicker-toggle matIconSuffix [for]="startPicker"></mat-datepicker-toggle>
                <mat-datepicker #startPicker></mat-datepicker>
              </mat-form-field>

              <mat-form-field appearance="outline" style="flex: 1;">
                <mat-label>End Date</mat-label>
                <input matInput [matDatepicker]="endPicker" formControlName="endDate">
                <mat-datepicker-toggle matIconSuffix [for]="endPicker"></mat-datepicker-toggle>
                <mat-datepicker #endPicker></mat-datepicker>
              </mat-form-field>
            </div>

            <div style="display: flex; gap: 12px; justify-content: flex-end;">
              <button mat-button type="button" (click)="router.navigate(['/admin/dashboard'])">Cancel</button>
              <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">Create Project</button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class AddProjectComponent {
  form: FormGroup;

  constructor(
    private fb: FormBuilder,
    private projectService: ProjectService,
    private snackBar: MatSnackBar,
    public router: Router
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      description: [''],
      clientName: [''],
      startDate: [null],
      endDate: [null]
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.projectService.createProject(this.form.value).subscribe({
      next: (project) => {
        this.snackBar.open(`Project "${project.name}" created!`, 'Close', { duration: 3000 });
        this.router.navigate(['/admin/dashboard']);
      },
      error: (err) => {
        const msg = err.error?.message || 'Failed to create project';
        this.snackBar.open(msg, 'Close', { duration: 3000 });
      }
    });
  }
}
