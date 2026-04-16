import { Component } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SkillService } from '../../services/skill.service';
import { Skill } from '../../models/models';

@Component({
  selector: 'app-add-skill',
  template: `
    <div class="form-container">
      <div class="page-header">
        <h1>
          <mat-icon style="vertical-align: middle; margin-right: 8px;">build</mat-icon>
          Manage Skills
        </h1>
      </div>

      <mat-card class="form-card">
        <mat-card-content>
          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-form-field class="full-width" appearance="outline">
              <mat-label>Skill Name</mat-label>
              <input matInput formControlName="name" placeholder="e.g., Java, Angular, AWS">
              <mat-error *ngIf="form.get('name')?.hasError('required')">Skill name is required</mat-error>
            </mat-form-field>

            <mat-form-field class="full-width" appearance="outline">
              <mat-label>Category (optional)</mat-label>
              <input matInput formControlName="category" placeholder="e.g., Backend, Frontend, Cloud">
            </mat-form-field>

            <button mat-raised-button color="primary" type="submit" [disabled]="form.invalid">Add Skill</button>
          </form>
        </mat-card-content>
      </mat-card>

      <mat-card style="margin-top: 20px;" *ngIf="skills.length > 0">
        <mat-card-header>
          <mat-card-title>Existing Skills ({{ skills.length }})</mat-card-title>
        </mat-card-header>
        <mat-card-content>
          <div style="display: flex; flex-wrap: wrap; gap: 8px; padding: 16px 0;">
            <span class="skill-chip" *ngFor="let skill of skills" style="font-size: 13px; padding: 4px 12px;">
              {{ skill.name }}
              <span *ngIf="skill.category" style="color: #888; margin-left: 4px;">({{ skill.category }})</span>
            </span>
          </div>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class AddSkillComponent {
  form: FormGroup;
  skills: Skill[] = [];

  constructor(
    private fb: FormBuilder,
    private skillService: SkillService,
    private snackBar: MatSnackBar
  ) {
    this.form = this.fb.group({
      name: ['', Validators.required],
      category: ['']
    });
    this.loadSkills();
  }

  loadSkills(): void {
    this.skillService.getAllSkills().subscribe({
      next: (skills) => this.skills = skills,
      error: () => {}
    });
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.skillService.createSkill(this.form.value).subscribe({
      next: (skill) => {
        this.snackBar.open(`Skill "${skill.name}" added!`, 'Close', { duration: 3000 });
        this.form.reset();
        this.loadSkills();
      },
      error: (err) => {
        const msg = err.error?.message || 'Failed to add skill';
        this.snackBar.open(msg, 'Close', { duration: 3000 });
      }
    });
  }
}
