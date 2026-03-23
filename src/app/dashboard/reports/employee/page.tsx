'use client';
import { useEffect, useState, ChangeEvent } from 'react';
import toast from 'react-hot-toast';
import { getEmployees, getEmployeeReport, downloadReport } from '@/lib/api';
import { fmtLKR, extractError, firstDayOfMonth, lastDayOfMonth } from '@/lib/utils';
import type { Employee, EmployeeReportData } from '@/types';

export default function EmployeeReportPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [empId, setEmpId] = useState('');
  const [from, setFrom] = useState(firstDayOfMonth());
  const [to, setTo] = useState(lastDayOfMonth());
  const [data, setData] = useState<EmployeeReportData | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getEmployees()
      .then((r) => setEmployees(r.data))
      .catch(() => {});
  }, []);

  const run = async () => {
    if (!empId || !from || !to)
      return toast.error('Select employee and date range.');
    setLoading(true);
    setData(null);
    try {
      const res = await getEmployeeReport({ employee_id: empId, from, to });
      setData(res.data);
    } catch (e) {
      toast.error(extractError(e));
    } finally {
      setLoading(false);
    }
  };

  const download = async (fmt: string) => {
    if (!empId || !from || !to)
      return toast.error('Generate the report first.');
    try {
      await downloadReport('/api/reports/employee', {
        employee_id: empId,
        from,
        to,
        format: fmt,
      });
    } catch (e) {
      toast.error('Failed to download report.');
    }
  };

  return (
    <>
      <div className="px-8 pt-7">
        <h1 className="font-display text-4xl font-black text-slate-100">
          Employee Report
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Attendance and payment history by employee and date range
        </p>
      </div>

      <div className="px-8 py-6 space-y-5">
        {/* Filters */}
        <div className="card">
          <div className="card-body">
            <div className="flex gap-4 items-end flex-wrap">
              <div className="flex-1 min-w-[220px]">
                <label className="form-label">Employee</label>
                <select
                  className="form-input"
                  value={empId}
                  onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                    setEmpId(e.target.value)
                  }
                >
                  <option value="">— Select Employee —</option>
                  {employees.map((e) => (
                    <option key={e.id} value={e.id}>
                      #{e.emp_id} {e.full_name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="form-label">From Date</label>
                <input
                  className="form-input w-44"
                  type="date"
                  value={from}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setFrom(e.target.value)
                  }
                />
              </div>
              <div>
                <label className="form-label">To Date</label>
                <input
                  className="form-input w-44"
                  type="date"
                  value={to}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setTo(e.target.value)
                  }
                />
              </div>
              <button
                className="btn btn-primary"
                onClick={run}
                disabled={loading || !empId || !from || !to}
              >
                {loading ? 'Generating…' : 'Generate →'}
              </button>
            </div>
          </div>
        </div>

        {data && (
          <div className="card">
            <div className="card-header">
              <span className="card-title">
                {data.employee.full_name} · #{data.employee.emp_id} · {from} →{' '}
                {to}
              </span>
              <div className="flex gap-2">
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => download('excel')}
                >
                  📥 Excel
                </button>
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => download('pdf')}
                >
                  📄 PDF
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Site</th>
                    <th>Attendance</th>
                    <th className="text-right">OT Hrs</th>
                    <th className="text-right">Total Payable</th>
                    <th className="text-right">Paid</th>
                  </tr>
                </thead>
                <tbody>
                  {data.records.map((r) => {
                    const bal = r.payable - r.paid_amount;
                    return (
                      <tr key={r.id}>
                        <td className="font-mono text-xs">{r.date}</td>
                        <td className="text-xs text-slate-500">{r.site_name}</td>
                        <td>
                          <span className={`badge badge-${r.type}`}>
                            {r.type}
                          </span>
                        </td>
                        <td className="text-right">{r.ot_hours}h</td>
                        <td className="text-right font-semibold">{fmtLKR(r.payable)}</td>
                        <td className="text-right text-green-400">
                          {fmtLKR(r.paid_amount)}
                        </td>
                      </tr>
                    );
                  })}
                  {data.records.length > 0 && (
                    <tr className="tbl-totals">
                      <td colSpan={3}>TOTAL ({data.totals.days} days)</td>
                      <td className="text-right">{data.totals.total_ot}h</td>
                      <td className="text-right">{fmtLKR(data.totals.payable)}</td>
                      <td className="text-right">{fmtLKR(data.totals.paid)}</td>
                    </tr>
                  )}
                  {!data.records.length && (
                    <tr>
                      <td
                        colSpan={6}
                        className="text-center py-12 text-slate-700"
                      >
                        No records for this date range.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </>
  );
}
