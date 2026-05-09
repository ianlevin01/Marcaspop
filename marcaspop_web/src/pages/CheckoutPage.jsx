import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CheckCircle, ShoppingBag, Lock } from 'lucide-react';
import api, { imgUrl } from '../utils/api.js';
import { useCart } from '../context/CartContext.jsx';
import { useAuth } from '../context/AuthContext.jsx';

function fmt(n) {
  return '$' + Number(n).toLocaleString('es-AR', { minimumFractionDigits: 0 });
}

export default function CheckoutPage() {
  const { items, total, clear } = useCart();
  const { isLoggedIn } = useAuth();
  const navigate = useNavigate();
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [confirmed, setConfirmed] = useState(null);

  if (!isLoggedIn) {
    return (
      <div className="page-with-nav" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 20px' }}>
        <div style={{ textAlign: 'center', maxWidth: 400 }}>
          <Lock size={48} style={{ margin: '0 auto 16px', color: 'var(--text-2)' }} />
          <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 10 }}>Iniciá sesión para comprar</h2>
          <p style={{ color: 'var(--text-2)', marginBottom: 24 }}>Necesitás una cuenta de mayorista para realizar pedidos.</p>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <Link to="/login" className="btn btn-primary">Iniciar sesión</Link>
            <Link to="/registro" className="btn btn-outline">Registrarse</Link>
          </div>
        </div>
      </div>
    );
  }

  if (items.length === 0 && !confirmed) {
    return (
      <div className="page-with-nav" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 20px' }}>
        <div style={{ textAlign: 'center', maxWidth: 400 }}>
          <ShoppingBag size={48} style={{ margin: '0 auto 16px', color: 'var(--text-2)' }} />
          <h2 style={{ fontSize: 24, fontWeight: 800, marginBottom: 10 }}>Tu carrito está vacío</h2>
          <Link to="/" className="btn btn-primary" style={{ marginTop: 16 }}>Ver productos</Link>
        </div>
      </div>
    );
  }

  if (confirmed) {
    return (
      <div className="page-with-nav" style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '80px 20px' }}>
        <div style={{ textAlign: 'center', maxWidth: 480 }}>
          <CheckCircle size={72} style={{ color: '#16A34A', margin: '0 auto 24px' }} />
          <h2 style={{ fontSize: 32, fontWeight: 900, letterSpacing: '-0.5px', marginBottom: 12 }}>¡Pedido confirmado!</h2>
          <p style={{ color: 'var(--text-2)', fontSize: 16, lineHeight: 1.6 }}>
            Tu pedido #{confirmed.id} fue recibido. Las marcas lo revisarán y te contactarán para coordinar la entrega.
          </p>
          <div style={{ background: 'var(--surface-2)', borderRadius: 'var(--radius-lg)', padding: '20px 24px', margin: '24px 0', textAlign: 'left' }}>
            <div style={{ fontSize: 13, color: 'var(--text-2)', marginBottom: 4 }}>Total del pedido</div>
            <div style={{ fontSize: 28, fontWeight: 800, letterSpacing: '-0.5px' }}>{fmt(confirmed.total)}</div>
          </div>
          <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
            <Link to="/mis-pedidos" className="btn btn-primary">Ver mis pedidos</Link>
            <Link to="/" className="btn btn-outline">Seguir comprando</Link>
          </div>
        </div>
      </div>
    );
  }

  async function handleConfirm() {
    setLoading(true);
    setError('');
    try {
      const { data } = await api.post('/orders', {
        notes,
        items: items.map(i => ({ product_id: i.product_id, quantity_bundles: i.quantity_bundles })),
      });
      clear();
      setConfirmed(data);
    } catch (err) {
      setError(err.response?.data?.error || 'Error al procesar el pedido');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="page-with-nav" style={{ padding: '40px 0 80px' }}>
      <div className="container-sm">
        <h1 style={{ fontSize: 32, fontWeight: 900, letterSpacing: '-0.8px', marginBottom: 32 }}>Confirmar pedido</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 360px', gap: 28, alignItems: 'start' }}>
          {/* Items */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {items.map(item => {
              const pic = imgUrl(item.image_url);
              const subtotal = item.quantity_bundles * item.quantity_per_bundle * item.price_per_unit;
              return (
                <div key={item.product_id} style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-lg)', padding: '16px', display: 'flex', gap: 14 }}>
                  {pic
                    ? <img src={pic} alt={item.name} style={{ width: 64, height: 64, borderRadius: 8, objectFit: 'cover', border: '1px solid var(--border)', flexShrink: 0 }} />
                    : <div style={{ width: 64, height: 64, borderRadius: 8, background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24, flexShrink: 0 }}>📦</div>
                  }
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', color: 'var(--text-3)', letterSpacing: '0.05em' }}>{item.brand_name}</div>
                    <div style={{ fontWeight: 700, fontSize: 15, margin: '3px 0' }}>{item.name}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-2)' }}>
                      {item.quantity_bundles} bulto{item.quantity_bundles > 1 ? 's' : ''} × {item.quantity_per_bundle} u. × {fmt(item.price_per_unit)}
                    </div>
                  </div>
                  <div style={{ fontWeight: 800, fontSize: 16, textAlign: 'right' }}>{fmt(subtotal)}</div>
                </div>
              );
            })}

            <div className="form-group" style={{ marginTop: 8 }}>
              <label className="form-label">Nota para las marcas (opcional)</label>
              <textarea className="form-textarea" value={notes} onChange={e => setNotes(e.target.value)} placeholder="Ej: Preferimos entrega por la tarde, o indicar dirección especial..." style={{ minHeight: 80 }} />
            </div>
          </div>

          {/* Summary */}
          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 'var(--radius-xl)', padding: '24px', position: 'sticky', top: 88 }}>
            <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 20 }}>Resumen</h3>

            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20, fontSize: 14 }}>
              {items.map(item => (
                <div key={item.product_id} style={{ display: 'flex', justifyContent: 'space-between', color: 'var(--text-2)' }}>
                  <span>{item.name} ×{item.quantity_bundles}</span>
                  <span style={{ fontWeight: 600, color: 'var(--text)' }}>{fmt(item.quantity_bundles * item.quantity_per_bundle * item.price_per_unit)}</span>
                </div>
              ))}
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 16, display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <span style={{ fontSize: 15, fontWeight: 600 }}>Total</span>
              <span style={{ fontSize: 26, fontWeight: 900, letterSpacing: '-0.5px' }}>{fmt(total)}</span>
            </div>

            {error && <div className="error-msg" style={{ marginBottom: 14 }}>{error}</div>}

            <button className="btn btn-primary btn-lg" onClick={handleConfirm} disabled={loading} style={{ width: '100%', justifyContent: 'center' }}>
              {loading ? 'Procesando...' : 'Confirmar pedido'}
            </button>

            <p style={{ fontSize: 12, color: 'var(--text-3)', textAlign: 'center', marginTop: 12 }}>
              Al confirmar, las marcas recibirán tu pedido y te contactarán
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
