// ═══════════════════════════════════════════════════════════════════════════
// Type Definitions for Construction Management System
// ═══════════════════════════════════════════════════════════════════════════

// ── User & Auth ────────────────────────────────────────────────────────────
export interface User {
  id: number;
  first_name: string;
  last_name: string;
  email: string;
  role: 'admin' | 'user';
  created_at: string;
}

export interface AuthContextValue {
  user: User | null;
  setUser: (user: User | null) => void;
  loading: boolean;
  logout: () => Promise<void>;
}

export interface LoginResponse {
  user: User;
}

// ── Site ───────────────────────────────────────────────────────────────────
export interface Site {
  id: number;
  name: string;
  address: string;
  employee_count?: number;
}

export interface SiteFormData {
  name: string;
  address: string;
}

// ── Employee ───────────────────────────────────────────────────────────────
export interface Employee {
  id: number;
  emp_id: number;
  full_name: string;
  nic: string;
  telephone: string;
  per_day_salary: number;
  photo: string | null;
  site_ids: number[];
}

export interface EmployeeFormData {
  photo: string | null;
  full_name: string;
  nic: string;
  telephone: string;
  per_day_salary: string;
  site_ids: number[];
}

export interface EmployeePayload {
  photo: string | null;
  full_name: string;
  nic: string;
  telephone: string;
  per_day_salary: number;
  site_ids: number[];
}

// ── Attendance ─────────────────────────────────────────────────────────────
export type AttendanceType = 'full' | 'half' | 'absent';

export interface AttendanceRecord {
  id: number;
  employee_id: number;
  emp_id: number;
  full_name: string;
  per_day_salary: number;
  photo: string | null;
  type: AttendanceType;
  ot_hours: number;
  paid_amount: number;
  att_id?: number;
  previous_balance_amount: number;
  site_name?: string;
}

export interface AttendanceRow {
  employee_id: number;
  emp_id: number;
  full_name: string;
  per_day_salary: number;
  photo: string | null;
  type: AttendanceType;
  ot_hours: number | string;
  paid_amount: number | string;
  previous_balance_amount: number;
}

export interface AttendanceSubmitRecord {
  employee_id: number;
  type: AttendanceType;
  ot_hours: number;
  paid_amount: number;
}

export interface AttendanceSubmitPayload {
  site_id: number;
  date: string;
  records: AttendanceSubmitRecord[];
}

// ── User Form ──────────────────────────────────────────────────────────────
export interface UserFormData {
  first_name: string;
  last_name: string;
  email: string;
  password: string;
  role: 'admin' | 'user';
}

// ── Reports ────────────────────────────────────────────────────────────────
export interface EmployeeReportRecord {
  id: number;
  date: string;
  site_name: string;
  type: AttendanceType;
  ot_hours: number;
  payable: number;
  paid_amount: number;
}

export interface EmployeeReportTotals {
  days: number;
  total_ot: number;
  payable: number;
  paid: number;
  balance: number;
}

export interface EmployeeReportData {
  employee: Employee;
  records: EmployeeReportRecord[];
  totals: EmployeeReportTotals;
}

export interface MonthlyReportRecord {
  id: number;
  emp_id: number;
  full_name: string;
  full_days: number;
  half_days: number;
  work_days: number;
  total_ot: number;
  total_payable: number;
  total_paid: number;
  balance: number;
}

export interface MonthlyReportTotals {
  full_days: number;
  half_days: number;
  work_days: number;
  total_ot: number;
  total_payable: number;
  total_paid: number;
  balance: number;
}

export interface MonthlyReportData {
  records: MonthlyReportRecord[];
  totals: MonthlyReportTotals;
}

// ── API Error ──────────────────────────────────────────────────────────────
export interface ApiError {
  response?: {
    data?: {
      errors?: Array<{ msg: string }>;
      message?: string;
    };
    status?: number;
  };
}

// ── Component Props ────────────────────────────────────────────────────────
export interface ModalProps {
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  footer?: React.ReactNode;
}

export interface StatCardProps {
  label: string;
  value: string | number;
  icon: string;
  accent: string;
}

// ── Navigation ─────────────────────────────────────────────────────────────
export interface NavItem {
  href: string;
  label: string;
  icon: string;
  section: string | null;
  adminOnly?: boolean;
}
