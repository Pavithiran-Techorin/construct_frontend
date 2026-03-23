'use client';
import { useEffect, useState, ChangeEvent } from 'react';
import toast from 'react-hot-toast';
import { getSites, getAttendance, submitAttendance } from '@/lib/api';
import {
  fmtLKR,
  todayISO,
  calcPayable,
  getInitials,
  extractError,
} from '@/lib/utils';
import type { Site, AttendanceRow, AttendanceType } from '@/types';

export default function AttendancePage() {
  const [sites, setSites] = useState<Site[]>([]);
  const [selSite, setSelSite] = useState('');
  const [selDate, setSelDate] = useState(todayISO());
  const [rows, setRows] = useState<AttendanceRow[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [hasLoaded, setHasLoaded] = useState(false);

  useEffect(() => {
    getSites()
      .then((r) => setSites(r.data))
      .catch(() => {});
  }, []);

  const loadEmployees = async () => {
    if (!selSite) return;
    setLoading(true);
    setSubmitted(false);
    setHasLoaded(false);
    try {
      const res = await getAttendance(selSite, selDate);
      setRows(
        res.data.map((e) => ({
          employee_id: e.id,
          emp_id: e.emp_id,
          full_name: e.full_name,
          per_day_salary: e.per_day_salary,
          photo: e.photo,
          type: e.type || 'full',
          ot_hours: e.ot_hours ?? 0,
          paid_amount: e.paid_amount ?? 0,
          previous_balance_amount: e.previous_balance_amount ?? 0,
        }))
      );
      setHasLoaded(true);
    } catch (e) {
      toast.error(extractError(e));
    } finally {
      setLoading(false);
    }
  };

  const setRow = (
    empId: number,
    key: keyof AttendanceRow,
    val: string | number
  ) =>
    setRows((r) =>
      r.map((row) =>
        row.employee_id === empId ? { ...row, [key]: val } : row
      )
    );

  const handleSubmit = async () => {
    setSaving(true);
    try {
      await submitAttendance({
        site_id: parseInt(selSite),
        date: selDate,
        records: rows.map((r) => ({
          employee_id: r.employee_id,
          type: r.type,
          ot_hours: parseFloat(String(r.ot_hours)) || 0,
          paid_amount: parseFloat(String(r.paid_amount)) || 0,
        })),
      });
      toast.success('Attendance saved!');
      setSubmitted(true);
    } catch (e) {
      toast.error(extractError(e));
    } finally {
      setSaving(false);
    }
  };

  const siteName = sites.find((s) => s.id === parseInt(selSite))?.name;

  return (
    <>
      <div className="px-8 pt-7">
        <h1 className="font-display text-4xl font-black text-slate-100">
          Attendance Entry
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Mark daily attendance and payments
        </p>
      </div>

      <div className="px-8 py-6 space-y-5">
        {/* Filters */}
        <div className="card">
          <div className="card-body">
            <div className="flex gap-4 items-end flex-wrap">
              <div className="flex-1 min-w-[200px]">
                <label className="form-label">Select Site</label>
                <select
                  className="form-input"
                  value={selSite}
                  onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                    setSelSite(e.target.value)
                  }
                >
                  <option value="">— Select Site —</option>
                  {sites.map((s) => (
                    <option key={s.id} value={s.id}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">Date</label>
                <input
                  className="form-input w-44"
                  type="date"
                  value={selDate}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setSelDate(e.target.value)
                  }
                />
              </div>
              <button
                className="btn btn-primary"
                onClick={loadEmployees}
                disabled={!selSite || loading}
              >
                {loading ? 'Loading…' : 'Load Employees →'}
              </button>
            </div>
          </div>
        </div>

        {/* Attendance table */}
        {rows.length > 0 && (
          <div className="card">
            <div className="card-header">
              <span className="card-title">
                {siteName} — {selDate}
              </span>
              {submitted && <span className="badge badge-full">✓ Saved</span>}
            </div>
            <div className="overflow-x-auto">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th className="text-right">Per Day (LKR)</th>
                    <th>Attendance</th>
                    <th className="text-right">OT Hours</th>
                    <th className="text-right">Prev Bal (LKR)</th>
                    <th className="text-right">Paid Amount (LKR)</th>
                    <th className="text-right">Total Payable (LKR)</th>
                    <th className="text-right">Balance (LKR)</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => {
                    const dayPayable = calcPayable(
                      row.per_day_salary,
                      row.type,
                      row.ot_hours
                    );
                    const totalPayable =
                      dayPayable + (row.previous_balance_amount || 0);
                    const paid = parseFloat(String(row.paid_amount)) || 0;
                    const balance = totalPayable - paid;
                    return (
                      <tr key={row.employee_id}>
                        <td>
                          <div className="flex items-center gap-2">
                            {row.photo ? (
                              <img
                                src={row.photo}
                                alt=""
                                className="w-8 h-8 rounded-full object-cover shrink-0"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-[#1e2130] border border-border-strong flex items-center justify-center text-xs font-bold text-slate-500 shrink-0">
                                {getInitials(row.full_name)}
                              </div>
                            )}
                            <span className="font-semibold">
                              {row.full_name}
                            </span>
                          </div>
                        </td>
                        <td className="text-right text-amber-400 font-semibold">
                          {fmtLKR(row.per_day_salary)}
                        </td>
                        <td>
                          <select
                            className="att-input w-28"
                            value={row.type}
                            onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                              setRow(
                                row.employee_id,
                                'type',
                                e.target.value as AttendanceType
                              )
                            }
                          >
                            <option value="full">Full Day</option>
                            <option value="half">Half Day</option>
                            <option value="absent">Absent</option>
                          </select>
                        </td>
                        <td className="text-right">
                          <input
                            className="att-input w-20 text-right"
                            type="number"
                            min="0"
                            step="0.5"
                            value={row.ot_hours}
                            disabled={row.type === 'absent'}
                            onChange={(e: ChangeEvent<HTMLInputElement>) =>
                              setRow(row.employee_id, 'ot_hours', e.target.value)
                            }
                          />
                        </td>
                        <td className="text-right">
                          <span className="text-xs text-slate-500 font-mono">
                            {fmtLKR(row.previous_balance_amount)}
                          </span>
                        </td>
                        <td className="text-right">
                          <input
                            className="att-input w-28 text-right"
                            type="number"
                            min="0"
                            step="0.01"
                            value={row.paid_amount}
                            disabled={row.type === 'absent'}
                            onChange={(e: ChangeEvent<HTMLInputElement>) =>
                              setRow(
                                row.employee_id,
                                'paid_amount',
                                e.target.value
                              )
                            }
                          />
                        </td>
                        <td className="text-right font-semibold text-slate-200">
                          {fmtLKR(totalPayable)}
                        </td>
                        <td className="text-right">
                          <span
                            className={
                              balance > 0
                                ? 'balance-owed'
                                : balance < 0
                                ? 'balance-excess'
                                : 'text-slate-500'
                            }
                          >
                            {balance > 0
                              ? `${fmtLKR(balance)} owed`
                              : balance < 0
                              ? `${fmtLKR(Math.abs(balance))} excess`
                              : '—'}
                          </span>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <div className="px-5 py-4 border-t border-border flex justify-end">
              <button
                className="btn btn-success"
                onClick={handleSubmit}
                disabled={saving}
              >
                {saving ? 'Saving…' : '✓ Submit'}
              </button>
            </div>
          </div>
        )}

        {selSite && !loading && hasLoaded && rows.length === 0 && (
          <div className="card">
            <div className="text-center py-12 text-slate-700">
              <div className="text-4xl mb-3">👷</div>
              <div>No employees assigned to this site.</div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
