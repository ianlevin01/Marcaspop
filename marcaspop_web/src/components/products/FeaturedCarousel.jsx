import { useState, useRef, useEffect } from 'react';
import { ChevronLeft, ChevronRight, ShoppingCart, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useCart } from '../../context/CartContext.jsx';
import { imgUrl } from '../../utils/api.js';

const CARD_WIDTH = 340 + 20; // card + gap
const AUTO_INTERVAL = 4000;
const RESUME_AFTER = 9000;

function fmt(n) {
  return '$' + Number(n).toLocaleString('es-AR', { minimumFractionDigits: 0 });
}

export default function FeaturedCarousel({ products }) {
  const [index, setIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const trackRef = useRef(null);
  const resumeTimer = useRef(null);

  const maxIndex = Math.max(0, products.length - 1);

  function pauseTemporarily() {
    setIsPaused(true);
    clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setIsPaused(false), RESUME_AFTER);
  }

  function prev() {
    setIndex(i => i <= 0 ? maxIndex : i - 1);
    pauseTemporarily();
  }

  function next() {
    setIndex(i => i >= maxIndex ? 0 : i + 1);
    pauseTemporarily();
  }

  useEffect(() => {
    if (isPaused || products.length <= 1) return;
    const interval = setInterval(() => {
      setIndex(i => i >= maxIndex ? 0 : i + 1);
    }, AUTO_INTERVAL);
    return () => clearInterval(interval);
  }, [isPaused, maxIndex, products.length]);

  useEffect(() => () => clearTimeout(resumeTimer.current), []);

  useEffect(() => {
    if (trackRef.current) {
      trackRef.current.style.transform = `translateX(-${index * CARD_WIDTH}px)`;
    }
  }, [index]);

  if (!products.length) return null;

  return (
    <div
      className="featured-carousel"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="featured-carousel-viewport">
        <div className="featured-carousel-track" ref={trackRef}>
          {products.map(product => (
            <FeaturedCard key={product.id} product={product} />
          ))}
        </div>
      </div>

      <div className="featured-carousel-controls">
        <div className="featured-progress">
          {products.map((_, i) => (
            <button
              key={i}
              className={`featured-progress-dot ${i === index ? 'active' : ''}`}
              onClick={() => { setIndex(i); pauseTemporarily(); }}
              aria-label={`Ir al producto ${i + 1}`}
            />
          ))}
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <button className="carousel-btn" onClick={prev} aria-label="Anterior">
            <ChevronLeft />
          </button>
          <button className="carousel-btn" onClick={next} aria-label="Siguiente">
            <ChevronRight />
          </button>
        </div>
      </div>
    </div>
  );
}

function FeaturedCard({ product }) {
  const { addItem } = useCart();
  const img = imgUrl(product.images?.[0]?.image_url);

  return (
    <div className="featured-product-card">
      <Link to={`/productos/${product.id}`} className="featured-product-img">
        {img
          ? <img src={img} alt={product.name} loading="lazy" />
          : <div className="featured-product-img-fallback">📦</div>
        }
        {product.presentation_video_url && (
          <div className="product-card-video-badge">▶</div>
        )}
      </Link>
      <div className="featured-product-body">
        <Link to={`/marcas/${product.brand_slug}`} className="featured-product-brand">{product.brand_name}</Link>
        <Link to={`/productos/${product.id}`}>
          <div className="featured-product-name">{product.name}</div>
        </Link>
        {product.category && <div className="featured-product-category">{product.category}</div>}
        <div className="featured-product-price">
          <span className="featured-price-amount">{fmt(product.price_per_unit)}</span>
          <span className="featured-price-label"> / u.</span>
        </div>
        <div className="featured-product-bundle">
          Bulto de {product.quantity_per_bundle} u. — <strong>{fmt(product.price_per_unit * product.quantity_per_bundle)}</strong>
        </div>
        <button
          className="featured-add-cart"
          onClick={() => addItem(product)}
        >
          <ShoppingCart size={14} />
          Agregar bulto
        </button>
      </div>
    </div>
  );
}
