import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API from '../utils/api';

const emptyForm = { name: '', sku: '', description: '', category: '', supplier: '', price: '', costPrice: '', quantity: '', minStockLevel: 10, unit: 'pcs', location: '' };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filterCat, setFilterCat] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [showStockModal, setShowStockModal] = useState(false);
  const [editProduct, setEditProduct] = useState(null);
  const [stockProduct, setStockProduct] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [stockForm, setStockForm] = useState({ type: 'stock_in', quantity: '', reason: '' });
  const [saving, setSaving] = useState(false);

  const fetchProducts = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (filterCat) params.category = filterCat;
      if (filterStatus) params.stockStatus = filterStatus;
      const { data } = await API.get('/products', { params });
      setProducts(data.products);
    } catch { toast.error('Failed to fetch products'); }
    setLoading(false);
  };

  useEffect(() => {
    API.get('/categories').then(r => setCategories(r.data)).catch(() => {});
    API.get('/suppliers').then(r => setSuppliers(r.data)).catch(() => {});
  }, []);

  useEffect(() => { fetchProducts(); }, [search, filterCat, filterStatus]);

  const openAdd = () => { setEditProduct(null); setForm(emptyForm); setShowModal(true); };
  const openEdit = (p) => {
    setEditProduct(p);
    setForm({ ...p, category: p.category?._id || '', supplier: p.supplier?._id || '' });
    setShowModal(true);
  };
  const openStock = (p) => { setStockProduct(p); setStockForm({ type: 'stock_in', quantity: '', reason: '' }); setShowStockModal(true); };

  const handleSubmit = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      if (editProduct) {
        const { data } = await API.put(`/products/${editProduct._id}`, form);
        setProducts(prev => prev.map(p => p._id === data._id ? data : p));
        toast.success('Product updated!');
      } else {
        const { data } = await API.post('/products', form);
        setProducts(prev => [data, ...prev]);
        toast.success('Product created!');
      }
      setShowModal(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Error saving product'); }
    setSaving(false);
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return;
    try {
      await API.delete(`/products/${id}`);
      setProducts(prev => prev.filter(p => p._id !== id));
      toast.success('Product deleted');
    } catch { toast.error('Failed to delete'); }
  };

  const handleStock = async (e) => {
    e.preventDefault(); setSaving(true);
    try {
      const { data } = await API.patch(`/products/${stockProduct._id}/stock`, { ...stockForm, quantity: Number(stockForm.quantity) });
      setProducts(prev => prev.map(p => p._id === data._id ? data : p));
      toast.success('Stock updated!');
      setShowStockModal(false);
    } catch (err) { toast.error(err.response?.data?.message || 'Error updating stock'); }
    setSaving(false);
  };

  const stockBadge = (p) => {
    const s = p.stockStatus;
    if (s === 'out_of_stock') return <span className="badge badge-danger">Out of Stock</span>;
    if (s === 'low_stock') return <span className="badge badge-warning">Low Stock</span>;
    return <span className="badge badge-success">In Stock</span>;
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">{products.length} total products</p>
        </div>
        <button className="btn btn-primary" onClick={openAdd}>+ Add Product</button>
      </div>

      <div className="card mb-16" style={{ padding: 16 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div className="search-bar" style={{ flex: 1, minWidth: 200 }}>
            <span>🔍</span>
            <input placeholder="Search products..." value={search} onChange={e => setSearch(e.target.value)} />
          </div>
          <select className="form-control" style={{ width: 180 }} value={filterCat} onChange={e => setFilterCat(e.target.value)}>
            <option value="">All Categories</option>
            {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
          </select>
          <select className="form-control" style={{ width: 160 }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
            <option value="">All Status</option>
            <option value="in_stock">In Stock</option>
            <option value="low_stock">Low Stock</option>
            <option value="out_of_stock">Out of Stock</option>
          </select>
        </div>
      </div>

      <div className="card">
        {loading ? <div className="spinner" /> : products.length === 0 ? (
          <div className="empty-state"><div className="icon">📦</div><p>No products found</p></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Product</th><th>SKU</th><th>Category</th><th>Price</th><th>Stock</th><th>Status</th><th>Actions</th></tr>
              </thead>
              <tbody>
                {products.map(p => (
                  <tr key={p._id}>
                    <td>
                      <div className="fw-700">{p.name}</div>
                      <div className="text-xs text-muted">{p.location}</div>
                    </td>
                    <td><span className="mono text-sm">{p.sku}</span></td>
                    <td>
                      {p.category && <span className="badge" style={{ background: p.category.color + '22', color: p.category.color }}>{p.category.name}</span>}
                    </td>
                    <td className="mono">₹{p.price?.toLocaleString('en-IN')}</td>
                    <td>
                      <span className="mono fw-700">{p.quantity}</span>
                      <span className="text-muted text-xs"> {p.unit}</span>
                    </td>
                    <td>{stockBadge(p)}</td>
                    <td>
                      <div style={{ display: 'flex', gap: 6 }}>
                        <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openStock(p)} title="Update Stock">📥</button>
                        <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEdit(p)} title="Edit">✏️</button>
                        <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(p._id)} title="Delete">🗑️</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add/Edit Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="modal-title">{editProduct ? 'Edit Product' : 'Add Product'}</h2>
              <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setShowModal(false)}>✕</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="modal-body">
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Product Name *</label>
                    <input className="form-control" value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label className="form-label">SKU *</label>
                    <input className="form-control mono" value={form.sku} onChange={e => setForm({ ...form, sku: e.target.value })} required />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Description</label>
                  <textarea className="form-control" rows={2} value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} />
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Category *</label>
                    <select className="form-control" value={form.category} onChange={e => setForm({ ...form, category: e.target.value })} required>
                      <option value="">Select Category</option>
                      {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Supplier</label>
                    <select className="form-control" value={form.supplier} onChange={e => setForm({ ...form, supplier: e.target.value })}>
                      <option value="">Select Supplier</option>
                      {suppliers.map(s => <option key={s._id} value={s._id}>{s.name}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid-2">
                  <div className="form-group">
                    <label className="form-label">Selling Price (₹) *</label>
                    <input type="number" className="form-control" value={form.price} onChange={e => setForm({ ...form, price: e.target.value })} required min={0} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Cost Price (₹) *</label>
                    <input type="number" className="form-control" value={form.costPrice} onChange={e => setForm({ ...form, costPrice: e.target.value })} required min={0} />
                  </div>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label className="form-label">Quantity *</label>
                    <input type="number" className="form-control" value={form.quantity} onChange={e => setForm({ ...form, quantity: e.target.value })} required min={0} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Min Level</label>
                    <input type="number" className="form-control" value={form.minStockLevel} onChange={e => setForm({ ...form, minStockLevel: e.target.value })} min={0} />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Unit</label>
                    <input className="form-control" value={form.unit} onChange={e => setForm({ ...form, unit: e.target.value })} />
                  </div>
                </div>
                <div className="form-group">
                  <label className="form-label">Location</label>
                  <input className="form-control" placeholder="e.g. Shelf A-3" value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Saving...' : editProduct ? 'Update' : 'Create'}</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Stock Update Modal */}
      {showStockModal && stockProduct && (
        <div className="modal-overlay" onClick={() => setShowStockModal(false)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: 400 }}>
            <div className="modal-header">
              <h2 className="modal-title">Update Stock</h2>
              <button className="btn btn-secondary btn-sm btn-icon" onClick={() => setShowStockModal(false)}>✕</button>
            </div>
            <form onSubmit={handleStock}>
              <div className="modal-body">
                <div className="card-sm" style={{ background: 'var(--bg3)', borderRadius: 8, marginBottom: 16 }}>
                  <div className="fw-700">{stockProduct.name}</div>
                  <div className="text-sm text-muted">Current: <span className="mono fw-700">{stockProduct.quantity} {stockProduct.unit}</span></div>
                </div>
                <div className="form-group">
                  <label className="form-label">Transaction Type</label>
                  <select className="form-control" value={stockForm.type} onChange={e => setStockForm({ ...stockForm, type: e.target.value })}>
                    <option value="stock_in">📈 Stock In</option>
                    <option value="stock_out">📉 Stock Out</option>
                    <option value="adjustment">🔧 Adjustment (set absolute)</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Quantity</label>
                  <input type="number" className="form-control" value={stockForm.quantity} onChange={e => setStockForm({ ...stockForm, quantity: e.target.value })} required min={1} />
                </div>
                <div className="form-group">
                  <label className="form-label">Reason</label>
                  <input className="form-control" placeholder="e.g. New shipment received" value={stockForm.reason} onChange={e => setStockForm({ ...stockForm, reason: e.target.value })} />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowStockModal(false)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={saving}>{saving ? 'Updating...' : 'Update Stock'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
