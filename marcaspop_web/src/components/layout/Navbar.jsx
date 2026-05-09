import { Link, useNavigate } from 'react-router-dom';
import { ShoppingCart, User, LogOut, Package } from 'lucide-react';
import { useCart } from '../../context/CartContext.jsx';
import { useAuth } from '../../context/AuthContext.jsx';

export default function Navbar({ onCartOpen }) {
  const { count } = useCart();
  const { wholesaler, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/');
  }

  return (
    <nav className="navbar">
      <div className="container navbar-inner">
        <Link to="/" className="navbar-logo">
          Marcas<span>Pop</span>
        </Link>

        <div className="navbar-links">
          <Link to="/" className="navbar-link">Inicio</Link>
          <Link to="/marcas" className="navbar-link">Marcas</Link>
        </div>

        <div className="navbar-actions">
          {wholesaler ? (
            <>
              <Link to="/mis-pedidos" className="btn btn-ghost btn-sm" style={{ gap: 6 }}>
                <Package size={15} />
                Mis Pedidos
              </Link>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, color: 'var(--text-2)' }}>
                <User size={15} />
                {wholesaler.name}
              </div>
              <button className="btn btn-ghost btn-sm" onClick={handleLogout} title="Cerrar sesión">
                <LogOut size={15} />
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-ghost btn-sm">Iniciar sesión</Link>
              <Link to="/registro" className="btn btn-primary btn-sm">Registrarse</Link>
            </>
          )}

          <button className="cart-btn" onClick={onCartOpen} aria-label="Carrito">
            <ShoppingCart />
            {count > 0 && <span className="cart-count">{count}</span>}
          </button>
        </div>
      </div>
    </nav>
  );
}
