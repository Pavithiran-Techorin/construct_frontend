'use client';
import { useState, ChangeEvent } from 'react';
import toast from 'react-hot-toast';
import { getMonthlySummary, downloadReport } from '@/lib/api';
import { fmtLKR, extractError } from '@/lib/utils';
import type { MonthlyReportData } from '@/types';

export default function MonthlyReportPage() {
  const now = new Date();
  const [month, setMonth] = useState(
    `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
  );
  const [data, setData] = useState<MonthlyReportData | null>(null);
  const [loading, setLoading] = useState(false);

  const run = async () => {
    setLoading(true);
    setData(null);
    try {
      const res = await getMonthlySummary({ month });
      setData(res.data);
    } catch (e) {
      toast.error(extractError(e));
    } finally {
      setLoading(false);
    }
  };

  const download = async (fmt: string) => {
    try {
      await downloadReport('/api/reports/monthly', { month, format: fmt });
    } catch (e) {
      toast.error('Failed to download report.');
    }
  };

  return (
    <>
      <div className="px-8 pt-7">
        <h1 className="font-display text-4xl font-black text-slate-100">
          Monthly Summary
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          All employees — monthly attendance and payment summary
        </p>
      </div>

      <div className="px-8 py-6 space-y-5">
        <div className="card">
          <div className="card-body">
            <div className="flex gap-4 items-end">
              <div>
                <label className="form-label">Select Month</label>
                <input
                  className="form-input w-44"
                  type="month"
                  value={month}
                  onChange={(e: ChangeEvent<HTMLInputElement>) =>
                    setMonth(e.target.value)
                  }
                />
              </div>
              <button
                className="btn btn-primary"
                onClick={run}
                disabled={loading}
              >
                {loading ? 'Generating…' : 'Generate Report →'}
              </button>
            </div>
          </div>
        </div>

        {data && (
          <div className="card">
            <div className="card-header">
              <span className="card-title">Monthly Report — {month}</span>
              <div className="flex gap-2">
                <span className="text-sm text-slate-500">
                  {data.records.length} employees
                </span>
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
                    <th>Emp ID</th>
                    <th>Employee</th>
                    <th className="text-right">Full Days</th>
                    <th className="text-right">Half Days</th>
                    <th className="text-right">Total Days</th>
                    <th className="text-right">OT Hrs</th>
                    <th className="text-right">Total Payable</th>
                    <th className="text-right">Total Paid</th>
                    <th className="text-right">Balance</th>
                  </tr>
                </thead>
                <tbody>
                  {data.records.map((r) => (
                    <tr key={r.id}>
                      <td>
                        <span className="badge badge-id">#{r.emp_id}</span>
                      </td>
                      <td className="font-semibold">{r.full_name}</td>
                      <td className="text-right text-green-400">{r.full_days}</td>
                      <td className="text-right text-amber-400">{r.half_days}</td>
                      <td className="text-right font-semibold">{r.work_days}</td>
                      <td className="text-right">{r.total_ot}h</td>
                      <td className="text-right font-semibold">
                        {fmtLKR(r.total_payable)}
                      </td>
                      <td className="text-right text-green-400">{fmtLKR(r.total_paid)}</td>
                      <td
                        className={`text-right ${
                          r.balance > 0
                            ? 'balance-owed'
                            : r.balance < 0
                            ? 'balance-excess'
                            : 'text-slate-600'
                        }`}
                      >
                        {r.balance > 0
                          ? fmtLKR(r.balance)
                          : r.balance < 0
                          ? `(${fmtLKR(Math.abs(r.balance))})`
                          : '—'}
                      </td>
                    </tr>
                  ))}
                  {data.records.length > 0 && (
                    <tr className="tbl-totals">
                      <td colSpan={2}>TOTALS</td>
                      <td className="text-right">{data.totals.full_days}</td>
                      <td className="text-right">{data.totals.half_days}</td>
                      <td className="text-right">{data.totals.work_days}</td>
                      <td className="text-right">{data.totals.total_ot}h</td>
                      <td className="text-right">{fmtLKR(data.totals.total_payable)}</td>
                      <td className="text-right">{fmtLKR(data.totals.total_paid)}</td>
                      <td className="text-right">{fmtLKR(data.totals.balance)}</td>
                    </tr>
                  )}
                  {!data.records.length && (
                    <tr>
                      <td
                        colSpan={9}
                        className="text-center py-12 text-slate-700"
                      >
                        No attendance records for this month.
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
