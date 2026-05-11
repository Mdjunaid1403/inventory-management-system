import React, { useEffect, useState } from 'react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import API from '../utils/api';
import { useAuth } from '../context/AuthContext';

const COLORS = ['#6366f1', '#22c55e', '#f59e0b', '#ef4444', '#3b82f6'];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  useEffect(() => {
    API.get('/dashboard/stats').then(r => { setStats(r.data); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  if (loading) return <div className="spinner" />;
  if (!stats) return <div className="empty-state"><div className="icon">⚠️</div><p>Failed to load dashboard</p></div>;

  const stockData = [
    { name: 'In Stock', value: stats.totalProducts - stats.lowStock - stats.outOfStock },
    { name: 'Low Stock', value: stats.lowStock },
    { name: 'Out of Stock', value: stats.outOfStock },
  ];

  const statCards = [
    { label: 'Total Products', value: stats.totalProducts, icon: '📦', color: '#6366f1' },
    { label: 'Total Value', value: `₹${stats.totalValue?.toLocaleString('en-IN') || 0}`, icon: '💰', color: '#22c55e' },
    { label: 'Low Stock', value: stats.lowStock, icon: '⚠️', color: '#f59e0b' },
    { label: 'Out of Stock', value: stats.outOfStock, icon: '❌', color: '#ef4444' },
    { label: 'Categories', value: stats.totalCategories, icon: '🏷️', color: '#3b82f6' },
    { label: 'Suppliers', value: stats.totalSuppliers, icon: '🏭', color: '#8b5cf6' },
    { label: 'Transactions', value: stats.totalTransactions, icon: '🔄', color: '#06b6d4' },
  ];

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Welcome back, {user?.name} 👋</p>
        </div>
      </div>

      <div className="grid-4 mb-24">
        {statCards.slice(0, 4).map(s => (
          <div className="stat-card" key={s.label} style={{ borderLeft: `3px solid ${s.color}` }}>
            <div className="flex justify-between items-center mb-8">
              <span className="stat-icon">{s.icon}</span>
            </div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-3 mb-24">
        {statCards.slice(4).map(s => (
          <div className="stat-card" key={s.label} style={{ borderLeft: `3px solid ${s.color}` }}>
            <div className="flex justify-between items-center mb-8">
              <span className="stat-icon">{s.icon}</span>
            </div>
            <div className="stat-value" style={{ color: s.color }}>{s.value}</div>
            <div className="stat-label">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="grid-2 mb-24">
        <div className="card">
          <h3 className="fw-700 mb-16">Stock Status</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={stockData} cx="50%" cy="50%" outerRadius={80} dataKey="value" label={({ name, value }) => `${name}: ${value}`}>
                {stockData.map((_, i) => <Cell key={i} fill={COLORS[i]} />)}
              </Pie>
              <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: 8 }} />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h3 className="fw-700 mb-16">Low Stock Items</h3>
          {stats.lowStockProducts?.length === 0 ? (
            <div className="empty-state"><p>✅ All items are well stocked</p></div>
          ) : (
            <div>
              {stats.lowStockProducts?.map(p => (
                <div key={p._id} className="flex justify-between items-center" style={{ padding: '10px 0', borderBottom: '1px solid var(--border)' }}>
                  <div>
                    <div className="text-sm fw-700">{p.name}</div>
                    <div className="text-xs text-muted mono">{p.sku}</div>
                  </div>
                  <span className={`badge ${p.quantity === 0 ? 'badge-danger' : 'badge-warning'}`}>
                    {p.quantity} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="card">
        <h3 className="fw-700 mb-16">Recent Transactions</h3>
        {stats.recentTransactions?.length === 0 ? (
          <div className="empty-state"><p>No transactions yet</p></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Product</th><th>Type</th><th>Qty</th><th>By</th><th>Date</th></tr>
              </thead>
              <tbody>
                {stats.recentTransactions?.map(t => (
                  <tr key={t._id}>
                    <td><div>{t.product?.name}</div><div className="text-xs mono text-muted">{t.product?.sku}</div></td>
                    <td>
                      <span className={`badge ${t.type === 'stock_in' ? 'badge-success' : t.type === 'stock_out' ? 'badge-danger' : 'badge-info'}`}>
                        {t.type.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="mono">{t.type === 'stock_in' ? '+' : t.type === 'stock_out' ? '-' : ''}{t.quantity}</td>
                    <td>{t.performedBy?.name}</td>
                    <td className="text-muted text-sm">{new Date(t.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
