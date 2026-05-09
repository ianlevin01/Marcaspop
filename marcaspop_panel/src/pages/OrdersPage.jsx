import { useState, useEffect } from 'react';
import { Eye, Search, ChevronLeft, ChevronRight } from 'lucide-react';
import api from '../utils/api.js';

const STATUS_LABELS = { pending: 'Pendiente', confirmed: 'Confirmado', shipped: 'Enviado', delivered: 'Entregado', cancelled: 'Cancelado' };
const STATUS_OPTIONS = ['', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

function formatCurrency(n) {
  return '$' + Number(n || 0).toLocaleString('es-AR');
}

export default function OrdersPage() {
  const [orders, setOrders] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams({ page });
    if (statusFilter) params.set('status', statusFilter);
    api.get(`/orders/admin?${params}`).then(r => {
      setOrders(r.data.orders || []);
      setTotal(r.data.total || 0);
      setPages(r.data.pages || 1);
    }).finally(() => setLoading(false));
  }, [page, statusFilter]);

  async function loadDetail(id) {
    const { data } = await api.get(`/orders/admin/${id}`);
    setSelected(data);
  }

  async function updateStatus(id, status) {
    await api.put(`/orders/admin/${id}/status`, { status });
    if (selected?.id === id) {
      setSelected(s => s ? { ...s, status } : s);
    }
    setOrders(os => os.map(o => o.id === id ? { ...o, status } : o));
  }

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Pedidos</h2>
          <p>{total} pedidos en total</p>
        </div>
      </div>

      <div className="page-body">
        <div className="filters-bar">
          <select
            className="form-select"
            style={{ width: 'auto', minWidth: '160px' }}
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
          >
            {STATUS_OPTIONS.map(s => (
              <option key={s} value={s}>{s ? STATUS_LABELS[s] : 'Todos los estados'}</option>
            ))}
          </select>
        </div>

        <div className="card">
          <div className="table-wrapper">
            {loading ? (
              <div className="loading">Cargando pedidos...</div>
            ) : (
              <table>
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Mayorista</th>
                    <th>Empresa</th>
                    <th>Total</th>
                    <th>Estado</th>
                    <th>Fecha</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {orders.length === 0 && (
                    <tr><td colSpan="7"><div className="empty-state"><p>Sin pedidos</p></div></td></tr>
                  )}
                  {orders.map(order => (
                    <tr key={order.id}>
                      <td style={{ fontWeight: 700 }}>#{order.id}</td>
                      <td>{order.wholesaler_name}<br /><small style={{ color: 'var(--text-2)' }}>{order.wholesaler_email}</small></td>
                      <td>{order.company_name || '—'}</td>
                      <td style={{ fontWeight: 600 }}>{formatCurrency(order.total)}</td>
                      <td>
                        <select
                          className="form-select"
                          style={{ width: 'auto', fontSize: '12px', padding: '4px 8px' }}
                          value={order.status}
                          onChange={e => updateStatus(order.id, e.target.value)}
                        >
                          {Object.entries(STATUS_LABELS).map(([val, lab]) => (
                            <option key={val} value={val}>{lab}</option>
                          ))}
                        </select>
                      </td>
                      <td style={{ color: 'var(--text-2)', fontSize: '13px' }}>
                        {new Date(order.created_at).toLocaleDateString('es-AR')}
                      </td>
                      <td>
                        <button className="btn btn-secondary btn-sm" onClick={() => loadDetail(order.id)}>
                          <Eye size={13} /> Ver
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {pages > 1 && (
          <div className="pagination">
            <button onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}>
              <ChevronLeft size={14} />
            </button>
            {Array.from({ length: Math.min(pages, 7) }, (_, i) => i + 1).map(p => (
              <button key={p} className={p === page ? 'active' : ''} onClick={() => setPage(p)}>{p}</button>
            ))}
            <button onClick={() => setPage(p => Math.min(pages, p + 1))} disabled={page === pages}>
              <ChevronRight size={14} />
            </button>
          </div>
        )}
      </div>

      {selected && (
        <div className="modal-overlay" onClick={() => setSelected(null)}>
          <div className="modal" onClick={e => e.stopPropagation()} style={{ maxWidth: '680px' }}>
            <div className="modal-header">
              <h3>Pedido #{selected.id}</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setSelected(null)}>✕</button>
            </div>
            <div className="modal-body">
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', background: 'var(--surface-2)', borderRadius: '8px', padding: '14px', fontSize: '13px' }}>
                <div><span style={{ color: 'var(--text-2)' }}>Mayorista:</span> {selected.wholesaler_name}</div>
                <div><span style={{ color: 'var(--text-2)' }}>Email:</span> {selected.wholesaler_email}</div>
                <div><span style={{ color: 'var(--text-2)' }}>Empresa:</span> {selected.company_name || '—'}</div>
                <div><span style={{ color: 'var(--text-2)' }}>Estado:</span> <span className={`badge badge-${selected.status}`}>{STATUS_LABELS[selected.status]}</span></div>
                <div><span style={{ color: 'var(--text-2)' }}>Fecha:</span> {new Date(selected.created_at).toLocaleString('es-AR')}</div>
                <div><span style={{ color: 'var(--text-2)' }}>Total:</span> <strong>{formatCurrency(selected.total)}</strong></div>
                {selected.notes && <div style={{ gridColumn: '1/-1' }}><span style={{ color: 'var(--text-2)' }}>Nota:</span> {selected.notes}</div>}
              </div>

              <div className="card">
                <div className="card-header"><h3>Productos</h3></div>
                <div className="table-wrapper">
                  <table>
                    <thead>
                      <tr><th>Producto</th><th>Marca</th><th>Bultos</th><th>Precio x u.</th><th>u/bulto</th><th>Subtotal</th></tr>
                    </thead>
                    <tbody>
                      {selected.items?.map(item => (
                        <tr key={item.id}>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              {item.product_image && <img src={`http://localhost:3001${item.product_image}`} className="product-img-sm" alt="" />}
                              {item.product_name}
                            </div>
                          </td>
                          <td style={{ color: 'var(--text-2)' }}>{item.brand_name}</td>
                          <td style={{ fontWeight: 600 }}>{item.quantity_bundles}</td>
                          <td>{formatCurrency(item.price_per_unit)}</td>
                          <td>{item.quantity_per_bundle}</td>
                          <td style={{ fontWeight: 700 }}>{formatCurrency(item.subtotal)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
            <div className="modal-footer">
              <span style={{ marginRight: 'auto', fontWeight: 700, fontSize: '15px' }}>Total: {formatCurrency(selected.total)}</span>
              <select
                className="form-select"
                style={{ width: 'auto' }}
                value={selected.status}
                onChange={e => updateStatus(selected.id, e.target.value)}
              >
                {Object.entries(STATUS_LABELS).map(([val, lab]) => <option key={val} value={val}>{lab}</option>)}
              </select>
              <button className="btn btn-secondary" onClick={() => setSelected(null)}>Cerrar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
