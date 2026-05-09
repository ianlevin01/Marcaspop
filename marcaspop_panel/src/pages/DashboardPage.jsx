import { useState, useEffect } from 'react';
import { ShoppingBag, DollarSign, Users, Clock } from 'lucide-react';
import api from '../utils/api.js';
import { useAuth } from '../utils/useAuth.jsx';

const STATUS_LABELS = {
  pending: 'Pendiente',
  confirmed: 'Confirmado',
  shipped: 'Enviado',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
};

function formatCurrency(n) {
  if (!n) return '$0';
  return '$' + Number(n).toLocaleString('es-AR');
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const { user } = useAuth();

  useEffect(() => {
    api.get('/orders/admin/stats/summary').then(r => setStats(r.data)).catch(() => {});
    api.get('/orders/admin?limit=5').then(r => setRecentOrders(r.data.orders || [])).catch(() => {});
  }, []);

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Dashboard</h2>
          <p>Bienvenido, {user?.name} — {user?.brand_name || 'Administrador'}</p>
        </div>
      </div>

      <div className="page-body">
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon purple"><ShoppingBag /></div>
            <div>
              <div className="stat-value">{stats?.total_orders ?? '—'}</div>
              <div className="stat-label">Total Pedidos</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon green"><DollarSign /></div>
            <div>
              <div className="stat-value">{formatCurrency(stats?.total_revenue)}</div>
              <div className="stat-label">Ingresos Totales</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon blue"><Users /></div>
            <div>
              <div className="stat-value">{stats?.total_customers ?? '—'}</div>
              <div className="stat-label">Mayoristas</div>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon orange"><Clock /></div>
            <div>
              <div className="stat-value">{stats?.pending_orders ?? '—'}</div>
              <div className="stat-label">Pedidos Pendientes</div>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3>Pedidos Recientes</h3>
            <a href="/pedidos" style={{ fontSize: '13px', color: 'var(--accent)' }}>Ver todos →</a>
          </div>
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Mayorista</th>
                  <th>Empresa</th>
                  <th>Total</th>
                  <th>Estado</th>
                  <th>Fecha</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.length === 0 && (
                  <tr><td colSpan="6" style={{ textAlign: 'center', padding: '32px', color: 'var(--text-2)' }}>Sin pedidos aún</td></tr>
                )}
                {recentOrders.map(order => (
                  <tr key={order.id}>
                    <td style={{ fontWeight: 600 }}>#{order.id}</td>
                    <td>{order.wholesaler_name}</td>
                    <td style={{ color: 'var(--text-2)' }}>{order.company_name || '—'}</td>
                    <td style={{ fontWeight: 600 }}>{formatCurrency(order.total)}</td>
                    <td><span className={`badge badge-${order.status}`}>{STATUS_LABELS[order.status] || order.status}</span></td>
                    <td style={{ color: 'var(--text-2)' }}>{new Date(order.created_at).toLocaleDateString('es-AR')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </>
  );
}
