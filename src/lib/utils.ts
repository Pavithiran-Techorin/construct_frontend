import type { AttendanceType, ApiError } from '@/types';

export const fmtLKR = (n: number): string =>
  new Intl.NumberFormat('en-LK', { minimumFractionDigits: 2 }).format(n || 0);

export const todayISO = (): string => new Date().toISOString().split('T')[0];

export const calcPayable = (
  perDaySalary: number,
  type: AttendanceType,
  otHours: number | string
): number => {
  if (type === 'absent') return 0;
  const base = type === 'full' ? perDaySalary : perDaySalary * 0.5;
  const ot = (parseFloat(String(otHours)) || 0) * (perDaySalary / 8);
  return base + ot;
};

export const getInitials = (name: string = ''): string =>
  name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

export const extractError = (err: ApiError | unknown): string =>
  (err as ApiError)?.response?.data?.errors?.[0]?.msg ||
  (err as ApiError)?.response?.data?.message ||
  'Something went wrong.';

export const firstDayOfMonth = (): string => {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}-01`;
};

export const lastDayOfMonth = (): string => {
  const d = new Date();
  const last = new Date(d.getFullYear(), d.getMonth() + 1, 0);
  const y = last.getFullYear();
  const m = String(last.getMonth() + 1).padStart(2, '0');
  const day = String(last.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};
