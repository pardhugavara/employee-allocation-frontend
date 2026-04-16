import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Skill, CreateSkillRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class SkillService {
  private apiUrl = 'http://localhost:8080/api/skills';

  constructor(private http: HttpClient) {}

  createSkill(request: CreateSkillRequest): Observable<Skill> {
    return this.http.post<Skill>(this.apiUrl, request);
  }

  getAllSkills(): Observable<Skill[]> {
    return this.http.get<Skill[]>(this.apiUrl);
  }
}
