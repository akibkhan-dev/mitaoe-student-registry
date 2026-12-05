export interface Student {
  _id: string;
  name: string;
  rollNumber: number;
  email: string;
  department: string;
  year: string;
  division: string;
  phone: string;
  createdAt: string;
  updatedAt: string;
}

export interface StudentPayload {
  name: string;
  rollNumber: number;
  email: string;
  department: string;
  year: string;
  division: string;
  phone: string;
}

export interface PaginationMeta {
  totalRecords: number;
  currentPage: number;
  totalPages: number;
  limit: number;
}

export interface StudentsListResponse {
  success: boolean;
  message: string;
  count: number;
  pagination: PaginationMeta;
  data: Student[];
}

export interface SingleStudentResponse {
  success: boolean;
  message: string;
  data: Student;
}

export interface DepartmentStat {
  department: string;
  count: number;
}

export interface YearStat {
  year: string;
  count: number;
}

export interface ActivityItem {
  studentId: string;
  name: string;
  rollNumber: number;
  department: string;
  action: 'created' | 'updated' | 'deleted';
  timestamp: string;
}

export interface StudentStatsData {
  totalStudents: number;
  departmentCount: number;
  yearCount: number;
  departmentStats: DepartmentStat[];
  yearStats: YearStat[];
  recentStudents: Student[];
  recentActivity: ActivityItem[];
}

export interface StudentStatsResponse {
  success: boolean;
  message: string;
  data: StudentStatsData;
}

export interface HealthResponse {
  success: boolean;
  status: string;
  message: string;
  database: 'connected' | 'connecting' | 'disconnecting' | 'disconnected' | string;
  timestamp: string;
  version: string;
}

export interface ApiFieldError {
  field: string;
  message: string;
}

export interface StudentQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  department?: string;
  year?: string;
  sortBy?: string;
  order?: 'asc' | 'desc';
}

export type ViewSection =
  | 'dashboard'
  | 'students'
  | 'add-student'
  | 'edit-student'
  | 'student-details'
  | 'api-docs'
  | 'settings';

export interface ToastNotification {
  id: number;
  type: 'success' | 'error' | 'info';
  message: string;
}

export const ACADEMIC_YEARS = [
  'First Year',
  'Second Year',
  'Third Year',
  'Fourth Year',
  'FE',
  'SE',
  'TE',
  'BE',
] as const;

export const COMMON_DEPARTMENTS = [
  'Computer Engineering',
  'Computer Science',
  'Information Technology',
  'Electronics and Telecommunication',
  'Mechanical Engineering',
  'Civil Engineering',
  'Chemical Engineering',
  'Artificial Intelligence & Data Science',
] as const;
