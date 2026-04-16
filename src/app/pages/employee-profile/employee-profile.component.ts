import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, FormControl, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Employee, SkillExperience, Certification, PreviousExperience } from '../../models/models';
import { EmployeeService } from '../../services/employee.service';

// Predefined skill suggestions for autocomplete
const SKILL_SUGGESTIONS: string[] = [
  'Java', 'Java EE', 'J2EE', 'Java Spring', 'Spring Boot', 'Spring MVC', 'Spring Cloud',
  'JavaScript', 'TypeScript', 'Angular', 'React', 'Vue.js', 'Node.js', 'Express.js',
  'Python', 'Django', 'Flask', 'C#', '.NET', 'ASP.NET',
  'AWS', 'AWS Lambda', 'AWS EC2', 'AWS S3', 'Azure', 'Azure DevOps', 'Azure Cloud',
  'Google Cloud', 'GCP', 'Docker', 'Kubernetes', 'Terraform',
  'SQL', 'MySQL', 'PostgreSQL', 'Oracle', 'MongoDB', 'Redis', 'Cassandra',
  'HTML', 'CSS', 'SCSS', 'Bootstrap', 'Tailwind CSS',
  'Git', 'Jenkins', 'CI/CD', 'Agile', 'Scrum', 'JIRA',
  'Microservices', 'REST API', 'GraphQL', 'Kafka', 'RabbitMQ',
  'Machine Learning', 'AI', 'Data Science', 'Power BI', 'Tableau',
  'DevOps', 'Linux', 'Shell Scripting', 'Ansible', 'Selenium', 'JUnit', 'Mockito'
];

