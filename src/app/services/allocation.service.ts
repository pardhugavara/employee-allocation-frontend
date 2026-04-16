import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Allocation, CreateAllocationRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AllocationService {
  private apiUrl = 'http://localhost:8080/api/allocations';

  constructor(private http: HttpClient) {}

  createAllocation(request: CreateAllocationRequest): Observable<Allocation> {
    return this.http.post<Allocation>(this.apiUrl, request);
  }

  getAllAllocations(): Observable<Allocation[]> {
    return this.http.get<Allocation[]>(this.apiUrl);
  }
}
