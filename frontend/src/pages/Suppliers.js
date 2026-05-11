import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API from '../utils/api';

const emptyForm = { name: '', email: '', phone: '', company: '', address: '' };

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editSup, setEditSup] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchSuppliers = async () => {
    setLoading(true);
    try { const { data } = await API.get('/suppliers'); setSuppliers(data); }
    catch { toast.error('Failed to load suppliers'); }
    setLoading(false);
  };

  useEffect(() => { fetchSuppliers(); }, []);

  const openAdd = () => { setEditSup(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (s) => { setEditSup(s); setForm({ name: s.name, email: s.email, phone: s.phone, company: s.company, address: s.address }); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editSup) {
        const { data } = await API.put(`/suppliers/${editSup._id}`, form);
        setSuppliers(prev => prev.map(s => s._id === data._id ? data : s));
        toast.success('Supplier updated!');
      } else {
        const { data } = await API.post('/suppliers', form);
        setSuppliers(prev => [data, ...prev]);
        toast.success('Supplier added!');
      }
      setShowModal(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this supplier?')) return;
    try { await API.delete(`/suppliers/${id}`); setSuppliers(prev => prev.filter(s => s._id !== id)); toast.success('Deleted'); }
    catch { toast.error('Failed to delete'); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Suppliers</h1><p className="page-subtitle">{suppliers.length} suppliers</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Supplier</button>
      </div>

      {loading ? <div className="spinner" /> : (
        <div className="card">
          {suppliers.length === 0 ? (
            <div className="empty-state"><div className="icon">🏭</div><p>No suppliers found</p></div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead><tr><th>Supplier</th><th>Company</th><th>Email</th><th>Phone</th><th>Address</th><th>Actions</th></tr></thead>
                <tbody>
                  {suppliers.map(s => (
                    <tr key={s._id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{ width: 36, height: 36, borderRadius: '50%', background: 'var(--primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700 }}>
                            {s.name[0].toUpperCase()}
                          </div>
                          <span className="fw-700">{s.name}</span>
                        </div>
                      </td>
                      <td>{s.company || '-'}</td>
                      <td>{s.email}</td>
                      <td>{s.phone || '-'}</td>
                      <td className="text-muted text-sm">{s.address || '-'}</td>
                      <td>
                        <div style={{ display: 'flex', gap: 6 }}>
                          <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEdit(s)}>✏️</button>
                          <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(s._id)}>🗑️</button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editSup ? 'Edit Supplier' : 'Add Supplier'}</h2>
              <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Name *</label>
                    <input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Company</label>
                    <input className="form-control" value={form.company} onChange={e => setForm({ ...form, company: e.target.value })} />
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Email *</label>
                    <input type="email" className="form-control" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Phone</label>
                    <input className="form-control" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Address</label>
                  <textarea className="form-control" rows={2} value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editSup ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
