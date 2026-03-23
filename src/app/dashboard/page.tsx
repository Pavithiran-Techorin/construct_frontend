'use client';
import { useEffect, useState, CSSProperties } from 'react';
import { getSites, getEmployees, getAttendance } from '@/lib/api';
import { fmtLKR, todayISO } from '@/lib/utils';
import type { Site, Employee, AttendanceRecord, StatCardProps } from '@/types';

function StatCard({ label, value, icon, accent }: StatCardProps) {
  return (
    <div
      className="stat-card"
      style={{ '--accent': accent } as CSSProperties}
    >
      <div className="absolute right-4 top-4 text-3xl opacity-[0.12]">
        {icon}
      </div>
      <div className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-2">
        {label}
      </div>
      <div className="font-display text-4xl font-black text-slate-100">
        {value}
      </div>
    </div>
  );
}

export default function DashboardPage() {
  const [sites, setSites] = useState<Site[]>([]);
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [todayAtt, setTodayAtt] = useState<AttendanceRecord[]>([]);

  useEffect(() => {
    getSites()
      .then((r) => setSites(r.data))
      .catch(() => { });
    getEmployees()
      .then((r) => setEmployees(r.data))
      .catch(() => { });
  }, []);

  useEffect(() => {
    // Load today's attendance for all sites
    const today = todayISO();
    Promise.all(
      sites.map((s) =>
        getAttendance(s.id, today)
          .then((r) =>
            r.data.map((att: AttendanceRecord) => ({ ...att, site_name: s.name }))
          )
          .catch(() => [])
      )
    ).then((results) => {
      const flat = results.flat().filter((r) => r.att_id); // only saved records
      setTodayAtt(flat);
    });
  }, [sites]);

  const totalPaidToday = todayAtt.reduce((s, a) => s + (a.paid_amount || 0), 0);

  return (
    <>
      <div className="px-8 pt-7">
        <h1 className="font-display text-4xl font-black text-slate-100">
          Dashboard
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Overview of your construction sites
        </p>
      </div>

      <div className="px-8 py-6 space-y-6">
        {/* Stats */}
        <div className="grid grid-cols-4 gap-4">
          <StatCard
            label="Total Sites"
            value={sites.length}
            icon="🏗️"
            accent="#f97316"
          />
          <StatCard
            label="Total Employees"
            value={employees.length}
            icon="👷"
            accent="#fbbf24"
          />
          <StatCard
            label="Attendance Today"
            value={todayAtt.length}
            icon="📋"
            accent="#34d399"
          />
          <StatCard
            label="Paid Today (LKR)"
            value={fmtLKR(totalPaidToday)}
            icon="💰"
            accent="#818cf8"
          />
        </div>

        {/* Tables */}
        <div className="grid grid-cols-2 gap-4">
          {/* Sites */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">Recent Sites</span>
            </div>
            <div className="overflow-x-auto">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Site Name</th>
                    <th>Address</th>
                    <th className="text-right">Employees</th>
                  </tr>
                </thead>
                <tbody>
                  {sites.slice(0, 6).map((s) => (
                    <tr key={s.id}>
                      <td className="font-semibold text-brand">{s.name}</td>
                      <td className="text-xs text-slate-500">{s.address}</td>
                      <td className="text-right">{s.employee_count || 0}</td>
                    </tr>
                  ))}
                  {!sites.length && (
                    <tr>
                      <td
                        colSpan={3}
                        className="text-center py-10 text-slate-700"
                      >
                        No sites yet
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Today's attendance */}
          <div className="card">
            <div className="card-header">
              <span className="card-title">Today&apos;s Attendance</span>
            </div>
            <div className="overflow-x-auto">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>Employee</th>
                    <th>Site</th>
                    <th>Type</th>
                    <th className="text-right">Paid (LKR)</th>
                  </tr>
                </thead>
                <tbody>
                  {todayAtt.slice(0, 8).map((a) => (
                    <tr key={a.id}>
                      <td className="font-semibold">{a.full_name}</td>
                      <td className="text-[11px] text-slate-500 font-medium">
                        {a.site_name || '—'}
                      </td>
                      <td>
                        <span className={`badge badge-${a.type}`}>{a.type}</span>
                      </td>
                      <td className="text-right">{fmtLKR(a.paid_amount)}</td>
                    </tr>
                  ))}
                  {!todayAtt.length && (
                    <tr>
                      <td
                        colSpan={4}
                        className="text-center py-10 text-slate-700"
                      >
                        No attendance today
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
