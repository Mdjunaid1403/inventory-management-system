import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API from '../utils/api';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#3b82f6', '#8b5cf6', '#06b6d4', '#ec4899'];
const emptyForm = { name: '', description: '', color: '#6366f1' };

export default function Categories() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editCat, setEditCat] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);

  const fetchCats = async () => {
    setLoading(true);
    try { const { data } = await API.get('/categories'); setCategories(data); }
    catch { toast.error('Failed to load categories'); }
    setLoading(false);
  };

  useEffect(() => { fetchCats(); }, []);

  const openAdd = () => { setEditCat(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (c) => { setEditCat(c); setForm({ name: c.name, description: c.description, color: c.color }); setShowModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editCat) {
        const { data } = await API.put(`/categories/${editCat._id}`, form);
        setCategories(prev => prev.map(c => c._id === data._id ? data : c));
        toast.success('Category updated!');
      } else {
        const { data } = await API.post('/categories', form);
        setCategories(prev => [data, ...prev]);
        toast.success('Category created!');
      }
      setShowModal(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Error'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this category?')) return;
    try { await API.delete(`/categories/${id}`); setCategories(prev => prev.filter(c => c._id !== id)); toast.success('Deleted'); }
    catch { toast.error('Failed to delete'); }
  };

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Categories</h1><p className="page-subtitle">{categories.length} categories</p></div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Category</button>
      </div>

      {loading ? <div className="spinner" /> : categories.length === 0 ? (
        <div className="empty-state">{/*<div className="icon">🏷️</div>*/}<p>No categories found</p></div>
      ) : (
        <div className="grid-3">
          {categories.map(c => (
            <div key={c._id} className="card" style={{ borderTop: `3px solid ${c.color}` }}>
              <div className="flex justify-between items-center mb-8">
                {/*<span style={{ fontSize: 28 }}>🏷️</span>*/}
                <div style={{ display: 'flex', gap: 6 }}>
                  <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEdit(c)}>✏️</button>
                  <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(c._id)}>🗑️</button>
                </div>
              </div>
              <div className="fw-700" style={{ fontSize: 16, color: c.color }}>{c.name}</div>
              <div className="text-sm text-muted mt-8">{c.description || 'No description'}</div>
            </div>
          ))}
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 420 }}>
            <div className="modal-header">
              <h2 className="modal-title">{editCat ? 'Edit Category' : 'Add Category'}</h2>
              <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="form-group">
                  <label className="form-label">Name *</label>
                  <input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="form-group">
                  <label className="form-label">Color</label>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                    {COLORS.map(c => (
                      <div key={c} onClick={() => setForm({ ...form, color: c })}
                        style={{ width: 32, height: 32, borderRadius: '50%', background: c, cursor: 'pointer', border: form.color === c ? '3px solid white' : '3px solid transparent', transition: 'border 0.2s' }} />
                    ))}
                  </div>
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editCat ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
