import { useState, useEffect } from 'react';
import { Users, ChevronDown, ChevronUp, Package, TrendingUp, Clock, CheckCircle, XCircle } from 'lucide-react';
import api from '../utils/api.js';

const STATUS_LABELS = {
  pending: 'Pendiente',
  confirmed: 'Confirmado',
  shipped: 'Enviado',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
};

const STATUS_CLASS = {
  pending: 'badge-pending',
  confirmed: 'badge-confirmed',
  shipped: 'badge-shipped',
  delivered: 'badge-delivered',
  cancelled: 'badge-cancelled',
};

function fmt(n) {
  return '$' + Number(n || 0).toLocaleString('es-AR', { minimumFractionDigits: 0 });
}

function fmtDate(d) {
  if (!d) return '—';
  return new Date(d).toLocaleDateString('es-AR', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function ClientesPage() {
  const [clients, setClients] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [orders, setOrders] = useState({});
  const [loadingOrders, setLoadingOrders] = useState({});

  useEffect(() => {
    api.get('/admin/clientes').then(r => setClients(r.data)).finally(() => setLoading(false));
  }, []);

  async function toggleClient(id) {
    if (expanded === id) {
      setExpanded(null);
      return;
    }
    setExpanded(id);
    if (orders[id]) return;
    setLoadingOrders(prev => ({ ...prev, [id]: true }));
    try {
      const { data } = await api.get(`/admin/clientes/${id}/orders`);
      setOrders(prev => ({ ...prev, [id]: data.orders || [] }));
    } finally {
      setLoadingOrders(prev => ({ ...prev, [id]: false }));
    }
  }

  const approved = clients.filter(c => c.approved);
  const pending = clients.filter(c => !c.approved);

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Clientes</h2>
          <p>{clients.length} mayoristas registrados · {approved.length} aprobados</p>
        </div>
      </div>

      <div className="page-body">
        {/* Stats */}
        <div className="stats-grid" style={{ marginBottom: 24 }}>
          <div className="stat-card">
            <div className="stat-icon blue"><Users /></div>
            <div>
              <div className="stat-value">{clients.length}</div>
              <div className="stat-label">Total clientes</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green"><CheckCircle /></div>
            <div>
              <div className="stat-value">{approved.length}</div>
              <div className="stat-label">Aprobados</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange"><Clock /></div>
            <div>
              <div className="stat-value">{pending.length}</div>
              <div className="stat-label">Pendientes aprobación</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon purple"><TrendingUp /></div>
            <div>
              <div className="stat-value">{fmt(clients.reduce((s, c) => s + (c.total_spent || 0), 0))}</div>
              <div className="stat-label">Total facturado</div>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="loading">Cargando clientes...</div>
        ) : clients.length === 0 ? (
          <div className="card">
            <div className="card-body" style={{ textAlign: 'center', padding: '60px 20px', color: 'var(--text-2)' }}>
              <Users size={48} style={{ margin: '0 auto 16px', opacity: 0.3 }} />
              <h3 style={{ fontSize: 16, fontWeight: 600, marginBottom: 8 }}>Sin clientes aún</h3>
              <p style={{ fontSize: 13 }}>Cuando los mayoristas realicen pedidos aparecerán aquí</p>
            </div>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {clients.map(client => (
              <div key={client.id} className="card" style={{ overflow: 'hidden' }}>
                {/* Client row */}
                <button
                  style={{ width: '100%', background: 'none', border: 'none', textAlign: 'left', cursor: 'pointer' }}
                  onClick={() => toggleClient(client.id)}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16, padding: '16px 20px' }}>
                    {/* Avatar */}
                    <div style={{
                      width: 44, height: 44, borderRadius: '50%', background: 'var(--accent-light)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center',
                      fontSize: 16, fontWeight: 700, color: 'var(--accent)', flexShrink: 0,
                    }}>
                      {client.name?.[0]?.toUpperCase() || 'C'}
                    </div>

                    {/* Main info */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                        <span style={{ fontWeight: 600, fontSize: 14 }}>{client.name}</span>
                        <span className={`badge ${client.approved ? 'badge-active' : 'badge-pending'}`}>
                          {client.approved ? 'Aprobado' : 'Pendiente'}
                        </span>
                      </div>
                      <div style={{ fontSize: 12, color: 'var(--text-2)' }}>
                        {client.company_name && <span style={{ fontWeight: 500 }}>{client.company_name} · </span>}
                        {client.email}
                        {client.phone && <span> · {client.phone}</span>}
                      </div>
                    </div>

                    {/* Stats */}
                    <div style={{ display: 'flex', gap: 24, alignItems: 'center' }}>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 18, fontWeight: 700 }}>{client.order_count || 0}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-2)' }}>pedidos</div>
                      </div>
                      <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: 18, fontWeight: 700, color: 'var(--accent)' }}>{fmt(client.total_spent)}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-2)' }}>facturado</div>
                      </div>
                      <div style={{ textAlign: 'center', minWidth: 80 }}>
                        <div style={{ fontSize: 12, fontWeight: 500 }}>{fmtDate(client.last_order_at)}</div>
                        <div style={{ fontSize: 11, color: 'var(--text-2)' }}>último pedido</div>
                      </div>
                      <div style={{ color: 'var(--text-2)', marginLeft: 4 }}>
                        {expanded === client.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                      </div>
                    </div>
                  </div>
                </button>

                {/* Expanded: orders */}
                {expanded === client.id && (
                  <div style={{ borderTop: '1px solid var(--border)', background: 'var(--surface-2)' }}>
                    {loadingOrders[client.id] ? (
                      <div style={{ padding: '20px', fontSize: 13, color: 'var(--text-2)' }}>Cargando pedidos...</div>
                    ) : !orders[client.id]?.length ? (
                      <div style={{ padding: '20px', fontSize: 13, color: 'var(--text-2)' }}>
                        <Package size={16} style={{ display: 'inline', marginRight: 6 }} />
                        Sin pedidos registrados
                      </div>
                    ) : (
                      <div className="table-wrapper">
                        <table>
                          <thead>
                            <tr>
                              <th>#</th>
                              <th>Fecha</th>
                              <th>Estado</th>
                              <th>Total</th>
                              <th>Empresa</th>
                            </tr>
                          </thead>
                          <tbody>
                            {orders[client.id].map(order => (
                              <tr key={order.id}>
                                <td style={{ fontWeight: 600, color: 'var(--text-2)', fontSize: 12 }}>#{order.id}</td>
                                <td style={{ fontSize: 13 }}>{fmtDate(order.created_at)}</td>
                                <td>
                                  <span className={`badge ${STATUS_CLASS[order.status] || ''}`}>
                                    {STATUS_LABELS[order.status] || order.status}
                                  </span>
                                </td>
                                <td style={{ fontWeight: 700 }}>{fmt(order.total)}</td>
                                <td style={{ fontSize: 12, color: 'var(--text-2)' }}>{order.company_name || '—'}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
