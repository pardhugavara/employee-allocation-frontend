export interface Employee {
  id: number;
  fullName: string;
  email: string;
  mobile: string;
  address: string;
  experienceYears: number;
  profileCompleted: boolean;
  status: 'PENDING' | 'IN_PROGRESS' | 'FINISHED';
  createdBy: string;
  createdAt: string;
  profileNotes: string;
  previousExperience: PreviousExperience[];
  skillExperiences: SkillExperience[];
  certifications: Certification[];
  projectName: string;
  currentProjectName: string;
  projectHistory: ProjectExperience[];
}

export interface SkillExperience {
  skillName: string;
  years: number;
  months: number;
}

export interface Certification {
  name: string;
  url: string;
}

export interface PreviousExperience {
  companyName: string;
  projectName: string;
  fromDate: string;
  toDate: string;
  description: string;
}

export interface ProjectExperience {
  projectId: number;
  projectName: string;
  clientName: string;
  startDate: string;
  endDate: string;
  allocationPercentage: number;
  active: boolean;
}

export interface Project {
  id: number;
  name: string;
  description: string;
  clientName: string;
  startDate: string;
  endDate: string;
  active: boolean;
  createdAt: string;
}

export interface Allocation {
  id: number;
  employeeId: number;
  employeeName: string;
  projectId: number;
  projectName: string;
  startDate: string;
  endDate: string;
  active: boolean;
  allocationPercentage: number;
}

export interface CreateEmployeeRequest {
  fullName: string;
  email: string;
  createdBy: string;
}

export interface CreateProjectRequest {
  name: string;
  description: string;
  clientName: string;
  startDate: string;
  endDate: string;
}

export interface CreateAllocationRequest {
  employeeId: number;
  projectId: number;
  startDate: string;
  endDate: string;
  allocationPercentage: number;
}

export interface UpdateProfileRequest {
  token: string;
  mobile: string;
  address: string;
  experienceYears: number;
  skillExperiences: SkillExperience[];
  certifications: Certification[];
  previousExperience: PreviousExperience[];
}

export interface UpdateStatusRequest {
  status: 'PENDING' | 'IN_PROGRESS' | 'FINISHED';
}
