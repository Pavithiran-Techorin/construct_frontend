'use client';
import { useEffect, useState, ChangeEvent } from 'react';
import toast from 'react-hot-toast';
import { getUsers, createUser, updateUser, deleteUser } from '@/lib/api';
import { extractError } from '@/lib/utils';
import Modal from '@/components/Modal';
import type { User, UserFormData } from '@/types';

const EMPTY: UserFormData = {
  first_name: '',
  last_name: '',
  email: '',
  password: '',
  role: 'user',
};

type ModalState = null | 'add' | User;

export default function UsersPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [modal, setModal] = useState<ModalState>(null);
  const [form, setForm] = useState<UserFormData>(EMPTY);
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () =>
    getUsers()
      .then((r) => setUsers(r.data))
      .catch((e) => toast.error(extractError(e)));

  useEffect(() => {
    load();
  }, []);

  const setF = <K extends keyof UserFormData>(k: K, v: UserFormData[K]) =>
    setForm((f) => ({ ...f, [k]: v }));

  const openAdd = () => {
    setErr('');
    setForm(EMPTY);
    setModal('add');
  };

  const openEdit = (u: User) => {
    setErr('');
    setForm({ ...u, password: '' });
    setModal(u);
  };

  const close = () => setModal(null);

  const save = async () => {
    if (
      !form.first_name?.trim() ||
      !form.last_name?.trim() ||
      !form.email?.trim()
    )
      return setErr('First name, last name and email are required.');
    if (modal === 'add' && !form.password?.trim())
      return setErr('Password is required.');

    setSaving(true);
    setErr('');
    try {
      if (modal === 'add') {
        await createUser(form);
        toast.success('User created.');
      } else if (modal && typeof modal === 'object') {
        const payload: Partial<UserFormData> = { ...form };
        if (!payload.password) delete payload.password;
        await updateUser(modal.id, payload);
        toast.success('User updated.');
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
    if (!confirm('Delete this user?')) return;
    try {
      await deleteUser(id);
      toast.success('User deleted.');
      await load();
    } catch (e) {
      toast.error(extractError(e));
    }
  };

  return (
    <>
      <div className="px-8 pt-7">
        <h1 className="font-display text-4xl font-black text-slate-100">
          User Management
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage system access and roles
        </p>
      </div>

      <div className="px-8 py-6">
        <div className="card">
          <div className="card-header">
            <span className="card-title">System Users ({users.length})</span>
            <button className="btn btn-primary" onClick={openAdd}>
              + Add User
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((u, i) => (
                  <tr key={u.id}>
                    <td className="text-slate-600">{i + 1}</td>
                    <td className="font-semibold">
                      {u.first_name} {u.last_name}
                    </td>
                    <td className="font-mono text-xs text-slate-500">
                      {u.email}
                    </td>
                    <td>
                      <span className={`badge badge-${u.role}`}>{u.role}</span>
                    </td>
                    <td className="text-xs text-slate-600">
                      {new Date(u.created_at).toLocaleDateString()}
                    </td>
                    <td>
                      <div className="flex gap-1.5">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEdit(u)}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => del(u.id)}
                        >
                          🗑️
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!users.length && (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-12 text-slate-700"
                    >
                      No users yet.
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
          title={modal === 'add' ? 'Add New User' : 'Edit User'}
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
                {saving ? 'Saving…' : 'Save User'}
              </button>
            </>
          }
        >
          {err && <div className="alert-error">{err}</div>}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="form-label">First Name *</label>
              <input
                className="form-input"
                value={form.first_name || ''}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setF('first_name', e.target.value)
                }
                placeholder="John"
              />
            </div>
            <div>
              <label className="form-label">Last Name *</label>
              <input
                className="form-input"
                value={form.last_name || ''}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setF('last_name', e.target.value)
                }
                placeholder="Smith"
              />
            </div>
            <div className="col-span-2">
              <label className="form-label">Email Address *</label>
              <input
                className="form-input"
                type="email"
                value={form.email || ''}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setF('email', e.target.value)
                }
                placeholder="john@company.com"
              />
            </div>
            <div>
              <label className="form-label">
                Password{' '}
                {modal !== 'add' && (
                  <span className="normal-case text-slate-600">
                    (leave blank to keep)
                  </span>
                )}
              </label>
              <input
                className="form-input"
                type="password"
                value={form.password || ''}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setF('password', e.target.value)
                }
                placeholder="••••••••"
              />
            </div>
            <div>
              <label className="form-label">Role *</label>
              <select
                className="form-input"
                value={form.role || 'user'}
                onChange={(e: ChangeEvent<HTMLSelectElement>) =>
                  setF('role', e.target.value as 'admin' | 'user')
                }
              >
                <option value="admin">Admin</option>
                <option value="user">Normal User</option>
              </select>
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
