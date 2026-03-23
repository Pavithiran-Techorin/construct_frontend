'use client';
import { useEffect, useState, ChangeEvent } from 'react';
import toast from 'react-hot-toast';
import { getSites, createSite, updateSite, deleteSite } from '@/lib/api';
import { extractError } from '@/lib/utils';
import Modal from '@/components/Modal';
import type { Site } from '@/types';

type ModalState = null | 'add' | Site;

export default function SitesPage() {
  const [sites, setSites] = useState<Site[]>([]);
  const [modal, setModal] = useState<ModalState>(null);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [err, setErr] = useState('');
  const [saving, setSaving] = useState(false);

  const load = () =>
    getSites()
      .then((r) => setSites(r.data))
      .catch((e) => toast.error(extractError(e)));

  useEffect(() => {
    load();
  }, []);

  const openAdd = () => {
    setErr('');
    setName('');
    setAddress('');
    setModal('add');
  };

  const openEdit = (site: Site) => {
    setErr('');
    setName(site.name);
    setAddress(site.address);
    setModal(site);
  };

  const close = () => setModal(null);

  const save = async () => {
    if (!name.trim() || !address.trim())
      return setErr('All fields are required.');
    setSaving(true);
    setErr('');
    try {
      if (modal === 'add') {
        await createSite({ name: name.trim(), address: address.trim() });
        toast.success('Site created.');
      } else if (modal && typeof modal === 'object') {
        await updateSite(modal.id, {
          name: name.trim(),
          address: address.trim(),
        });
        toast.success('Site updated.');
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
    if (!confirm('Delete this site? This cannot be undone.')) return;
    try {
      await deleteSite(id);
      toast.success('Site deleted.');
      await load();
    } catch (e) {
      toast.error(extractError(e));
    }
  };

  return (
    <>
      <div className="px-8 pt-7">
        <h1 className="font-display text-4xl font-black text-slate-100">
          Construction Sites
        </h1>
        <p className="text-sm text-slate-500 mt-0.5">
          Manage all your construction sites
        </p>
      </div>

      <div className="px-8 py-6">
        <div className="card">
          <div className="card-header">
            <span className="card-title">All Sites ({sites.length})</span>
            <button className="btn btn-primary" onClick={openAdd}>
              + Add Site
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="tbl">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Site Name</th>
                  <th>Address</th>
                  <th className="text-right">Employees</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {sites.map((s, i) => (
                  <tr key={s.id}>
                    <td className="text-slate-600 text-xs">{i + 1}</td>
                    <td className="font-semibold text-brand">🏗️ {s.name}</td>
                    <td className="text-slate-500 text-xs">{s.address}</td>
                    <td className="text-right font-semibold">
                      {s.employee_count || 0}
                    </td>
                    <td>
                      <div className="flex gap-2">
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => openEdit(s)}
                        >
                          ✏️ Edit
                        </button>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => del(s.id)}
                        >
                          🗑️ Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {!sites.length && (
                  <tr>
                    <td
                      colSpan={5}
                      className="text-center py-12 text-slate-700"
                    >
                      No sites yet. Add your first site.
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
          title={modal === 'add' ? 'Add New Site' : 'Edit Site'}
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
                {saving ? 'Saving…' : 'Save Site'}
              </button>
            </>
          }
        >
          {err && <div className="alert-error">{err}</div>}
          <div className="space-y-4">
            <div>
              <label className="form-label">Site Name *</label>
              <input
                className="form-input"
                value={name}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setName(e.target.value)
                }
                placeholder="e.g. Colombo Tower"
              />
            </div>
            <div>
              <label className="form-label">Address *</label>
              <input
                className="form-input"
                value={address}
                onChange={(e: ChangeEvent<HTMLInputElement>) =>
                  setAddress(e.target.value)
                }
                placeholder="Full address"
              />
            </div>
          </div>
        </Modal>
      )}
    </>
  );
}