@Component({
  selector: 'app-employee-profile',
  template: `
    <!-- Loading -->
    <div *ngIf="loading" style="text-align: center; padding: 100px 0;">
      <mat-spinner style="margin: 0 auto;"></mat-spinner>
      <p style="margin-top: 20px; color: #666;">Validating your link...</p>
    </div>

    <!-- Error State -->
    <div *ngIf="error" class="form-container">
      <mat-card style="text-align: center; padding: 60px 20px;">
        <mat-icon style="font-size: 64px; width: 64px; height: 64px; color: #f44336;">error</mat-icon>
        <h2 style="color: #f44336; margin-top: 20px;">{{ errorTitle }}</h2>
        <p style="color: #666;">{{ errorMessage }}</p>
      </mat-card>
    </div>

    <!-- Success State -->
    <div *ngIf="submitted" class="form-container">
      <mat-card>
        <div class="success-container">
          <mat-icon>check_circle</mat-icon>
          <h2>Profile Completed Successfully!</h2>
          <p>Thank you, {{ employee?.fullName }}. Your profile has been updated.</p>
          <p>You can close this window now.</p>
        </div>
      </mat-card>
    </div>

    <!-- Profile Form -->
    <div *ngIf="!loading && !error && !submitted" class="form-container">
      <div class="page-header">
        <h1>
          <mat-icon style="vertical-align: middle; margin-right: 8px;">person</mat-icon>
          Complete Your Profile
        </h1>
      </div>

      <mat-card class="form-card">
        <mat-card-content>
          <!-- Read-only info -->
          <div style="background: #f5f5f5; border-radius: 8px; padding: 16px; margin-bottom: 24px;">
            <div style="display: flex; flex-wrap: wrap; gap: 16px;">
              <div style="min-width: 0; flex: 1;">
                <label style="font-size: 12px; color: #888; display: block;">Full Name</label>
                <strong style="word-break: break-word;">{{ employee?.fullName }}</strong>
              </div>
              <div style="min-width: 0; flex: 1;">
                <label style="font-size: 12px; color: #888; display: block;">Email</label>
                <strong style="word-break: break-all;">{{ employee?.email }}</strong>
              </div>
            </div>
          </div>

          <form [formGroup]="form" (ngSubmit)="onSubmit()">
            <mat-form-field class="full-width" appearance="outline">
              <mat-label>Mobile Number</mat-label>
              <input matInput formControlName="mobile" placeholder="Enter mobile number">
              <mat-error *ngIf="form.get('mobile')?.hasError('required')">Mobile number is required</mat-error>
              <mat-error *ngIf="form.get('mobile')?.hasError('pattern')">Must be exactly 10 digits</mat-error>
            </mat-form-field>

            <mat-form-field class="full-width" appearance="outline">
              <mat-label>Address</mat-label>
              <textarea matInput formControlName="address" rows="2" placeholder="Enter your address"></textarea>
              <mat-error *ngIf="form.get('address')?.hasError('required')">Address is required</mat-error>
            </mat-form-field>

            <mat-form-field class="full-width" appearance="outline">
              <mat-label>Total Years of Experience</mat-label>
              <input matInput type="number" formControlName="experienceYears" min="0" max="50">
              <mat-error *ngIf="form.get('experienceYears')?.hasError('required')">Experience is required</mat-error>
            </mat-form-field>

            <!-- ===== SKILLS SECTION ===== -->
            <div style="margin-bottom: 24px;">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
                <h3 style="margin: 0; color: #333;">
                  <mat-icon style="vertical-align: middle; font-size: 20px; margin-right: 4px;">build</mat-icon>
                  Skills
                </h3>
                <button mat-stroked-button color="primary" type="button" (click)="showSkillForm = true" *ngIf="!showSkillForm">
                  <mat-icon>add</mat-icon> Add Skill
                </button>
              </div>

              <!-- Add Skill Form -->
              <div *ngIf="showSkillForm" style="background: #f5f5f5; border-radius: 8px; padding: 16px; margin-bottom: 12px;">
                <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start;">
                  <mat-form-field appearance="outline" style="flex: 2; min-width: 200px;">
                    <mat-label>Skill Name</mat-label>
                    <input matInput [formControl]="skillNameCtrl" [matAutocomplete]="skillAuto"
                           placeholder="Type skill name e.g. Java, AWS...">
                    <mat-autocomplete #skillAuto="matAutocomplete">
                      <mat-option *ngFor="let s of filteredSkills" [value]="s">{{ s }}</mat-option>
                    </mat-autocomplete>
                  </mat-form-field>
                  <mat-form-field appearance="outline" style="flex: 1; min-width: 80px;">
                    <mat-label>Years</mat-label>
                    <input matInput type="number" [formControl]="skillYearsCtrl" min="0" max="40">
                  </mat-form-field>
                  <mat-form-field appearance="outline" style="flex: 1; min-width: 80px;">
                    <mat-label>Months</mat-label>
                    <input matInput type="number" [formControl]="skillMonthsCtrl" min="0" max="11">
                  </mat-form-field>
                </div>
                <div style="display: flex; gap: 8px; justify-content: flex-end;">
                  <button mat-button type="button" (click)="showSkillForm = false">Cancel</button>
                  <button mat-raised-button color="primary" type="button" (click)="addSkill()"
                          [disabled]="!skillNameCtrl.value">
                    Add
                  </button>
                </div>
              </div>

              <!-- Added Skills List -->
              <div *ngFor="let skill of addedSkills; let i = index"
                   style="display: flex; align-items: center; justify-content: space-between; background: #e3f2fd; border-radius: 8px; padding: 10px 16px; margin-bottom: 6px;">
                <div>
                  <strong style="color: #1565c0;">{{ skill.skillName }}</strong>
                  <span style="color: #666; margin-left: 8px; font-size: 13px;">
                    {{ skill.years || 0 }} yr{{ skill.years !== 1 ? 's' : '' }}
                    {{ skill.months ? skill.months + ' mo' : '' }}
                  </span>
                </div>
                <button mat-icon-button type="button" (click)="removeSkill(i)" style="color: #f44336;">
                  <mat-icon>close</mat-icon>
                </button>
              </div>
              <p *ngIf="addedSkills.length === 0" style="color: #999; font-size: 13px; margin: 0;">
                No skills added yet. Click "Add Skill" to get started.
              </p>
            </div>

            <!-- ===== CERTIFICATIONS SECTION ===== -->
            <div style="margin-bottom: 24px;">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
                <h3 style="margin: 0; color: #333;">
                  <mat-icon style="vertical-align: middle; font-size: 20px; margin-right: 4px;">verified</mat-icon>
                  Certifications
                </h3>
                <button mat-stroked-button color="accent" type="button" (click)="showCertForm = true" *ngIf="!showCertForm">
                  <mat-icon>add</mat-icon> Add Certification
                </button>
              </div>

              <!-- Add Certification Form -->
              <div *ngIf="showCertForm" style="background: #f5f5f5; border-radius: 8px; padding: 16px; margin-bottom: 12px;">
                <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start;">
                  <mat-form-field appearance="outline" style="flex: 1; min-width: 200px;">
                    <mat-label>Certification Name</mat-label>
                    <input matInput [formControl]="certNameCtrl" placeholder="e.g. AWS Certified Solutions Architect">
                  </mat-form-field>
                  <mat-form-field appearance="outline" style="flex: 1; min-width: 200px;">
                    <mat-label>Certificate URL</mat-label>
                    <input matInput [formControl]="certUrlCtrl" placeholder="https://...">
                  </mat-form-field>
                </div>
                <div style="display: flex; gap: 8px; justify-content: flex-end;">
                  <button mat-button type="button" (click)="showCertForm = false">Cancel</button>
                  <button mat-raised-button color="accent" type="button" (click)="addCertification()"
                          [disabled]="!certNameCtrl.value">
                    Add
                  </button>
                </div>
              </div>

              <!-- Added Certifications List -->
              <div *ngFor="let cert of addedCertifications; let i = index"
                   style="display: flex; align-items: center; justify-content: space-between; background: #fce4ec; border-radius: 8px; padding: 10px 16px; margin-bottom: 6px;">
                <div>
                  <strong style="color: #c62828;">{{ cert.name }}</strong>
                  <a *ngIf="cert.url" [href]="cert.url" target="_blank" rel="noopener noreferrer"
                     style="color: #1565c0; margin-left: 8px; font-size: 13px;">
                    <mat-icon style="font-size: 14px; width: 14px; height: 14px; vertical-align: middle;">open_in_new</mat-icon>
                    View
                  </a>
                </div>
                <button mat-icon-button type="button" (click)="removeCertification(i)" style="color: #f44336;">
                  <mat-icon>close</mat-icon>
                </button>
              </div>
              <p *ngIf="addedCertifications.length === 0" style="color: #999; font-size: 13px; margin: 0;">
                No certifications added yet.
              </p>
            </div>

            <!-- ===== PREVIOUS EXPERIENCE SECTION ===== -->
            <div style="margin-bottom: 24px;">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 12px;">
                <h3 style="margin: 0; color: #333;">
                  <mat-icon style="vertical-align: middle; font-size: 20px; margin-right: 4px;">work_history</mat-icon>
                  Previous Experience
                </h3>
                <button mat-stroked-button color="primary" type="button" (click)="showExpForm = true" *ngIf="!showExpForm">
                  <mat-icon>add</mat-icon> Add Experience
                </button>
              </div>

              <!-- Add Experience Form -->
              <div *ngIf="showExpForm" style="background: #f5f5f5; border-radius: 8px; padding: 16px; margin-bottom: 12px;">
                <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start;">
                  <mat-form-field appearance="outline" style="flex: 1; min-width: 200px;">
                    <mat-label>Company Name</mat-label>
                    <input matInput [formControl]="expCompanyCtrl" placeholder="e.g. Infosys">
                  </mat-form-field>
                  <mat-form-field appearance="outline" style="flex: 1; min-width: 200px;">
                    <mat-label>Project Name</mat-label>
                    <input matInput [formControl]="expProjectCtrl" placeholder="e.g. Banking Portal">
                  </mat-form-field>
                </div>
                <div style="display: flex; flex-wrap: wrap; gap: 12px; align-items: flex-start;">
                  <mat-form-field appearance="outline" style="flex: 1; min-width: 160px;">
                    <mat-label>From Date</mat-label>
                    <input matInput [matDatepicker]="fromPicker" [formControl]="expFromCtrl" placeholder="Start date">
                    <mat-datepicker-toggle matSuffix [for]="fromPicker"></mat-datepicker-toggle>
                    <mat-datepicker #fromPicker></mat-datepicker>
                  </mat-form-field>
                  <mat-form-field appearance="outline" style="flex: 1; min-width: 160px;">
                    <mat-label>To Date</mat-label>
                    <input matInput [matDatepicker]="toPicker" [formControl]="expToCtrl" placeholder="End date">
                    <mat-datepicker-toggle matSuffix [for]="toPicker"></mat-datepicker-toggle>
                    <mat-datepicker #toPicker></mat-datepicker>
                  </mat-form-field>
                </div>
                <mat-form-field appearance="outline" class="full-width">
                  <mat-label>Description (What you did in this project)</mat-label>
                  <textarea matInput [formControl]="expDescCtrl" rows="3"
                            placeholder="Briefly describe your role and what you worked on..."></textarea>
                </mat-form-field>
                <div style="display: flex; gap: 8px; justify-content: flex-end;">
                  <button mat-button type="button" (click)="showExpForm = false">Cancel</button>
                  <button mat-raised-button color="primary" type="button" (click)="addExperience()"
                          [disabled]="!expCompanyCtrl.value || !expProjectCtrl.value">
                    Add
                  </button>
                </div>
              </div>

              <!-- Added Experiences List -->
              <div *ngFor="let exp of addedExperiences; let i = index"
                   style="background: #e8f5e9; border-radius: 8px; padding: 12px 16px; margin-bottom: 8px; position: relative;">
                <button mat-icon-button type="button" (click)="removeExperience(i)"
                        style="position: absolute; top: 4px; right: 4px; color: #f44336;">
                  <mat-icon>close</mat-icon>
                </button>
                <div style="display: flex; flex-wrap: wrap; gap: 8px; align-items: center; margin-bottom: 4px;">
                  <strong style="color: #2e7d32;">{{ exp.companyName }}</strong>
                  <span style="color: #666;">—</span>
                  <span style="color: #333;">{{ exp.projectName }}</span>
                </div>
                <div style="font-size: 12px; color: #888; margin-bottom: 4px;">
                  {{ exp.fromDate }} → {{ exp.toDate }}
                </div>
                <div *ngIf="exp.description" style="font-size: 13px; color: #555;">
                  {{ exp.description }}
                </div>
              </div>
              <p *ngIf="addedExperiences.length === 0" style="color: #999; font-size: 13px; margin: 0;">
                No previous experience added yet.
              </p>
            </div>

            <div style="display: flex; justify-content: flex-end;">
              <button mat-raised-button color="primary" type="submit"
                      [disabled]="form.invalid || submitting" style="padding: 0 32px;">
                {{ submitting ? 'Submitting...' : 'Submit Profile' }}
              </button>
            </div>
          </form>
        </mat-card-content>
      </mat-card>
    </div>
  `
})
export class EmployeeProfileComponent implements OnInit {
  form: FormGroup;
  token = '';
  employee: Employee | null = null;
  loading = true;
  error = false;
  errorTitle = '';
  errorMessage = '';
  submitted = false;
  submitting = false;

