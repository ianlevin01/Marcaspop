import { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Search, SlidersHorizontal, ChevronLeft, ChevronRight, ArrowLeft } from 'lucide-react';
import api, { API_BASE, imgUrl } from '../utils/api.js';
import ProductCard from '../components/products/ProductCard.jsx';

const SORTS = [
  { value: 'name', label: 'Nombre A-Z' },
  { value: 'price_asc', label: 'Precio: menor a mayor' },
  { value: 'price_desc', label: 'Precio: mayor a menor' },
  { value: 'newest', label: 'Más recientes' },
];

export default function BrandPage() {
  const { slug } = useParams();
  const [brand, setBrand] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [search, setSearch] = useState('');
  const [searchInput, setSearchInput] = useState('');
  const [category, setCategory] = useState('');
  const [sort, setSort] = useState('name');
  const [loading, setLoading] = useState(true);
  const [brandLoading, setBrandLoading] = useState(true);

  useEffect(() => {
    api.get(`/brands/${slug}`).then(r => {
      setBrand(r.data);
      return api.get(`/products/categories?brand_id=${r.data.id}`);
    }).then(r => setCategories(r.data)).finally(() => setBrandLoading(false));
  }, [slug]);

  const loadProducts = useCallback(() => {
    if (!brand) return;
    setLoading(true);
    const params = new URLSearchParams({ brand_id: brand.id, page, sort });
    if (category) params.set('category', category);
    if (search) params.set('search', search);
    api.get(`/products?${params}`).then(r => {
      setProducts(r.data.products || []);
      setTotal(r.data.total || 0);
      setPages(r.data.pages || 1);
    }).finally(() => setLoading(false));
  }, [brand, page, category, search, sort]);

  useEffect(() => { loadProducts(); }, [loadProducts]);

  function handleSearch(e) {
    e.preventDefault();
    setSearch(searchInput);
    setPage(1);
  }

  function handleCategory(cat) {
    setCategory(cat);
    setPage(1);
  }

  if (brandLoading) {
    return <div className="page-with-nav loading-spinner">Cargando marca...</div>;
  }

  if (!brand) {
    return (
      <div className="page-with-nav" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2>Marca no encontrada</h2>
        <Link to="/" className="btn btn-primary" style={{ marginTop: 16 }}>Volver al inicio</Link>
      </div>
    );
  }

  const bannerSrc = imgUrl(brand.banner_url);
  const isVideo = brand.banner_type === 'video';

  return (
    <div className="page-with-nav">
      {/* BANNER */}
      <div className="brand-banner">
        {bannerSrc ? (
          isVideo
            ? <video src={bannerSrc} autoPlay muted loop playsInline />
            : <img src={bannerSrc} alt={brand.name} />
        ) : (
          <div style={{ width: '100%', height: '100%', background: `linear-gradient(135deg, ${brand.color || '#1a1a1a'} 0%, #08080C 100%)` }} />
        )}
        <div className="brand-banner-overlay">
          <div className="container">
            <div className="brand-banner-info">
              <Link to="/" style={{ color: 'rgba(255,255,255,0.55)', fontSize: 13, display: 'inline-flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
                <ArrowLeft size={14} /> Volver al inicio
              </Link>
              <div className="brand-banner-eyebrow">Catálogo de marca</div>
              <div className="brand-banner-name">{brand.name}</div>
              {brand.description && <div className="brand-banner-desc">{brand.description}</div>}
            </div>
          </div>
        </div>
      </div>

      {/* CATALOG */}
      <div className="container">
        <div className="catalog-layout">
          {/* SIDEBAR FILTERS */}
          <aside className="catalog-filters">
            <div>
              <div className="filter-title">Buscar</div>
              <form onSubmit={handleSearch}>
                <div className="search-input-wrap">
                  <Search />
                  <input
                    value={searchInput}
                    onChange={e => setSearchInput(e.target.value)}
                    placeholder="Buscar productos..."
                  />
                </div>
              </form>
            </div>

            {categories.length > 0 && (
              <div>
                <div className="filter-title">Categorías</div>
                <div className="filter-categories">
                  <button
                    className={`filter-cat-btn ${!category ? 'active' : ''}`}
                    onClick={() => handleCategory('')}
                  >
                    Todas las categorías
                  </button>
                  {categories.map(cat => (
                    <button
                      key={cat}
                      className={`filter-cat-btn ${category === cat ? 'active' : ''}`}
                      onClick={() => handleCategory(cat)}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <div className="filter-sort">
              <div className="filter-title">Ordenar por</div>
              <select value={sort} onChange={e => { setSort(e.target.value); setPage(1); }}>
                {SORTS.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
          </aside>

          {/* PRODUCTS */}
          <div className="catalog-main">
            <div className="catalog-toolbar">
              <span className="catalog-count">
                {loading ? 'Buscando...' : `${total} producto${total !== 1 ? 's' : ''}`}
              </span>
              {(search || category) && (
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => { setSearch(''); setSearchInput(''); setCategory(''); setPage(1); }}
                >
                  Limpiar filtros ✕
                </button>
              )}
            </div>

            {loading ? (
              <div className="loading-spinner" style={{ paddingTop: 48 }}>Cargando productos...</div>
            ) : products.length === 0 ? (
              <div className="empty-state">
                <h3>Sin productos</h3>
                <p>No se encontraron productos con los filtros seleccionados</p>
              </div>
            ) : (
              <>
                <div className="products-grid">
                  {products.map(p => <ProductCard key={p.id} product={p} />)}
                </div>

                {pages > 1 && (
                  <div className="pagination">
                    <button className="page-btn" onClick={() => setPage(p => p - 1)} disabled={page === 1}>
                      <ChevronLeft size={16} />
                    </button>
                    {Array.from({ length: Math.min(pages, 8) }, (_, i) => i + 1).map(p => (
                      <button key={p} className={`page-btn ${p === page ? 'active' : ''}`} onClick={() => setPage(p)}>{p}</button>
                    ))}
                    <button className="page-btn" onClick={() => setPage(p => p + 1)} disabled={page >= pages}>
                      <ChevronRight size={16} />
                    </button>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      </div>

      {/* FOOTER */}
      <footer className="footer">
        <div className="container">
          <div className="footer-logo">Marcas<span>Pop</span></div>
          <div className="footer-bottom"><p>© {new Date().getFullYear()} MarcasPop.</p></div>
        </div>
      </footer>
    </div>
  );
}
