import type {
  ApiFieldError,
  HealthResponse,
  SingleStudentResponse,
  StudentPayload,
  StudentQueryParams,
  StudentStatsResponse,
  StudentsListResponse,
} from '../types/student';

const STORAGE_KEY = 'mitaoe_student_api_base_url';

export class ApiError extends Error {
  status: number;
  errors?: ApiFieldError[];

  constructor(message: string, status: number, errors?: ApiFieldError[]) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.errors = errors;
  }
}

export function getDefaultApiBaseUrl(): string {
  const envUrl = import.meta.env.VITE_API_URL;
  if (typeof envUrl === 'string' && envUrl.trim()) {
    return envUrl.trim().replace(/\/$/, '');
  }
  return '';
}

export function getApiBaseUrl(): string {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved !== null) {
      return saved.trim().replace(/\/$/, '');
    }
  } catch {
    // Ignore storage access errors in restricted iframe contexts
  }
  return getDefaultApiBaseUrl();
}

export function setApiBaseUrl(url: string): string {
  const normalized = url.trim().replace(/\/$/, '');
  try {
    if (normalized) {
      window.localStorage.setItem(STORAGE_KEY, normalized);
    } else {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Ignore storage access errors
  }
  return normalized;
}

export function resetApiBaseUrl(): string {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors
  }
  return getDefaultApiBaseUrl();
}

async function request<T>(
  path: string,
  options: RequestInit = {},
  overrideBaseUrl?: string
): Promise<T> {
  const base =
    overrideBaseUrl !== undefined
      ? overrideBaseUrl.trim().replace(/\/$/, '')
      : getApiBaseUrl();
  const url = `${base}${path}`;

  let response: Response;
  try {
    response = await fetch(url, {
      ...options,
      headers: {
        Accept: 'application/json',
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...(options.headers || {}),
      },
    });
  } catch {
    throw new ApiError(
      'Unable to reach the backend API server. Verify the server is running and check the API Base URL in Settings.',
      0
    );
  }

  let data: unknown = null;
  try {
    data = await response.json();
  } catch {
    if (!response.ok) {
      throw new ApiError(`Request failed with HTTP status ${response.status}`, response.status);
    }
  }

  if (!response.ok) {
    const errPayload = data as { message?: string; errors?: ApiFieldError[] } | null;
    throw new ApiError(
      errPayload?.message || `Request failed with HTTP status ${response.status}`,
      response.status,
      errPayload?.errors
    );
  }

  return data as T;
}

export const studentApi = {
  getHealth(overrideBaseUrl?: string): Promise<HealthResponse> {
    return request<HealthResponse>('/api/health', { method: 'GET' }, overrideBaseUrl);
  },

  getStats(): Promise<StudentStatsResponse> {
    return request<StudentStatsResponse>('/api/students/stats', { method: 'GET' });
  },

  getStudents(params: StudentQueryParams = {}): Promise<StudentsListResponse> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.limit) query.set('limit', String(params.limit));
    if (params.search && params.search.trim()) query.set('search', params.search.trim());
    if (params.department && params.department.trim()) {
      query.set('department', params.department.trim());
    }
    if (params.year && params.year.trim()) query.set('year', params.year.trim());
    if (params.sortBy) query.set('sortBy', params.sortBy);
    if (params.order) query.set('order', params.order);

    const qs = query.toString();
    return request<StudentsListResponse>(`/api/students${qs ? `?${qs}` : ''}`, {
      method: 'GET',
    });
  },

  getStudentById(id: string): Promise<SingleStudentResponse> {
    return request<SingleStudentResponse>(`/api/students/${encodeURIComponent(id)}`, {
      method: 'GET',
    });
  },

  createStudent(payload: StudentPayload): Promise<SingleStudentResponse> {
    return request<SingleStudentResponse>('/api/students', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateStudent(
    id: string,
    payload: Partial<StudentPayload>
  ): Promise<SingleStudentResponse> {
    return request<SingleStudentResponse>(`/api/students/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteStudent(id: string): Promise<SingleStudentResponse> {
    return request<SingleStudentResponse>(`/api/students/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
