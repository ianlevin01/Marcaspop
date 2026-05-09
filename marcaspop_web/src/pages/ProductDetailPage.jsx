import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, ShoppingCart, TrendingUp, Package, ChevronLeft, ChevronRight } from 'lucide-react';
import api, { imgUrl } from '../utils/api.js';
import { useCart } from '../context/CartContext.jsx';

const API_BASE = 'http://localhost:3001';

function fmt(n) {
  return '$' + Number(n).toLocaleString('es-AR', { minimumFractionDigits: 0 });
}

function resolveVideo(url) {
  if (!url) return null;
  if (url.startsWith('http')) return url;
  return `${API_BASE}${url}`;
}

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addItem } = useCart();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedImg, setSelectedImg] = useState(0);
  const [added, setAdded] = useState(false);

  useEffect(() => {
    setLoading(true);
    setSelectedImg(0);
    api.get(`/products/${id}`).then(r => setProduct(r.data)).finally(() => setLoading(false));
  }, [id]);

  function handleAddToCart() {
    addItem(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  }

  if (loading) {
    return (
      <div className="page-with-nav" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' }}>
        <div className="loading-spinner">Cargando producto...</div>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="page-with-nav" style={{ padding: '80px 24px', textAlign: 'center' }}>
        <h2>Producto no encontrado</h2>
        <Link to="/" className="btn btn-outline" style={{ marginTop: 16 }}>Volver al inicio</Link>
      </div>
    );
  }

  const videoSrc = resolveVideo(product.presentation_video_url);
  const heroImg = imgUrl(product.images?.[0]?.image_url);
  const allImages = product.images || [];

  return (
    <div className="page-with-nav">
      {/* Hero: video or image */}
      <div className="product-detail-hero">
        {videoSrc ? (
          <video
            key={videoSrc}
            src={videoSrc}
            autoPlay
            muted
            loop
            playsInline
            className="product-detail-hero-media"
          />
        ) : heroImg ? (
          <img src={heroImg} alt={product.name} className="product-detail-hero-media" />
        ) : (
          <div className="product-detail-hero-fallback">
            <Package size={80} />
          </div>
        )}
        <div className="product-detail-hero-overlay">
          <div className="container">
            <Link to={`/marcas/${product.brand_slug}`} className="product-detail-back-link">
              <ArrowLeft size={14} /> Volver a {product.brand_name}
            </Link>
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="container product-detail-layout">

        {/* Left column: gallery + description */}
        <div className="product-detail-main">

          {/* Gallery */}
          {allImages.length > 1 && (
            <div className="product-gallery">
              <div className="product-gallery-main-wrap">
                <img
                  src={imgUrl(allImages[selectedImg]?.image_url)}
                  alt={product.name}
                  className="product-gallery-main"
                />
                {selectedImg > 0 && (
                  <button className="gallery-nav gallery-nav-prev" onClick={() => setSelectedImg(i => i - 1)}>
                    <ChevronLeft size={18} />
                  </button>
                )}
                {selectedImg < allImages.length - 1 && (
                  <button className="gallery-nav gallery-nav-next" onClick={() => setSelectedImg(i => i + 1)}>
                    <ChevronRight size={18} />
                  </button>
                )}
              </div>
              <div className="product-gallery-thumbs">
                {allImages.map((img, i) => (
                  <button
                    key={img.id}
                    className={`gallery-thumb-btn ${i === selectedImg ? 'active' : ''}`}
                    onClick={() => setSelectedImg(i)}
                  >
                    <img src={imgUrl(img.image_url)} alt="" />
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Description */}
          {product.description && (
            <div className="product-detail-desc-section">
              <h2 className="product-detail-section-title">Descripción</h2>
              <div
                className="product-detail-desc"
                dangerouslySetInnerHTML={{ __html: product.description }}
              />
            </div>
          )}
        </div>

        {/* Right column: info + buy */}
        <aside className="product-detail-sidebar">
          <div className="product-detail-card">
            <Link to={`/marcas/${product.brand_slug}`} className="product-detail-brand-link">
              {product.brand_name}
            </Link>

            <h1 className="product-detail-name">{product.name}</h1>

            {product.category && (
              <div className="product-detail-category-badge">{product.category}</div>
            )}

            {product.purchase_count > 0 && (
              <div className="product-purchase-badge">
                <TrendingUp size={13} />
                {product.purchase_count} bultos vendidos
              </div>
            )}

            <div className="product-detail-price-block">
              <div className="product-detail-price-main">
                <span className="product-detail-price-amount">{fmt(product.price_per_unit)}</span>
                <span className="product-detail-price-unit-label"> / unidad</span>
              </div>
              <div className="product-detail-bundle-spec">
                Bulto de <strong>{product.quantity_per_bundle}</strong> unidades
              </div>
              <div className="product-detail-bundle-total">
                <span>Total por bulto</span>
                <strong>{fmt(product.bundle_price || product.price_per_unit * product.quantity_per_bundle)}</strong>
              </div>
            </div>

            {product.stock > 0 ? (
              <div className="product-detail-stock in-stock">
                ✓ Stock disponible ({product.stock} unidades)
              </div>
            ) : (
              <div className="product-detail-stock out-of-stock">✕ Sin stock</div>
            )}

            <button
              className={`product-detail-add-btn ${added ? 'added' : ''}`}
              onClick={handleAddToCart}
              disabled={added}
            >
              <ShoppingCart size={18} />
              {added ? '¡Bulto agregado!' : 'Agregar bulto al carrito'}
            </button>

            <Link to={`/marcas/${product.brand_slug}`} className="product-detail-see-more">
              Ver más productos de {product.brand_name} →
            </Link>
          </div>
        </aside>
      </div>

      {/* Footer */}
      <footer className="footer" style={{ marginTop: 80 }}>
        <div className="container">
          <div className="footer-logo">Marcas<span>Pop</span></div>
          <div className="footer-bottom"><p>© {new Date().getFullYear()} MarcasPop.</p></div>
        </div>
      </footer>
    </div>
  );
}
