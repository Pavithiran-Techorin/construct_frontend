'use client';
import { useEffect, useRef, useState, ChangeEvent } from 'react';
import toast from 'react-hot-toast';
import {
  getEmployees,
  getSites,
  createEmployee,
  updateEmployee,
  deleteEmployee,
} from '@/lib/api';
import { fmtLKR, getInitials, extractError } from '@/lib/utils';
import Modal from '@/components/Modal';
import type { Employee, Site, EmployeeFormData } from '@/types';

const EMPTY_FORM: EmployeeFormData = {
  photo: null,
  full_name: '',
  nic: '',
  telephone: '',
  per_day_salary: '',
  site_ids: [],
};

type ModalState = null | 'add' | Employee;

export default function EmployeesPage() {
  const [employees, setEmployees] = useState<Employee[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [modal, setModal] = useState<ModalState>(null);
  const [form, setForm] = useState<EmployeeFormData>(EMPTY_FORM);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);

  const load = async () => {
    try {
      const [empRes, siteRes] = await Promise.all([getEmployees(), getSites()]);
      setEmployees(empRes.data);
      setSites(siteRes.data);
    } catch (e) {
      toast.error(extractError(e));
    }
  };

  useEffect(() => {
    load();
  }, []);

  const setF = <K extends keyof EmployeeFormData>(
    k: K,
    v: EmployeeFormData[K]
  ) => setForm((f) => ({ ...f, [k]: v }));

  const openAdd = () => {
    setErr('');
    setForm(EMPTY_FORM);
    setModal('add');
  };

  const openEdit = (emp: Employee) => {
    setErr('');
    setForm({ ...emp, per_day_salary: String(emp.per_day_salary) });
    setModal(emp);
  };

  const close = () => setModal(null);

  const toggleSite = (id: number) => {
    const cur = form.site_ids || [];
    setF(
      'site_ids',
      cur.includes(id) ? cur.filter((x) => x !== id) : [...cur, id]
    );
  };

  const handlePhoto = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 200 * 1024) {
      setErr('Photo must be under 200KB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setF('photo', reader.result as string);
    reader.readAsDataURL(file);
  };

  const save = async () => {
    if (
      !form.full_name?.trim() ||
      !form.nic?.trim() ||
      !form.telephone?.trim() ||
      !form.per_day_salary
    )
      return setErr('Please fill all required fields.');
    if (!form.site_ids?.length) return setErr('Assign at least one site.');
    const salary = parseFloat(form.per_day_salary);
    if (isNaN(salary) || salary <= 0) return setErr('Invalid salary.');

    setSaving(true);
    setErr('');
    const payload = { ...form, per_day_salary: salary };
    try {
      if (modal === 'add') {
        await createEmployee(payload);
        toast.success('Employee added.');
      } else if (modal && typeof modal === 'object') {
        await updateEmployee(modal.id, payload);
        toast.success('Employee updated.');
      }
      await load();
      close();
    } catch (e) {
      setErr(extractError(e));
    } finally {
      setSaving(false);
    }
  };

  const del = async (id: number) => {
    if (!confirm('Delete this employee?')) return;
    try {
      await deleteEmployee(id);
      toast.success('Employee deleted.');
      await load();
    } catch (e) {
      toast.error(extractError(e));
    }
  };

  return (
    <>
      <div className="px-8 pt-7">
        <h1 className="font-display text-4xl font-black text-slate-100">
          Employees
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage construction site workers
        </p>
      </div>

      <div className="px-8 py-6">
        <div className="card">
          <div className="card-header">
            <span className="card-title">
              All Employees ({employees.length})
            </span>
            <button className="btn btn-primary" onClick={openAdd}>
              + Add Employee
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th>Emp ID</th>
                  <th>Photo</th>
                  <th>Full Name</th>
                  <th>NIC</th>
                  <th>Telephone</th>
                  <th className="text-right">Per Day (LKR)</th>
                  <th>Sites</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {employees.map((emp) => (
                  <tr key={emp.id}>
                    <td>
                      <span className="badge badge-id">#{emp.emp_id}</span>
                    </td>
                    <td>
                      {emp.photo ? (
                        <img
                          src={emp.photo}
                          alt=""
                          className="w-9 h-9 rounded-full object-cover"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-[#1e2130] border border-border-strong flex items-center justify-center text-xs font-bold text-slate-500">
                          {getInitials(emp.full_name)}
                        </div>
                      )}
                    </td>
                    <td className="font-semibold">{emp.full_name}</td>
                    <td className="font-mono text-slate-500 text-xs">
                      {emp.nic}
                    </td>
                    <td>{emp.telephone}</td>
                    <td className="text-right text-amber-400 font-semibold">
                      {fmtLKR(emp.per_day_salary)}
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1">
                        {(emp.site_ids || []).map((sid) => {
                          const s = sites.find((x) => x.id === sid);
                          return s ? (
                            <span
                              key={sid}
                              className="badge badge-user text-[10px]"
                            >
                              {s.name}
                            </span>
                          ) : null;
                        })}
                      </div>
                    </td>
                    <td>
                      <div className="flex gap-1.5">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEdit(emp)}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => del(emp.id)}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!employees.length && (
                  <tr>
                    <td
                      colSpan={8}
                      className="text-center py-12 text-slate-700"
                    >
                      No employees yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {modal && (
        <Modal
          title={modal === 'add' ? 'Add New Employee' : 'Edit Employee'}
          onClose={close}
          footer={
            <>
              <button className="btn btn-secondary" onClick={close}>
                Cancel
              </button>
              <button
                className="btn btn-primary"
                onClick={save}
                disabled={saving}
              >
                {saving ? 'Saving…' : 'Save Employee'}
              </button>
            </>
          }
        >
          {err && <div className="alert-error">{err}</div>}

          {/* Photo upload */}
          <div className="flex items-center gap-4 mb-5">
            <div
              className="w-20 h-20 rounded-full border-2 border-dashed border-border-strong flex items-center justify-center cursor-pointer overflow-hidden hover:border-brand transition-colors shrink-0"
              onClick={() => fileRef.current?.click()}
            >
              {form.photo ? (
                <img
                  src={form.photo}
                  alt=""
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-3xl text-slate-700">👤</span>
              )}
            </div>
            <div>
              <div className="text-sm font-semibold text-slate-400">
                Employee Photo
              </div>
              <div className="text-xs text-slate-600">
                Max 200KB · Click to upload
              </div>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={handlePhoto}
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="form-label">Full Name *</label>
              <input
                className="form-input"
                value={form.full_name || ''}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setF('full_name', e.target.value)
                }
                placeholder="Kumar Perera"
              />
            </div>
            <div>
              <label className="form-label">NIC Number *</label>
              <input
                className="form-input"
                value={form.nic || ''}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setF('nic', e.target.value)
                }
                placeholder="901234567V"
              />
            </div>
            <div>
              <label className="form-label">Telephone *</label>
              <input
                className="form-input"
                value={form.telephone || ''}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setF('telephone', e.target.value)
                }
                placeholder="07X XXXXXXX"
              />
            </div>
            <div className="col-span-2">
              <label className="form-label">Per Day Salary (LKR) *</label>
              <input
                className="form-input"
                type="number"
                value={form.per_day_salary || ''}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setF('per_day_salary', e.target.value)
                }
                placeholder="8000.00"
              />
            </div>
            <div className="col-span-2">
              <label className="form-label">Assigned Sites *</label>
              <div className="flex flex-wrap gap-2">
                {sites.map((s) => (
                  <div
                    key={s.id}
                    onClick={() => toggleSite(s.id)}
                    className={`px-3 py-1.5 rounded-md text-xs font-medium cursor-pointer border transition-all select-none
                      ${
                        (form.site_ids || []).includes(s.id)
                          ? 'bg-brand text-white border-brand'
                          : 'bg-[#0f1117] text-slate-600 border-border-strong hover:border-slate-500 hover:text-slate-400'
                      }`}
                  >
                    🏗️ {s.name}
                  </div>
                ))}
                {!sites.length && (
                  <span className="text-xs text-slate-600">
                    No sites available.
                  </span>
                )}
              </div>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
