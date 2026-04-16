import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  Employee, CreateEmployeeRequest, UpdateProfileRequest, UpdateStatusRequest
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class EmployeeService {
  private apiUrl = 'http://localhost:8080/api/employees';

  constructor(private http: HttpClient) {}

  createEmployee(request: CreateEmployeeRequest): Observable<Employee> {
    return this.http.post<Employee>(this.apiUrl, request);
  }

  getAllEmployees(): Observable<Employee[]> {
    return this.http.get<Employee[]>(this.apiUrl);
  }

  getEmployeesByStatus(status: string): Observable<Employee[]> {
    return this.http.get<Employee[]>(`${this.apiUrl}/status/${status}`);
  }

  validateToken(token: string): Observable<Employee> {
    return this.http.post<Employee>(`${this.apiUrl}/profile/validate-token`, { token });
  }

  updateProfile(request: UpdateProfileRequest): Observable<Employee> {
    return this.http.put<Employee>(`${this.apiUrl}/profile/update`, request);
  }

  updateStatus(id: number, request: UpdateStatusRequest): Observable<Employee> {
    return this.http.put<Employee>(`${this.apiUrl}/${id}/status`, request);
  }

  deleteEmployee(id: number): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
