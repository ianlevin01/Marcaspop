import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, ArrowUpRight } from 'lucide-react';
import { imgUrl } from '../../utils/api.js';

const CARD_WIDTH = 420 + 24; // card + gap
const TRANSITION_MS = 550;
const AUTO_INTERVAL = 3500;
const RESUME_AFTER = 8000;

export default function BrandCarousel({ brands }) {
  // idx can go from 0 to brands.length (brands.length = clone of first card)
  const [idx, setIdx] = useState(0);
  const [animated, setAnimated] = useState(true);
  const [isPaused, setIsPaused] = useState(false);
  const trackRef = useRef(null);
  const resumeTimer = useRef(null);
  const jumpTimer = useRef(null);

  const N = brands.length;
  // Clone first card at the end so the wrap-around transition is seamless
  const extended = N > 1 ? [...brands, brands[0]] : brands;
  // Real index for dots/counter (when idx=N we're showing the clone of card 0)
  const realIdx = idx >= N ? 0 : idx;

  function pauseTemporarily() {
    setIsPaused(true);
    clearTimeout(resumeTimer.current);
    resumeTimer.current = setTimeout(() => setIsPaused(false), RESUME_AFTER);
  }

  function prev() {
    setIdx(i => Math.max(0, i - 1));
    setAnimated(true);
    pauseTemporarily();
  }

  function next() {
    setIdx(i => (i < N ? i + 1 : N));
    setAnimated(true);
    pauseTemporarily();
  }

  function jumpTo(i) {
    setIdx(i);
    setAnimated(true);
    pauseTemporarily();
  }

  // When we land on the clone (idx === N), silently snap back to idx=0 after the transition
  useEffect(() => {
    if (idx !== N || N <= 1) return;
    clearTimeout(jumpTimer.current);
    jumpTimer.current = setTimeout(() => {
      setAnimated(false);
      setIdx(0);
    }, TRANSITION_MS + 30);
    return () => clearTimeout(jumpTimer.current);
  }, [idx, N]);

  // Re-enable animation one frame after the silent snap (so the snap is invisible)
  useEffect(() => {
    if (animated) return;
    const id = requestAnimationFrame(() =>
      requestAnimationFrame(() => setAnimated(true))
    );
    return () => cancelAnimationFrame(id);
  }, [animated]);

  // Auto-rotation: just increment idx (it can reach N, which triggers the snap-back)
  useEffect(() => {
    if (isPaused || N <= 1) return;
    const interval = setInterval(() => {
      setIdx(i => (i >= N ? N : i + 1));
    }, AUTO_INTERVAL);
    return () => clearInterval(interval);
  }, [isPaused, N]);

  // Apply transform + transition together
  useEffect(() => {
    if (!trackRef.current) return;
    trackRef.current.style.transition = animated
      ? `transform ${TRANSITION_MS}ms cubic-bezier(0.4, 0, 0.2, 1)`
      : 'none';
    trackRef.current.style.transform = `translateX(-${idx * CARD_WIDTH}px)`;
  }, [idx, animated]);

  useEffect(() => () => {
    clearTimeout(resumeTimer.current);
    clearTimeout(jumpTimer.current);
  }, []);

  if (!brands.length) return null;

  return (
    <div
      className="carousel-wrapper"
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
    >
      <div className="carousel-viewport">
        <div className="carousel-track" ref={trackRef}>
          {extended.map((brand, i) => (
            <BrandCard key={`${brand.id}-${i}`} brand={brand} index={i < N ? i : 0} />
          ))}
        </div>
      </div>

      <div className="carousel-controls container">
        <div className="carousel-controls-left">
          <span style={{ color: 'var(--text)', fontWeight: 700, fontSize: 16 }}>{String(realIdx + 1).padStart(2, '0')}</span>
          <span style={{ color: 'var(--text-4)', margin: '0 8px' }}>/</span>
          <span>{String(N).padStart(2, '0')}</span>
          <div className="carousel-progress">
            {brands.map((_, i) => (
              <button
                key={i}
                className={`progress-bar ${i === realIdx ? 'active' : ''}`}
                onClick={() => jumpTo(i)}
                aria-label={`Ir a marca ${i + 1}`}
              />
            ))}
          </div>
        </div>

        <div className="carousel-controls-right">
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

function BrandCard({ brand, index }) {
  const logo = imgUrl(brand.logo_url);

  return (
    <Link to={`/marcas/${brand.slug}`} className="brand-card">
      <div className="brand-card-image">
        {logo ? (
          <img src={logo} alt={brand.name} loading="lazy" />
        ) : (
          <div className="brand-card-image-fallback" style={{ background: brand.color || '#1a1a1a' }}>
            {brand.name[0]}
          </div>
        )}

        <div className="brand-card-overlay">
          <div className="brand-card-eyebrow">
            Marca {String(index + 1).padStart(2, '0')}
          </div>
          <div className="brand-card-name">{brand.name}</div>
        </div>
      </div>

      <div className="brand-card-body">
        {brand.description && (
          <div className="brand-card-description">{brand.description}</div>
        )}

        <div className="brand-card-footer">
          {brand.featured_products?.length > 0 ? (
            <div className="brand-mini-products">
              {brand.featured_products.slice(0, 4).map((p, i) => {
                const pImg = imgUrl(p.image_url);
                return pImg ? (
                  <img key={i} src={pImg} alt={p.name} className="mini-product-thumb" loading="lazy" title={p.name} />
                ) : (
                  <div key={i} className="mini-product-thumb" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18 }}>📦</div>
                );
              })}
            </div>
          ) : (
            <span style={{ fontSize: 12, color: 'var(--text-3)' }}>Catálogo disponible</span>
          )}

          <span className="brand-card-cta">
            Ver catálogo <ArrowUpRight size={14} />
          </span>
        </div>
      </div>
    </Link>
  );
}
