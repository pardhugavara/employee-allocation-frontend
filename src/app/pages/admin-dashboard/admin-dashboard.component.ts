import { Component, OnInit, OnDestroy } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Employee } from '../../models/models';
import { EmployeeService } from '../../services/employee.service';
import * as XLSX from 'xlsx';

@Component({
  selector: 'app-admin-dashboard',
  template: `
    <div class="page-header">
      <h1>
        <mat-icon style="vertical-align: middle; margin-right: 8px;">dashboard</mat-icon>
        Admin Dashboard
      </h1>
    </div>

    <div class="kanban-board">
      <!-- PENDING Column -->
      <div class="kanban-column">
        <div class="kanban-column-header pending">
          <span>🕐 Pending</span>
          <span class="count-badge">{{ pendingEmployees.length }}</span>
        </div>
        <div *ngFor="let emp of pendingEmployees">
          <div class="employee-card">
            <div class="card-name">{{ emp.fullName }}</div>
            <div class="card-detail">
              <mat-icon>email</mat-icon> {{ emp.email }}
            </div>
            <div class="card-detail" *ngIf="emp.experienceYears">
              <mat-icon>work</mat-icon> {{ emp.experienceYears }} yrs exp
            </div>
            <div class="card-detail" *ngIf="emp.currentProjectName">
              <mat-icon>folder</mat-icon> {{ emp.currentProjectName }}
            </div>
            <div class="card-detail" *ngIf="emp.projectHistory && emp.projectHistory.length > 0">
              <mat-icon>date_range</mat-icon> Billing:
              {{ emp.projectHistory[0].startDate | date:'mediumDate' }}
              <span *ngIf="emp.projectHistory[0].endDate"> — {{ emp.projectHistory[0].endDate | date:'mediumDate' }}</span>
            </div>
            <div class="card-detail">
              <mat-icon>person_add</mat-icon> Added by: {{ emp.createdBy }}
            </div>
            <div class="card-skills">
              <span class="skill-chip" *ngFor="let skill of emp.skillExperiences">{{ skill.skillName }}</span>
            </div>
            <div class="card-footer">
              <span class="profile-badge" [class.completed]="emp.profileCompleted" [class.pending]="!emp.profileCompleted">
                Profile: {{ emp.profileCompleted ? 'YES' : 'NO' }}
              </span>
            </div>
            <div class="card-actions">
              <button mat-stroked-button color="primary" (click)="moveStatus(emp, 'IN_PROGRESS')">
                Move to In Progress →
              </button>
              <button mat-stroked-button color="warn" (click)="deleteEmployee(emp)">
                <mat-icon style="font-size: 16px; width: 16px; height: 16px; margin-right: 4px;">delete</mat-icon>
                Delete
              </button>
            </div>
          </div>
        </div>
        <div *ngIf="pendingEmployees.length === 0" style="text-align: center; color: #999; padding: 40px 0;">
          No pending employees
        </div>
      </div>

      <!-- IN_PROGRESS Column -->
      <div class="kanban-column">
        <div class="kanban-column-header in-progress">
          <span>🔄 In Progress</span>
          <span class="count-badge">{{ inProgressEmployees.length }}</span>
        </div>
        <div *ngFor="let emp of inProgressEmployees">
          <div class="employee-card">
            <div class="card-name">{{ emp.fullName }}</div>
            <div class="card-detail">
              <mat-icon>email</mat-icon> {{ emp.email }}
            </div>
            <div class="card-detail" *ngIf="emp.experienceYears">
              <mat-icon>work</mat-icon> {{ emp.experienceYears }} yrs exp
            </div>
            <div class="card-detail" *ngIf="emp.currentProjectName">
              <mat-icon>folder</mat-icon> {{ emp.currentProjectName }}
            </div>
            <div class="card-detail" *ngIf="emp.projectHistory && emp.projectHistory.length > 0">
              <mat-icon>date_range</mat-icon> Billing:
              {{ emp.projectHistory[0].startDate | date:'mediumDate' }}
              <span *ngIf="emp.projectHistory[0].endDate"> — {{ emp.projectHistory[0].endDate | date:'mediumDate' }}</span>
            </div>
            <div class="card-detail">
              <mat-icon>person_add</mat-icon> Added by: {{ emp.createdBy }}
            </div>
            <div class="card-skills">
              <span class="skill-chip" *ngFor="let skill of emp.skillExperiences">{{ skill.skillName }}</span>
            </div>
            <div class="card-footer">
              <span class="profile-badge" [class.completed]="emp.profileCompleted" [class.pending]="!emp.profileCompleted">
                Profile: {{ emp.profileCompleted ? 'YES' : 'NO' }}
              </span>
            </div>
            <div class="card-actions">
              <button mat-stroked-button color="warn" (click)="moveStatus(emp, 'PENDING')">
                ← Pending
              </button>
              <button mat-stroked-button color="accent" (click)="moveStatus(emp, 'FINISHED')"
                      [disabled]="!emp.profileCompleted"
                      [matTooltip]="!emp.profileCompleted ? 'Profile must be completed first' : ''">
                Finished →
              </button>
            </div>
          </div>
        </div>
        <div *ngIf="inProgressEmployees.length === 0" style="text-align: center; color: #999; padding: 40px 0;">
          No in-progress employees
        </div>
      </div>

      <!-- FINISHED Column -->
      <div class="kanban-column">
        <div class="kanban-column-header finished">
          <span>✅ Finished</span>
          <div style="display: flex; align-items: center; gap: 8px;">
            <span class="count-badge">{{ finishedEmployees.length }}</span>
            <button mat-mini-fab color="primary" (click)="exportToExcel()"
                    matTooltip="Download Finished Employees as Excel"
                    [disabled]="finishedEmployees.length === 0"
                    style="width: 32px; height: 32px; line-height: 32px;">
              <mat-icon style="font-size: 18px; width: 18px; height: 18px;">download</mat-icon>
            </button>
          </div>
        </div>
        <div *ngFor="let emp of finishedEmployees">
          <div class="employee-card">
            <div class="card-name">{{ emp.fullName }}</div>
            <div class="card-detail">
              <mat-icon>email</mat-icon> {{ emp.email }}
            </div>
            <div class="card-detail" *ngIf="emp.experienceYears">
              <mat-icon>work</mat-icon> {{ emp.experienceYears }} yrs exp
            </div>
            <div class="card-detail" *ngIf="emp.currentProjectName">
              <mat-icon>folder</mat-icon> {{ emp.currentProjectName }}
            </div>
            <div class="card-detail" *ngIf="emp.projectHistory && emp.projectHistory.length > 0">
              <mat-icon>date_range</mat-icon> Billing:
              {{ emp.projectHistory[0].startDate | date:'mediumDate' }}
              <span *ngIf="emp.projectHistory[0].endDate"> — {{ emp.projectHistory[0].endDate | date:'mediumDate' }}</span>
            </div>
            <div class="card-detail">
              <mat-icon>person_add</mat-icon> Added by: {{ emp.createdBy }}
            </div>
            <div class="card-skills">
              <span class="skill-chip" *ngFor="let skill of emp.skillExperiences">{{ skill.skillName }}</span>
            </div>
            <div class="card-footer">
              <span class="profile-badge completed">
                Profile: {{ emp.profileCompleted ? 'YES' : 'NO' }}
              </span>
            </div>
            <div class="card-actions">
              <button mat-stroked-button color="primary" (click)="moveStatus(emp, 'IN_PROGRESS')">
                ← Back to In Progress
              </button>
            </div>
          </div>
        </div>
        <div *ngIf="finishedEmployees.length === 0" style="text-align: center; color: #999; padding: 40px 0;">
          No finished employees
        </div>
      </div>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit, OnDestroy {
  pendingEmployees: Employee[] = [];
  inProgressEmployees: Employee[] = [];
  finishedEmployees: Employee[] = [];
  private refreshInterval: any;

  constructor(
    private employeeService: EmployeeService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.loadDashboard();
    this.refreshInterval = setInterval(() => this.loadDashboard(), 5000);
  }

  ngOnDestroy(): void {
    if (this.refreshInterval) {
      clearInterval(this.refreshInterval);
    }
  }

  loadDashboard(): void {
    this.employeeService.getAllEmployees().subscribe({
      next: (employees) => {
        this.pendingEmployees = employees.filter(e => e.status === 'PENDING');
        this.inProgressEmployees = employees.filter(e => e.status === 'IN_PROGRESS');
        this.finishedEmployees = employees.filter(e => e.status === 'FINISHED');
      },
      error: (err) => {
        this.snackBar.open('Failed to load employees', 'Close', { duration: 3000 });
      }
    });
  }

  moveStatus(employee: Employee, newStatus: 'PENDING' | 'IN_PROGRESS' | 'FINISHED'): void {
    this.employeeService.updateStatus(employee.id, { status: newStatus }).subscribe({
      next: () => {
        this.snackBar.open(`${employee.fullName} moved to ${newStatus}`, 'Close', { duration: 2000 });
        this.loadDashboard();
      },
      error: () => {
        this.snackBar.open('Failed to update status', 'Close', { duration: 3000 });
      }
    });
  }

  deleteEmployee(employee: Employee): void {
    if (!confirm(`Are you sure you want to delete "${employee.fullName}"?`)) return;

    this.employeeService.deleteEmployee(employee.id).subscribe({
      next: () => {
        this.snackBar.open(`${employee.fullName} deleted`, 'Close', { duration: 2000 });
        this.loadDashboard();
      },
      error: (err) => {
        const msg = err.error?.message || 'Failed to delete employee';
        this.snackBar.open(msg, 'Close', { duration: 3000 });
      }
    });
  }

  exportToExcel(): void {
    const data = this.finishedEmployees.map(emp => ({
      'Full Name': emp.fullName,
      'Email': emp.email,
      'Mobile': emp.mobile || '',
      'Address': emp.address || '',
      'Experience (Years)': emp.experienceYears || '',
      'Added By': emp.createdBy,
      'Skills': (emp.skillExperiences || []).map(s => `${s.skillName} (${s.years}y ${s.months}m)`).join(', '),
      'Certifications': (emp.certifications || []).map(c => c.name).join(', '),
      'Previous Experience': (emp.previousExperience || []).map(p => `${p.companyName} - ${p.projectName} (${p.fromDate} to ${p.toDate})`).join('; '),
      'Current Project': emp.currentProjectName || '',
      'Billing Start': emp.projectHistory?.[0]?.startDate || '',
      'Billing End': emp.projectHistory?.[0]?.endDate || '',
      'Profile Completed': emp.profileCompleted ? 'Yes' : 'No'
    }));

    const ws = XLSX.utils.json_to_sheet(data);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Finished Employees');

    // Auto-size columns
    const colWidths = Object.keys(data[0] || {}).map(key => ({
      wch: Math.max(key.length, ...data.map(row => String((row as any)[key] || '').length))
    }));
    ws['!cols'] = colWidths;

    XLSX.writeFile(wb, `finished-employees-${new Date().toISOString().slice(0, 10)}.xlsx`);
    this.snackBar.open('Excel downloaded!', 'Close', { duration: 2000 });
  }
}
