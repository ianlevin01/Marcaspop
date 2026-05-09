import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import api, { imgUrl } from '../utils/api.js';

export default function BrandsPage() {
  const [brands, setBrands] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/brands').then(r => setBrands(r.data)).finally(() => setLoading(false));
  }, []);

  return (
    <div className="page-with-nav" style={{ padding: '120px 0 80px' }}>
      <div className="container">
        <div style={{ marginBottom: 56 }}>
          <div className="eyebrow">Catálogo</div>
          <h1 className="section-title" style={{ marginBottom: 14 }}>Todas las marcas</h1>
          <p className="section-subtitle">Explorá el catálogo completo de cada marca y pedí al por mayor</p>
        </div>

        {loading ? (
          <div className="loading-spinner">Cargando marcas...</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(360px, 1fr))', gap: 24 }}>
            {brands.map((brand, idx) => {
              const logo = imgUrl(brand.logo_url);
              return (
                <Link key={brand.id} to={`/marcas/${brand.slug}`} className="brand-card" style={{ width: '100%', minWidth: 0, textDecoration: 'none' }}>
                  <div className="brand-card-image" style={{ height: 360 }}>
                    {logo ? (
                      <img src={logo} alt={brand.name} />
                    ) : (
                      <div className="brand-card-image-fallback" style={{ background: brand.color || '#1a1a1a' }}>
                        {brand.name[0]}
                      </div>
                    )}
                    <div className="brand-card-overlay">
                      <div className="brand-card-eyebrow">Marca {String(idx + 1).padStart(2, '0')}</div>
                      <div className="brand-card-name">{brand.name}</div>
                    </div>
                  </div>
                  <div className="brand-card-body">
                    {brand.description && <div className="brand-card-description">{brand.description}</div>}
                    <div className="brand-card-footer">
                      {brand.featured_products?.length > 0 ? (
                        <div className="brand-mini-products">
                          {brand.featured_products.slice(0, 4).map((p, i) => {
                            const pImg = imgUrl(p.image_url);
                            return pImg ? (
                              <img key={i} src={pImg} alt={p.name} className="mini-product-thumb" />
                            ) : (
                              <div key={i} className="mini-product-thumb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>📦</div>
                            );
                          })}
                        </div>
                      ) : <span style={{ fontSize: 12, color: 'var(--text-3)' }}>Catálogo disponible</span>}
                      <span className="brand-card-cta">Ver catálogo <ArrowUpRight size={14} /></span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>

      <footer className="footer" style={{ marginTop: 100 }}>
        <div className="container">
          <div className="footer-logo">Marcas<span>Pop</span></div>
          <div className="footer-bottom"><p>© {new Date().getFullYear()} MarcasPop.</p></div>
        </div>
      </footer>
    </div>
  );
}
