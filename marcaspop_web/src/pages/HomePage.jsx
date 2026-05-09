import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, Shield, Truck, Sparkles } from 'lucide-react';
import api from '../utils/api.js';
import BrandCarousel from '../components/brands/BrandCarousel.jsx';
import ProductCard from '../components/products/ProductCard.jsx';

export default function HomePage() {
  const [brands, setBrands] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get('/brands'),
      api.get('/products?featured=1&limit=8'),
    ]).then(([brandsRes, productsRes]) => {
      setBrands(brandsRes.data);
      setFeatured(productsRes.data.products || []);
    }).finally(() => setLoading(false));
  }, []);

  return (
    <>
      {/* HERO + CAROUSEL integrados */}
      <section className="hero-wrap">
        <div className="hero-content">
          <div className="hero-eyebrow">
            <Sparkles size={12} />
            Plataforma mayorista premium
          </div>

          <h1 className="hero-title">
            Marcas<span className="accent">Pop</span>
          </h1>

          <p className="hero-subtitle">
            La plataforma mayorista de las mejores marcas de la región.
            Comprá por bulto, precios directos, sin intermediarios.
          </p>

          <div className="hero-actions">
            <Link to="/marcas" className="btn btn-accent btn-lg">
              Explorar marcas <ArrowRight size={18} />
            </Link>
            <Link to="/registro" className="btn btn-outline btn-lg">
              Registrarse gratis
            </Link>
          </div>
        </div>

        {/* Carousel directamente debajo del título */}
        {!loading && brands.length > 0 && (
          <div className="brands-section">
            <BrandCarousel brands={brands} />
          </div>
        )}
      </section>

      {/* PRODUCTOS DESTACADOS */}
      <section className="featured-section">
        <div className="container">
          <div className="featured-header">
            <div>
              <div className="eyebrow">Más vendidos</div>
              <h2 className="section-title">Productos<br />destacados</h2>
              <p className="section-subtitle">Los más pedidos por los mayoristas esta semana</p>
            </div>
            <Link to="/marcas" className="btn btn-outline">
              Ver todo el catálogo <ArrowRight size={15} />
            </Link>
          </div>

          {loading ? (
            <div className="loading-spinner">Cargando productos...</div>
          ) : (
            <div className="products-grid">
              {featured.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* FEATURES */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 64, maxWidth: 600, margin: '0 auto 64px' }}>
            <div className="eyebrow">Por qué nosotros</div>
            <h2 className="section-title">Hecho para el comercio<br />mayorista moderno</h2>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }}>
            {[
              { icon: TrendingUp, title: 'Precios mayoristas', desc: 'Accedé a precios por bulto directamente desde las marcas, sin márgenes extras.' },
              { icon: Shield, title: 'Marcas verificadas', desc: 'Solo trabajamos con distribuidoras y marcas con trayectoria comprobada.' },
              { icon: Truck, title: 'Catálogo completo', desc: 'Encontrá todo lo que necesitás en un solo lugar: alimentos, indumentaria, limpieza y más.' },
              { icon: Sparkles, title: 'Fácil de usar', desc: 'Explorá marcas, armá tu pedido y confirmalo en minutos. Sin complicaciones.' },
            ].map(({ icon: Icon, title, desc }) => (
              <div key={title} className="feature-card">
                <div className="feature-icon"><Icon /></div>
                <h3 style={{ fontSize: 18, fontWeight: 700, marginBottom: 10, letterSpacing: '-0.3px' }}>{title}</h3>
                <p style={{ fontSize: 14.5, color: 'var(--text-2)', lineHeight: 1.6 }}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="cta-section">
        <div className="container">
          <h2>¿Sos mayorista?</h2>
          <p>Registrate gratis y empezá a comprar al por mayor hoy mismo. Tu cuenta se activa en menos de 24 horas.</p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/registro" className="btn btn-accent btn-lg">
              Crear cuenta gratis <ArrowRight size={18} />
            </Link>
            <Link to="/login" className="btn btn-outline btn-lg">
              Ya tengo cuenta
            </Link>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container">
          <div className="footer-logo">Marcas<span>Pop</span></div>
          <div className="footer-tagline">La plataforma mayorista de tu región</div>
          <div className="footer-bottom">
            <p>© {new Date().getFullYear()} MarcasPop. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </>
  );
}
