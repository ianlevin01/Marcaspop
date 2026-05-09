import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Package } from 'lucide-react';
import api from '../utils/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const STATUS_LABELS = {
  pending: 'Pendiente de confirmación',
  confirmed: 'Confirmado',
  shipped: 'En camino',
  delivered: 'Entregado',
  cancelled: 'Cancelado',
};

const STATUS_COLORS = {
  pending: '#D97706',
  confirmed: '#2563EB',
  shipped: '#7C3AED',
  delivered: '#059669',
  cancelled: '#6B7280',
};

function fmt(n) {
  return '$' + Number(n || 0).toLocaleString('es-AR', { minimumFractionDigits: 0 });
}

export default function MyOrdersPage() {
  const { isLoggedIn } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!isLoggedIn) return;
    api.get('/orders/my-orders').then(r => setOrders(r.data.orders || [])).finally(() => setLoading(false));
  }, [isLoggedIn]);

  if (!isLoggedIn) {
    return (
      <div className="page-with-nav" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 20px' }}>
        <div style={{ textAlign: 'center' }}>
          <Lock size={48} style={{ margin: '0 auto 16px', color: 'var(--text-2)' }} />
          <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 10 }}>Iniciá sesión</h2>
          <Link to="/login" className="btn btn-primary" style={{ marginTop: 16 }}>Iniciar sesión</Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-with-nav" style={{ padding: '48px 0 80px' }}>
      <div className="container-sm">
        <h1 style={{ fontSize: 32, fontWeight: 900, letterSpacing: '-0.8px', marginBottom: 32 }}>Mis pedidos</h1>

        {loading ? (
          <div className="loading-spinner">Cargando pedidos...</div>
        ) : orders.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '64px 0' }}>
            <Package size={64} style={{ margin: '0 auto 16px', color: 'var(--text-3)' }} />
            <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8 }}>Sin pedidos todavía</h3>
            <p style={{ color: 'var(--text-2)' }}>Cuando hagas tu primer pedido, lo verás acá</p>
            <Link to="/" className="btn btn-primary" style={{ marginTop: 20 }}>Explorar marcas</Link>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {orders.map(order => (
              <div key={order.id} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '20px 24px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 17 }}>Pedido #{order.id}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-2)', marginTop: 3 }}>
                      {new Date(order.created_at).toLocaleDateString('es-AR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                    </div>
                  </div>
                  <div>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '5px 12px', borderRadius: 100, fontSize: 13, fontWeight: 600, background: `${STATUS_COLORS[order.status]}18`, color: STATUS_COLORS[order.status] }}>
                      {STATUS_LABELS[order.status] || order.status}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 12, borderTop: '1px solid var(--border)' }}>
                  <span style={{ fontSize: 14, color: 'var(--text-2)' }}>
                    {order.notes && `"${order.notes.slice(0, 60)}${order.notes.length > 60 ? '...' : ''}"`}
                  </span>
                  <span style={{ fontSize: 22, fontWeight: 900, letterSpacing: '-0.5px' }}>{fmt(order.total)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