  // Skill add form
  showSkillForm = false;
  skillNameCtrl = new FormControl('');
  skillYearsCtrl = new FormControl(0);
  skillMonthsCtrl = new FormControl(0);
  addedSkills: SkillExperience[] = [];
  filteredSkills: string[] = [];

  // Certification add form
  showCertForm = false;
  certNameCtrl = new FormControl('');
  certUrlCtrl = new FormControl('');
  addedCertifications: Certification[] = [];

  // Previous experience add form
  showExpForm = false;
  expCompanyCtrl = new FormControl('');
  expProjectCtrl = new FormControl('');
  expFromCtrl = new FormControl<Date | null>(null);
  expToCtrl = new FormControl<Date | null>(null);
  expDescCtrl = new FormControl('');
  addedExperiences: PreviousExperience[] = [];

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private employeeService: EmployeeService,
    private snackBar: MatSnackBar
  ) {
    this.form = this.fb.group({
      mobile: ['', [Validators.required, Validators.pattern('^[0-9]{10}$')]],
      address: ['', Validators.required],
      experienceYears: [null, Validators.required]
    });

    // Autocomplete filter for skill name
    this.skillNameCtrl.valueChanges.subscribe(val => {
      const search = (val || '').toLowerCase();
      this.filteredSkills = SKILL_SUGGESTIONS.filter(s =>
        s.toLowerCase().includes(search)
      ).slice(0, 10);
    });
  }

  ngOnInit(): void {
    this.token = this.route.snapshot.queryParams['token'] || '';

    if (!this.token) {
      this.showError('Invalid Link', 'No token provided. Please use the link from your email.');
      return;
    }

    this.employeeService.validateToken(this.token).subscribe({
      next: (emp) => {
        this.employee = emp;
        this.loading = false;
      },
      error: (err) => {
        this.loading = false;
        const status = err.status;
        if (status === 400) {
          this.showError('Invalid Token', 'This link has already been used or is invalid.');
        } else if (status === 410) {
          this.showError('Link Expired', 'This link has expired. Please contact your admin for a new link.');
        } else {
          this.showError('Error', err.error?.message || 'Something went wrong. Please try again.');
        }
      }
    });
  }

  addSkill(): void {
    const name = (this.skillNameCtrl.value || '').trim();
    if (!name) return;
    this.addedSkills.push({
      skillName: name,
      years: this.skillYearsCtrl.value || 0,
      months: this.skillMonthsCtrl.value || 0
    });
    this.skillNameCtrl.setValue('');
    this.skillYearsCtrl.setValue(0);
    this.skillMonthsCtrl.setValue(0);
    this.showSkillForm = false;
  }

  removeSkill(index: number): void {
    this.addedSkills.splice(index, 1);
  }

  addCertification(): void {
    const name = (this.certNameCtrl.value || '').trim();
    if (!name) return;
    this.addedCertifications.push({
      name: name,
      url: (this.certUrlCtrl.value || '').trim()
    });
    this.certNameCtrl.setValue('');
    this.certUrlCtrl.setValue('');
    this.showCertForm = false;
  }

  removeCertification(index: number): void {
    this.addedCertifications.splice(index, 1);
  }

  addExperience(): void {
    const company = (this.expCompanyCtrl.value || '').trim();
    const project = (this.expProjectCtrl.value || '').trim();
    if (!company || !project) return;

    const fromDate = this.expFromCtrl.value ? this.formatDate(this.expFromCtrl.value) : '';
    const toDate = this.expToCtrl.value ? this.formatDate(this.expToCtrl.value) : '';

    this.addedExperiences.push({
      companyName: company,
      projectName: project,
      fromDate,
      toDate,
      description: (this.expDescCtrl.value || '').trim()
    });
    this.expCompanyCtrl.setValue('');
    this.expProjectCtrl.setValue('');
    this.expFromCtrl.setValue(null);
    this.expToCtrl.setValue(null);
    this.expDescCtrl.setValue('');
    this.showExpForm = false;
  }

  removeExperience(index: number): void {
    this.addedExperiences.splice(index, 1);
  }

  private formatDate(date: Date): string {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, '0');
    const d = String(date.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }

  onSubmit(): void {
    if (this.form.invalid) return;

    this.submitting = true;

    const request = {
      token: this.token,
      ...this.form.value,
      skillExperiences: this.addedSkills,
      certifications: this.addedCertifications,
      previousExperience: this.addedExperiences
    };

    this.employeeService.updateProfile(request).subscribe({
      next: (emp) => {
        this.employee = emp;
        this.submitted = true;
        this.submitting = false;
      },
      error: (err) => {
        this.submitting = false;
        const msg = err.error?.message || 'Failed to update profile';
        this.snackBar.open(msg, 'Close', { duration: 4000 });
      }
    });
  }

  private showError(title: string, message: string): void {
    this.error = true;
    this.errorTitle = title;
    this.errorMessage = message;
    this.loading = false;
  }
}
