import { useState, useEffect } from 'react';
import { Star, StarOff } from 'lucide-react';
import api from '../utils/api.js';
import { useAuth } from '../utils/useAuth.jsx';

const API_URL = 'http://localhost:3001';

export default function FeaturedPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();

  async function load() {
    setLoading(true);
    const { data } = await api.get('/products/admin/my-products', { params: user?.brand_id ? { brand_id: user.brand_id } : {} });
    setProducts(data);
    setLoading(false);
  }

  useEffect(() => { load(); }, []);

  async function toggle(id) {
    await api.post(`/products/${id}/featured`);
    setProducts(ps => ps.map(p => p.id === id ? { ...p, featured: p.featured ? 0 : 1 } : p));
  }

  const featured = products.filter(p => p.featured);
  const rest = products.filter(p => !p.featured);

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Productos Destacados</h2>
          <p>Estos productos aparecen en la sección destacados de tu marca en la web</p>
        </div>
      </div>

      <div className="page-body">
        {loading ? (
          <div className="loading">Cargando...</div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                <Star size={16} fill="currentColor" style={{ color: 'var(--warning)' }} />
                <h3 style={{ fontSize: '15px', fontWeight: 600 }}>Destacados ({featured.length})</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {featured.length === 0 && (
                  <div className="card" style={{ padding: '20px', textAlign: 'center', color: 'var(--text-2)' }}>
                    Sin productos destacados. Elegí de la columna derecha.
                  </div>
                )}
                {featured.map(p => (
                  <ProductRow key={p.id} product={p} onToggle={toggle} featured />
                ))}
              </div>
            </div>

            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
                <StarOff size={16} style={{ color: 'var(--text-2)' }} />
                <h3 style={{ fontSize: '15px', fontWeight: 600 }}>Otros productos ({rest.length})</h3>
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                {rest.map(p => (
                  <ProductRow key={p.id} product={p} onToggle={toggle} />
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

function ProductRow({ product: p, onToggle, featured }) {
  const imgUrl = p.images?.[0]?.image_url;
  const fullImgUrl = imgUrl ? (imgUrl.startsWith('http') ? imgUrl : `${API_URL}${imgUrl}`) : null;

  return (
    <div className="card" style={{ padding: '12px 14px', display: 'flex', alignItems: 'center', gap: '12px' }}>
      {fullImgUrl ? (
        <img src={fullImgUrl} style={{ width: 44, height: 44, borderRadius: 8, objectFit: 'cover', border: '1px solid var(--border)' }} alt="" />
      ) : (
        <div style={{ width: 44, height: 44, borderRadius: 8, background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>📦</div>
      )}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontWeight: 600, fontSize: 13, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
        <div style={{ fontSize: 12, color: 'var(--text-2)', marginTop: 2 }}>
          ${Number(p.price_per_unit).toLocaleString('es-AR')} · x{p.quantity_per_bundle} u. · Bulto: ${Number(p.bundle_price).toLocaleString('es-AR')}
        </div>
      </div>
      <button
        className={`btn btn-sm ${featured ? 'btn-danger' : 'btn-success'}`}
        onClick={() => onToggle(p.id)}
      >
        {featured ? <><StarOff size={13} /> Quitar</> : <><Star size={13} /> Destacar</>}
      </button>
    </div>
  );
}
