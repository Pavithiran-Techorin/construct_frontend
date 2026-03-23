import axios, { AxiosResponse } from 'axios';
import type {
  User,
  Site,
  SiteFormData,
  Employee,
  EmployeePayload,
  AttendanceRecord,
  AttendanceSubmitPayload,
  EmployeeReportData,
  MonthlyReportData,
  LoginResponse,
  UserFormData,
} from '@/types';

const api = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000',
  withCredentials: true, // send session cookie
  headers: { 'Content-Type': 'application/json' },
});

// ── Intercept 401 → redirect to login ────────────────────────────────────────
api.interceptors.response.use(
  (res) => res,
  (err) => {
    if (err.response?.status === 401 && typeof window !== 'undefined') {
      if (window.location.pathname !== '/') {
        window.location.href = '/';
      }
    }
    return Promise.reject(err);
  }
);

export default api;

// ── Auth ──────────────────────────────────────────────────────────────────────
export const login = (
  email: string,
  password: string
): Promise<AxiosResponse<LoginResponse>> =>
  api.post('/api/auth/login', { email, password });

export const logout = (): Promise<AxiosResponse<void>> =>
  api.post('/api/auth/logout');

export const getMe = (): Promise<AxiosResponse<{ user: User }>> =>
  api.get('/api/auth/me');

// ── Sites ─────────────────────────────────────────────────────────────────────
export const getSites = (): Promise<AxiosResponse<Site[]>> =>
  api.get('/api/sites');

export const createSite = (data: SiteFormData): Promise<AxiosResponse<Site>> =>
  api.post('/api/sites', data);

export const updateSite = (
  id: number,
  data: SiteFormData
): Promise<AxiosResponse<Site>> => api.put(`/api/sites/${id}`, data);

export const deleteSite = (id: number): Promise<AxiosResponse<void>> =>
  api.delete(`/api/sites/${id}`);

// ── Employees ─────────────────────────────────────────────────────────────────
export const getEmployees = (
  params?: Record<string, string | number>
): Promise<AxiosResponse<Employee[]>> => api.get('/api/employees', { params });

export const createEmployee = (
  data: EmployeePayload
): Promise<AxiosResponse<Employee>> => api.post('/api/employees', data);

export const updateEmployee = (
  id: number,
  data: EmployeePayload
): Promise<AxiosResponse<Employee>> => api.put(`/api/employees/${id}`, data);

export const deleteEmployee = (id: number): Promise<AxiosResponse<void>> =>
  api.delete(`/api/employees/${id}`);

// ── Attendance ────────────────────────────────────────────────────────────────
export const getAttendance = (
  site_id: number | string,
  date: string
): Promise<AxiosResponse<AttendanceRecord[]>> =>
  api.get('/api/attendance', { params: { site_id, date } });

export const submitAttendance = (
  data: AttendanceSubmitPayload
): Promise<AxiosResponse<void>> => api.post('/api/attendance', data);

// ── Reports ───────────────────────────────────────────────────────────────────
export const getEmployeeReport = (params: {
  employee_id: string | number;
  from: string;
  to: string;
}): Promise<AxiosResponse<EmployeeReportData>> =>
  api.get('/api/reports/employee', { params });

export const getMonthlySummary = (params: {
  month: string;
}): Promise<AxiosResponse<MonthlyReportData>> =>
  api.get('/api/reports/monthly', { params });

/** Download a report file (pdf or excel) using axios to ensure cookies are sent */
export const downloadReport = async (
  endpoint: string,
  params: Record<string, string | number>
): Promise<void> => {
  try {
    const res = await api.get(endpoint, {
      params,
      responseType: 'blob',
    });

    const url = window.URL.createObjectURL(new Blob([res.data]));
    const link = document.createElement('a');
    link.href = url;

    // Extract filename from content-disposition if available
    const disposition = res.headers['content-disposition'];
    let filename = 'report';
    if (disposition && disposition.includes('filename=')) {
      filename = disposition.split('filename=')[1].replace(/["']/g, '');
    } else {
      filename += params.format === 'excel' ? '.xlsx' : '.pdf';
    }

    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    // Defer revocation to ensure the browser has time to start the download
    setTimeout(() => window.URL.revokeObjectURL(url), 100);
  } catch (e) {
    console.error('Download failed', e);
    throw e;
  }
};

// ── Users ─────────────────────────────────────────────────────────────────────
export const getUsers = (): Promise<AxiosResponse<User[]>> =>
  api.get('/api/users');

export const createUser = (
  data: UserFormData
): Promise<AxiosResponse<User>> => api.post('/api/users', data);

export const updateUser = (
  id: number,
  data: Partial<UserFormData>
): Promise<AxiosResponse<User>> => api.put(`/api/users/${id}`, data);

export const deleteUser = (id: number): Promise<AxiosResponse<void>> =>
  api.delete(`/api/users/${id}`);
