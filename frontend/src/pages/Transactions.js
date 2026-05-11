import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import API from '../utils/api';

export default function Transactions() {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterType, setFilterType] = useState('');
  const [page, setPage] = useState(1);
  const [total, setTotal] = useState(0);

  const fetchTxns = async () => {
    setLoading(true);
    try {
      const params = { page, limit: 20 };
      if (filterType) params.type = filterType;
      const { data } = await API.get('/transactions', { params });
      setTransactions(data.transactions);
      setTotal(data.total);
    } catch { toast.error('Failed to load transactions'); }
    setLoading(false);
  };

  useEffect(() => { fetchTxns(); }, [filterType, page]);

  const typeBadge = (type) => {
    const map = {
      stock_in: <span className="badge badge-success">📈 Stock In</span>,
      stock_out: <span className="badge badge-danger">📉 Stock Out</span>,
      adjustment: <span className="badge badge-info">🔧 Adjustment</span>,
    };
    return map[type] || <span className="badge badge-gray">{type}</span>;
  };

  return (
    <div>
      <div className="page-header">
        <div><h1 className="page-title">Transactions</h1><p className="page-subtitle">{total} total records</p></div>
        <select className="form-control" style={{ width: 180 }} value={filterType} onChange={e => { setFilterType(e.target.value); setPage(1); }}>
          <option value="">All Types</option>
          <option value="stock_in">Stock In</option>
          <option value="stock_out">Stock Out</option>
          <option value="adjustment">Adjustment</option>
        </select>
      </div>

      <div className="card">
        {loading ? <div className="spinner" /> : transactions.length === 0 ? (
          <div className="empty-state"><div className="icon">🔄</div><p>No transactions found</p></div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Product</th><th>Type</th><th>Qty Change</th><th>Previous</th><th>New</th><th>Reason</th><th>By</th><th>Date</th></tr>
              </thead>
              <tbody>
                {transactions.map(t => (
                  <tr key={t._id}>
                    <td>
                      <div className="fw-700">{t.product?.name}</div>
                      <div className="text-xs mono text-muted">{t.product?.sku}</div>
                    </td>
                    <td>{typeBadge(t.type)}</td>
                    <td>
                      <span className={`mono fw-700 ${t.type === 'stock_in' ? 'text-success' : t.type === 'stock_out' ? 'text-danger' : 'text-primary'}`}>
                        {t.type === 'stock_in' ? '+' : t.type === 'stock_out' ? '-' : ''}{t.quantity}
                      </span>
                    </td>
                    <td className="mono text-muted">{t.previousQuantity}</td>
                    <td className="mono fw-700">{t.newQuantity}</td>
                    <td className="text-sm text-muted">{t.reason || '-'}</td>
                    <td>{t.performedBy?.name}</td>
                    <td className="text-muted text-sm">{new Date(t.createdAt).toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' })}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {total > 20 && (
          <div className="flex justify-between items-center" style={{ padding: '16px 0 0' }}>
            <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>← Prev</button>
            <span className="text-sm text-muted">Page {page} of {Math.ceil(total / 20)}</span>
            <button className="btn btn-secondary btn-sm" onClick={() => setPage(p => p + 1)} disabled={page >= Math.ceil(total / 20)}>Next →</button>
          </div>
        )}
      </div>
    </div>
  );
}
