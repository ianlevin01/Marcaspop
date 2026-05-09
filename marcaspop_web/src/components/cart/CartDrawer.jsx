import { Link } from 'react-router-dom';
import { X, Minus, Plus, Trash2, ShoppingBag } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
import { imgUrl } from '../../utils/api.js';

function formatPrice(n) {
  return '$' + Number(n).toLocaleString('es-AR', { minimumFractionDigits: 0 });
}

export default function CartDrawer({ onClose }) {
  const { items, updateQty, removeItem, total } = useCart();

  return (
    <div className="cart-overlay" onClick={onClose}>
      <div className="cart-drawer" onClick={e => e.stopPropagation()}>
        <div className="cart-header">
          <h3>Tu Carrito</h3>
          <button className="btn btn-ghost btn-sm btn-icon" onClick={onClose} style={{ width: 32, height: 32 }}>
            <X size={18} />
          </button>
        </div>

        <div className="cart-items">
          {items.length === 0 ? (
            <div className="cart-empty">
              <ShoppingBag />
              <p style={{ marginTop: 8, fontWeight: 600, color: 'var(--text)' }}>Tu carrito está vacío</p>
              <p style={{ fontSize: 13, marginTop: 4 }}>Agregá productos para empezar</p>
            </div>
          ) : (
            items.map(item => {
              const subtotal = item.quantity_bundles * item.quantity_per_bundle * item.price_per_unit;
              const pic = imgUrl(item.image_url);
              return (
                <div className="cart-item" key={item.product_id}>
                  {pic
                    ? <img src={pic} alt={item.name} className="cart-item-img" />
                    : <div className="cart-item-img" style={{ background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 24 }}>📦</div>
                  }
                  <div className="cart-item-info">
                    <div className="cart-item-brand">{item.brand_name}</div>
                    <div className="cart-item-name">{item.name}</div>
                    <div className="cart-item-detail">
                      {formatPrice(item.price_per_unit)}/u. · x{item.quantity_per_bundle} u./bulto
                    </div>
                    <div className="cart-item-controls">
                      <button className="qty-btn" onClick={() => updateQty(item.product_id, item.quantity_bundles - 1)}>
                        <Minus size={12} />
                      </button>
                      <span className="qty-display">{item.quantity_bundles}</span>
                      <button className="qty-btn" onClick={() => updateQty(item.product_id, item.quantity_bundles + 1)}>
                        <Plus size={12} />
                      </button>
                      <span style={{ fontSize: 13, color: 'var(--text-2)', marginLeft: 4 }}>bulto{item.quantity_bundles > 1 ? 's' : ''}</span>
                      <span className="cart-item-subtotal" style={{ marginLeft: 'auto' }}>{formatPrice(subtotal)}</span>
                      <button className="cart-remove-btn" onClick={() => removeItem(item.product_id)}>
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-footer">
            <div className="cart-total-row">
              <span className="cart-total-label">Total del pedido</span>
              <span className="cart-total-amount">{formatPrice(total)}</span>
            </div>
            <Link to="/checkout" onClick={onClose} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '13px' }}>
              Confirmar pedido
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
