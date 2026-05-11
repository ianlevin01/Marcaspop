import { useState, useEffect, useRef } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, TrendingUp, Shield, Truck, Sparkles } from 'lucide-react';
import api from '../utils/api.js';
import BrandCarousel from '../components/brands/BrandCarousel.jsx';
import ProductCard from '../components/products/ProductCard.jsx';

// How many frames to preload. More = smoother scrubbing, more memory.
// 80 frames ≈ every ~100ms for a 8s video. Very smooth at normal scroll speed.
const FRAME_COUNT = 80;
// Cap frame dimensions so memory stays reasonable (~50–120 MB depending on source)
const MAX_DIM = 1280;

export default function HomePage() {
  const [brands, setBrands] = useState([]);
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  const videoRef  = useRef(null); // mobile autoplay fallback
  const canvasRef = useRef(null); // desktop: shows preloaded frames
  const heroRef   = useRef(null);
  const fillRef   = useRef(null);

  useEffect(() => {
    Promise.all([
      api.get('/brands'),
      api.get('/products?featured=1&limit=8'),
    ]).then(([b, p]) => {
      setBrands(b.data);
      setFeatured(p.data.products || []);
    }).finally(() => setLoading(false));
  }, []);

  // Scroll reveal: observe elements after data loads so products grid is in DOM
  useEffect(() => {
    if (loading) return;
    const els = document.querySelectorAll(
      '.brands-section, .reveal, .reveal-left, .reveal-scale, .stagger-reveal'
    );
    const obs = new IntersectionObserver(
      entries => entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
      }),
      { threshold: 0.12 }
    );
    els.forEach(el => obs.observe(el));
    return () => obs.disconnect();
  }, [loading]);

  useEffect(() => {
    const hero   = heroRef.current;
    const canvas = canvasRef.current;
    if (!hero || !canvas) return;

    const isMobile      = window.matchMedia('(max-width: 768px)').matches;
    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ── Mobile / reduced-motion: plain autoplay video ─────────────────
    if (isMobile || prefersReduced) {
      const video = videoRef.current;
      if (video) {
        canvas.style.display = 'none';
        video.style.display  = 'block';
        Object.assign(video, { muted: true, loop: true, autoplay: true });
        video.play().catch(() => {});
      }
      return;
    }

    // ── Desktop: canvas + preloaded ImageBitmap frames ────────────────
    const ctx    = canvas.getContext('2d');
    const frames = [];        // ImageBitmap[]
    let ready    = false;     // all frames loaded
    let heroTop  = 0;
    let scrollH  = 1;
    let lastSY   = -1;
    let rafId;

    function layout() {
      heroTop  = hero.offsetTop;
      scrollH  = Math.max(1, hero.offsetHeight - window.innerHeight);
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    layout();

    // Draw a frame with object-fit:cover semantics
    function paint(idx) {
      const bmp = frames[Math.max(0, Math.min(frames.length - 1, idx))];
      if (!bmp) return;
      const cw = canvas.width, ch = canvas.height;
      const sc = Math.max(cw / bmp.width, ch / bmp.height);
      ctx.drawImage(bmp, (cw - bmp.width * sc) / 2, (ch - bmp.height * sc) / 2, bmp.width * sc, bmp.height * sc);
    }

    // rAF loop — runs every ~16 ms, reads window.scrollY directly.
    // Because we draw from a preloaded ImageBitmap, ctx.drawImage is
    // synchronous & instant: no seek latency, no async frame decoding.
    function loop() {
      if (ready) {
        const sy = window.scrollY;
        if (sy !== lastSY) {
          lastSY = sy;
          const p = Math.max(0, Math.min(1, (sy - heroTop) / scrollH));
          paint(Math.round(p * (frames.length - 1)));
          if (fillRef.current) fillRef.current.style.width = (p * 100) + '%';
        }
      }
      rafId = requestAnimationFrame(loop);
    }
    rafId = requestAnimationFrame(loop);

    // Resize: recalculate layout + redraw current frame
    function onResize() {
      layout();
      if (ready) {
        const p = Math.max(0, Math.min(1, (window.scrollY - heroTop) / scrollH));
        paint(Math.round(p * (frames.length - 1)));
      }
    }
    window.addEventListener('resize', onResize, { passive: true });

    // ── Frame extraction ─────────────────────────────────────────────
    // Creates a temporary hidden <video>, seeks through it frame-by-frame,
    // draws each frame to an offscreen canvas, converts to ImageBitmap.
    // ImageBitmap lives in GPU-accessible memory and draws instantly.
    async function extract() {
      const vid = document.createElement('video');
      vid.src       = '/hero.mp4';
      vid.muted     = true;
      vid.preload   = 'auto';

      await new Promise((ok, fail) => {
        vid.addEventListener('loadedmetadata', ok, { once: true });
        vid.addEventListener('error', fail, { once: true });
        vid.load();
      });

      const dur = vid.duration;
      const vw  = vid.videoWidth  || 1280;
      const vh  = vid.videoHeight || 720;
      const sc  = Math.min(1, MAX_DIM / Math.max(vw, vh));
      const fw  = Math.round(vw * sc);
      const fh  = Math.round(vh * sc);

      const off  = document.createElement('canvas');
      off.width  = fw;
      off.height = fh;
      const octx = off.getContext('2d');

      for (let i = 0; i < FRAME_COUNT; i++) {
        vid.currentTime = (i / (FRAME_COUNT - 1)) * dur;
        await new Promise(r => vid.addEventListener('seeked', r, { once: true }));
        octx.drawImage(vid, 0, 0, fw, fh);
        frames.push(await createImageBitmap(off));

        // Show the very first frame as soon as it's decoded (~50–200 ms)
        if (i === 0) {
          paint(0);
          canvas.style.opacity     = '1';
          canvas.style.transition  = 'opacity 0.5s';
        }
      }

      ready = true; // rAF loop now serves smooth frames
    }

    extract().catch(() => {
      // Fallback: if extraction fails, use the video element with currentTime
      const video = videoRef.current;
      if (!video) return;
      canvas.style.display = 'none';
      video.style.display  = 'block';
      video.pause();
      video.currentTime = 0;
      let vReady = false;
      video.addEventListener('loadedmetadata', () => { vReady = true; });
      video.load();
      // Override the rAF loop to scrub the video instead
      cancelAnimationFrame(rafId);
      function fallbackLoop() {
        if (vReady && video.duration) {
          const sy = window.scrollY;
          if (sy !== lastSY) {
            lastSY = sy;
            const p = Math.max(0, Math.min(1, (sy - heroTop) / scrollH));
            video.currentTime = p * video.duration;
            if (fillRef.current) fillRef.current.style.width = (p * 100) + '%';
          }
        }
        rafId = requestAnimationFrame(fallbackLoop);
      }
      rafId = requestAnimationFrame(fallbackLoop);
    });

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
      frames.forEach(f => f.close?.());
    };
  }, []);

  return (
    <>
      {/* ── SCROLL VIDEO HERO ─────────────────────────────────────── */}
      <section className="scroll-video-hero" ref={heroRef}>
        <div className="scroll-video-sticky">

          {/* Mobile fallback */}
          <video
            ref={videoRef}
            src="/hero.mp4"
            playsInline
            muted
            className="scroll-video-el"
            style={{ display: 'none' }}
          />

          {/* Desktop: canvas renders preloaded frames — drawing is instant */}
          <canvas
            ref={canvasRef}
            className="scroll-video-canvas"
            style={{ opacity: 0, background: '#08080C' }}
          />

          {/* Overlay content */}
          <div className="scroll-video-overlay">
            <div className="hero-content" style={{ paddingTop: 0 }}>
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
          </div>

          {/* Progress bar */}
          <div className="scroll-video-progress-bar">
            <div className="scroll-video-progress-fill" ref={fillRef} />
          </div>

          {/* Scroll hint */}
          <div className="scroll-video-hint">
            <span>Scroll</span>
            <svg width="14" height="22" viewBox="0 0 14 22" fill="none">
              <rect x="1" y="1" width="12" height="20" rx="6" stroke="currentColor" strokeWidth="1.5"/>
              <circle cx="7" cy="6" r="2" fill="currentColor" className="scroll-dot" />
            </svg>
          </div>
        </div>
      </section>

      {/* ── BRAND CAROUSEL ───────────────────────────────────────── */}
      {!loading && brands.length > 0 && (
        <div className="brands-section">
          <BrandCarousel brands={brands} />
        </div>
      )}

      {/* ── PRODUCTOS DESTACADOS ──────────────────────────────────── */}
      <section className="featured-section">
        <div className="container">
          <div className="featured-header reveal-left">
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
            <div className="products-grid stagger-reveal">
              {featured.map(p => <ProductCard key={p.id} product={p} />)}
            </div>
          )}
        </div>
      </section>

      {/* ── FEATURES ─────────────────────────────────────────────── */}
      <section className="section">
        <div className="container">
          <div style={{ textAlign: 'center', marginBottom: 64, maxWidth: 600, margin: '0 auto 64px' }} className="reveal">
            <div className="eyebrow">Por qué nosotros</div>
            <h2 className="section-title">Hecho para el comercio<br />mayorista moderno</h2>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 20 }} className="stagger-reveal">
            {[
              { icon: TrendingUp, title: 'Precios mayoristas', desc: 'Accedé a precios por bulto directamente desde las marcas, sin márgenes extras.' },
              { icon: Shield,     title: 'Marcas verificadas', desc: 'Solo trabajamos con distribuidoras y marcas con trayectoria comprobada.' },
              { icon: Truck,      title: 'Catálogo completo',  desc: 'Encontrá todo lo que necesitás en un solo lugar: alimentos, indumentaria, limpieza y más.' },
              { icon: Sparkles,   title: 'Fácil de usar',      desc: 'Explorá marcas, armá tu pedido y confirmalo en minutos. Sin complicaciones.' },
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

      {/* ── CTA ──────────────────────────────────────────────────── */}
      <section className="cta-section reveal-scale">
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

      {/* ── FOOTER ───────────────────────────────────────────────── */}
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
