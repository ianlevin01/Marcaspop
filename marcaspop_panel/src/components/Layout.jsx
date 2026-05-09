import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Package, ShoppingBag, Star, Users, Settings, LogOut, ChevronRight } from 'lucide-react';
import { useAuth } from '../utils/useAuth.jsx';

const NAV = [
  { to: '/', icon: LayoutDashboard, label: 'Dashboard', section: 'Principal' },
  { to: '/pedidos', icon: ShoppingBag, label: 'Pedidos', section: 'Principal' },
  { to: '/clientes', icon: Users, label: 'Clientes', section: 'Principal' },
  { to: '/productos', icon: Package, label: 'Productos', section: 'Catálogo' },
  { to: '/destacados', icon: Star, label: 'Destacados', section: 'Catálogo' },
];

const NAV_ADMIN = [
  { to: '/admin/usuarios', icon: Users, label: 'Usuarios & Marcas', section: 'Administración' },
  { to: '/admin/mayoristas', icon: Users, label: 'Mayoristas', section: 'Administración' },
];

export default function Layout({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const allNav = user?.role === 'admin' ? [...NAV, ...NAV_ADMIN] : NAV;
  const sections = [...new Set(allNav.map(n => n.section))];

  return (
    <div className="layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>MarcasPop</h1>
          <span>Panel de Gestión</span>
        </div>

        <nav className="sidebar-nav">
          {sections.map(section => (
            <div key={section}>
              <div className="nav-section-label">{section}</div>
              {allNav.filter(n => n.section === section).map(({ to, icon: Icon, label }) => (
                <Link
                  key={to}
                  to={to}
                  className={`nav-item ${location.pathname === to ? 'active' : ''}`}
                >
                  <Icon />
                  {label}
                </Link>
              ))}
            </div>
          ))}
        </nav>

        <div className="sidebar-footer">
          <div className="user-info">
            <div className="user-avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div>
            <div>
              <div className="user-name">{user?.name}</div>
              <div className="user-role">{user?.brand_name || (user?.role === 'admin' ? 'Administrador' : '')}</div>
            </div>
            <button className="logout-btn" onClick={handleLogout} title="Cerrar sesión">
              <LogOut size={15} />
            </button>
          </div>
        </div>
      </aside>

      <main className="main-content">
        {children}
      </main>
    </div>
  );
}
