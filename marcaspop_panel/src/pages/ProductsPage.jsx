import { useState, useEffect, useRef } from 'react';
import { Plus, Pencil, Trash2, Star, StarOff, Upload, Search, Film, ImageIcon, Link2 } from 'lucide-react';
import api from '../utils/api.js';
import { useAuth } from '../utils/useAuth.jsx';

const API_URL = 'http://localhost:3001';

const EMPTY = {
  name: '',
  description: '',
  price_per_unit: '',
  quantity_per_bundle: '',
  stock: '',
  category: '',
  featured: false,
  presentation_video_url: '',
};

function fullUrl(url) {
  if (!url) return null;
  return url.startsWith('http') ? url : `${API_URL}${url}`;
}

export default function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [uploadingImages, setUploadingImages] = useState(false);
  const [uploadingVideo, setUploadingVideo] = useState(false);
  const [descPreview, setDescPreview] = useState(false);
  const { user } = useAuth();
  const descRef = useRef(null);
  const videoRef = useRef(null);

  const brandId = user?.brand_id;

  async function load() {
    setLoading(true);
    try {
      const { data } = await api.get('/products/admin/my-products', { params: brandId ? { brand_id: brandId } : {} });
      setProducts(data);
      // Keep the open edit modal in sync with fresh server data
      setModal(prev => {
        if (!prev || prev === 'create') return prev;
        const fresh = data.find(p => p.id === prev.id);
        return fresh ?? prev;
      });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, []);

  function openCreate() {
    setForm(EMPTY);
    setError('');
    setDescPreview(false);
    setModal('create');
  }

  function openEdit(p) {
    setForm({
      name: p.name,
      description: p.description || '',
      price_per_unit: p.price_per_unit,
      quantity_per_bundle: p.quantity_per_bundle,
      stock: p.stock,
      category: p.category || '',
      featured: p.featured === 1,
      presentation_video_url: p.presentation_video_url || '',
    });
    setError('');
    setDescPreview(false);
    setModal(p);
  }

  function insertIntoDesc(tag) {
    const ta = descRef.current;
    if (!ta) {
      setForm(f => ({ ...f, description: f.description + tag }));
      return;
    }
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const newVal = form.description.substring(0, start) + tag + form.description.substring(end);
    setForm(f => ({ ...f, description: newVal }));
    setTimeout(() => {
      ta.focus();
      ta.setSelectionRange(start + tag.length, start + tag.length);
    }, 0);
  }

  function handleInsertGif() {
    const url = prompt('URL de la imagen o GIF:');
    if (!url?.trim()) return;
    insertIntoDesc(`<img src="${url.trim()}" class="desc-img" />`);
  }

  function handleInsertLink() {
    const url = prompt('URL del enlace:');
    const text = prompt('Texto del enlace:') || url;
    if (!url?.trim()) return;
    insertIntoDesc(`<a href="${url.trim()}" target="_blank">${text}</a>`);
  }

  function applyFormat(tag) {
    const ta = descRef.current;
    if (!ta) return;
    const start = ta.selectionStart;
    const end = ta.selectionEnd;
    const sel = form.description.substring(start, end);
    const open = `<${tag}>`;
    const close = `</${tag}>`;
    insertIntoDesc(sel ? `${open}${sel}${close}` : `${open}${close}`);
  }

  async function handleSave() {
    if (!form.name || !form.price_per_unit || !form.quantity_per_bundle) {
      setError('Nombre, precio y unidades por bulto son requeridos');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const payload = {
        ...form,
        price_per_unit: parseFloat(form.price_per_unit),
        quantity_per_bundle: parseInt(form.quantity_per_bundle),
        stock: parseInt(form.stock) || 0,
        featured: form.featured ? 1 : 0,
        brand_id: brandId,
        presentation_video_url: form.presentation_video_url || null,
      };
      if (modal === 'create') {
        await api.post('/products', payload);
      } else {
        await api.put(`/products/${modal.id}`, payload);
      }
      setModal(null);
      load();
    } catch (err) {
      setError(err.response?.data?.error || 'Error al guardar');
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id) {
    if (!confirm('¿Eliminar este producto?')) return;
    await api.delete(`/products/${id}`);
    load();
  }

  async function handleToggleFeatured(id) {
    await api.post(`/products/${id}/featured`);
    load();
  }

  // Refresh a single product in both the table and the open modal (no loading spinner)
  async function refreshProduct(productId) {
    const { data } = await api.get(`/products/${productId}`);
    setProducts(prev => prev.map(p => p.id === productId ? { ...p, images: data.images } : p));
    setModal(prev => prev && prev.id === productId ? { ...prev, images: data.images } : prev);
  }

  async function handleImages(productId, files) {
    if (!files.length) return;
    setUploadingImages(true);
    try {
      const formData = new FormData();
      Array.from(files).forEach(f => formData.append('images', f));
      await api.post(`/products/${productId}/images`, formData, { headers: { 'Content-Type': 'multipart/form-data' } });
      await refreshProduct(productId);
    } finally {
      setUploadingImages(false);
    }
  }

  async function handleDeleteImage(productId, imageId) {
    await api.delete(`/products/${productId}/images/${imageId}`);
    await refreshProduct(productId);
  }

  async function handleVideoUpload(e) {
    const file = e.target.files?.[0];
    if (!file || modal === 'create') return;
    setUploadingVideo(true);
    try {
      const fd = new FormData();
      fd.append('video', file);
      const { data } = await api.post(`/products/${modal.id}/video`, fd, { headers: { 'Content-Type': 'multipart/form-data' } });
      setForm(f => ({ ...f, presentation_video_url: data.presentation_video_url || '' }));
      load();
    } finally {
      setUploadingVideo(false);
    }
  }

  const filtered = products.filter(p =>
    !search || p.name.toLowerCase().includes(search.toLowerCase()) || (p.category || '').toLowerCase().includes(search.toLowerCase())
  );

  return (
    <>
      <div className="page-header">
        <div>
          <h2>Productos</h2>
          <p>{products.length} productos en tu catálogo</p>
        </div>
        <button className="btn btn-primary" onClick={openCreate}><Plus size={15} /> Nuevo Producto</button>
      </div>

      <div className="page-body">
        <div className="filters-bar">
          <div className="search-bar" style={{ flex: '1', maxWidth: '360px' }}>
            <Search />
            <input
              placeholder="Buscar productos..."
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
          </div>
        </div>

        <div className="card">
          <div className="table-wrapper">
            {loading ? (
              <div className="loading">Cargando productos...</div>
            ) : (
              <table>
                <thead>
                  <tr><th>Producto</th><th>Categoría</th><th>Precio u.</th><th>u/bulto</th><th>Bulto</th><th>Stock</th><th>Video</th><th>Dest.</th><th></th></tr>
                </thead>
                <tbody>
                  {filtered.length === 0 && (
                    <tr><td colSpan="9" style={{ textAlign: 'center', padding: '40px', color: 'var(--text-2)' }}>Sin productos</td></tr>
                  )}
                  {filtered.map(p => (
                    <tr key={p.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          {p.images?.[0]?.image_url ? (
                            <img
                              src={fullUrl(p.images[0].image_url)}
                              className="product-img-sm"
                              alt=""
                            />
                          ) : (
                            <div className="product-img-sm" style={{ background: 'var(--surface-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '18px' }}>📦</div>
                          )}
                          <div>
                            <div style={{ fontWeight: 600 }}>{p.name}</div>
                            <div style={{ fontSize: '11px', color: 'var(--text-2)', marginTop: '2px' }}>
                              {p.images?.length || 0} fotos ·{' '}
                              <label style={{ cursor: 'pointer', color: 'var(--accent)' }}>
                                + Fotos
                                <input type="file" multiple accept="image/*,image/gif" style={{ display: 'none' }} onChange={e => handleImages(p.id, e.target.files)} />
                              </label>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-2)' }}>{p.category || '—'}</td>
                      <td style={{ fontWeight: 600 }}>${Number(p.price_per_unit).toLocaleString('es-AR')}</td>
                      <td>{p.quantity_per_bundle} u.</td>
                      <td style={{ fontWeight: 700, color: 'var(--accent)' }}>${Number(p.bundle_price).toLocaleString('es-AR')}</td>
                      <td><span className={`badge ${p.stock > 0 ? 'badge-active' : 'badge-inactive'}`}>{p.stock} u.</span></td>
                      <td>
                        {p.presentation_video_url
                          ? <span className="badge badge-confirmed" title={p.presentation_video_url}><Film size={12} /></span>
                          : <span style={{ color: 'var(--text-2)', fontSize: 11 }}>—</span>
                        }
                      </td>
                      <td>
                        <button
                          className={`btn btn-sm ${p.featured ? 'btn-success' : 'btn-secondary'}`}
                          onClick={() => handleToggleFeatured(p.id)}
                        >
                          {p.featured ? <Star size={13} /> : <StarOff size={13} />}
                        </button>
                      </td>
                      <td>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button className="btn btn-secondary btn-sm btn-icon" onClick={() => openEdit(p)}><Pencil size={13} /></button>
                          <button className="btn btn-danger btn-sm btn-icon" onClick={() => handleDelete(p.id)}><Trash2 size={13} /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>

      {modal && (
        <div className="modal-overlay" onClick={() => setModal(null)}>
          <div className="modal" style={{ maxWidth: 680 }} onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h3>{modal === 'create' ? 'Nuevo Producto' : `Editar: ${modal.name}`}</h3>
              <button className="btn btn-secondary btn-sm" onClick={() => setModal(null)}>✕</button>
            </div>
            <div className="modal-body">
              {error && (
                <div style={{ background: 'var(--danger-light)', color: 'var(--danger)', padding: '10px', borderRadius: '6px', fontSize: '13px', marginBottom: 12 }}>
                  {error}
                </div>
              )}

              {/* Basic fields */}
              <div className="form-group">
                <label className="form-label">Nombre del producto *</label>
                <input className="form-input" value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))} placeholder="Ej: Arroz Largo Fino 1kg" />
              </div>

              {/* Rich Description */}
              <div className="form-group">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <label className="form-label" style={{ margin: 0 }}>Descripción</label>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '3px 8px', fontSize: 11 }} onClick={() => applyFormat('b')}><strong>B</strong></button>
                    <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '3px 8px', fontSize: 11 }} onClick={() => applyFormat('em')}><em>I</em></button>
                    <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '3px 8px', fontSize: 11, gap: 4 }} onClick={handleInsertGif}>
                      <ImageIcon size={11} /> GIF/Img
                    </button>
                    <button type="button" className="btn btn-secondary btn-sm" style={{ padding: '3px 8px', fontSize: 11, gap: 4 }} onClick={handleInsertLink}>
                      <Link2 size={11} /> Enlace
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${descPreview ? 'btn-primary' : 'btn-secondary'}`}
                      style={{ padding: '3px 8px', fontSize: 11 }}
                      onClick={() => setDescPreview(v => !v)}
                    >
                      {descPreview ? 'Editar' : 'Vista previa'}
                    </button>
                  </div>
                </div>
                {descPreview ? (
                  <div
                    style={{ minHeight: 120, padding: '10px 12px', border: '1px solid var(--border)', borderRadius: 8, background: 'var(--surface-2)', fontSize: 13, lineHeight: 1.7 }}
                    dangerouslySetInnerHTML={{ __html: form.description || '<span style="color:var(--text-2)">Sin descripción</span>' }}
                  />
                ) : (
                  <textarea
                    ref={descRef}
                    className="form-textarea"
                    value={form.description}
                    onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Descripción del producto. Podés usar HTML: <b>negrita</b>, <em>cursiva</em>, <img src='url' /> para imágenes y GIFs..."
                    style={{ minHeight: '120px', fontFamily: 'monospace', fontSize: 12 }}
                  />
                )}
                <p style={{ fontSize: 11, color: 'var(--text-2)', marginTop: 4 }}>Admite HTML. Usá los botones para insertar formato, GIFs e imágenes.</p>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Precio por unidad ($) *</label>
                  <input className="form-input" type="number" min="0" step="0.01" value={form.price_per_unit} onChange={e => setForm(f => ({ ...f, price_per_unit: e.target.value }))} placeholder="850" />
                </div>
                <div className="form-group">
                  <label className="form-label">Unidades por bulto *</label>
                  <input className="form-input" type="number" min="1" value={form.quantity_per_bundle} onChange={e => setForm(f => ({ ...f, quantity_per_bundle: e.target.value }))} placeholder="12" />
                </div>
              </div>

              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Stock</label>
                  <input className="form-input" type="number" min="0" value={form.stock} onChange={e => setForm(f => ({ ...f, stock: e.target.value }))} placeholder="0" />
                </div>
                <div className="form-group">
                  <label className="form-label">Categoría</label>
                  <input className="form-input" value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))} placeholder="Ej: Alimentos secos" />
                </div>
              </div>

              {form.price_per_unit && form.quantity_per_bundle && (
                <div style={{ background: 'var(--accent-light)', color: 'var(--accent)', padding: '10px 14px', borderRadius: '8px', fontSize: '13px', fontWeight: 600, marginBottom: 12 }}>
                  Precio por bulto: ${(parseFloat(form.price_per_unit || 0) * parseInt(form.quantity_per_bundle || 0)).toLocaleString('es-AR')}
                </div>
              )}

              {/* Video de presentación */}
              <div className="form-group">
                <label className="form-label" style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Film size={13} /> Video de presentación
                </label>
                <div style={{ display: 'flex', gap: 8 }}>
                  <input
                    className="form-input"
                    placeholder="URL del video (YouTube, Vimeo, o ruta /uploads/...)"
                    value={form.presentation_video_url}
                    onChange={e => setForm(f => ({ ...f, presentation_video_url: e.target.value }))}
                    style={{ flex: 1 }}
                  />
                  {modal !== 'create' && (
                    <label className={`btn btn-secondary btn-sm ${uploadingVideo ? 'btn-loading' : ''}`} style={{ cursor: 'pointer', whiteSpace: 'nowrap' }}>
                      <Upload size={13} /> {uploadingVideo ? 'Subiendo...' : 'Subir archivo'}
                      <input
                        ref={videoRef}
                        type="file"
                        accept="video/mp4,video/webm,video/mov,video/quicktime"
                        style={{ display: 'none' }}
                        onChange={handleVideoUpload}
                      />
                    </label>
                  )}
                </div>
                {form.presentation_video_url && (
                  <p style={{ fontSize: 11, color: 'var(--text-2)', marginTop: 4 }}>
                    Video configurado: <code style={{ background: 'var(--surface-2)', padding: '1px 4px', borderRadius: 3 }}>{form.presentation_video_url}</code>
                  </p>
                )}
                {modal === 'create' && (
                  <p style={{ fontSize: 11, color: 'var(--text-2)', marginTop: 4 }}>Para subir un archivo de video, primero guardá el producto y luego editalo.</p>
                )}
              </div>

              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px', marginBottom: 12 }}>
                <input type="checkbox" checked={form.featured} onChange={e => setForm(f => ({ ...f, featured: e.target.checked }))} />
                Marcar como producto destacado (aparece en la home)
              </label>

              {/* Imágenes actuales (solo en edición) */}
              {modal !== 'create' && modal.images?.length > 0 && (
                <div>
                  <div className="form-label" style={{ marginBottom: '8px', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <ImageIcon size={13} /> Galería de imágenes
                  </div>
                  <div className="image-upload-grid">
                    {modal.images.map(img => (
                      <div key={img.id} className="image-thumb-wrap">
                        <img
                          src={fullUrl(img.image_url)}
                          className="image-thumb"
                          alt=""
                        />
                        <button className="image-thumb-delete" onClick={() => handleDeleteImage(modal.id, img.id)}>✕</button>
                      </div>
                    ))}
                  </div>
                  <label className="btn btn-secondary btn-sm" style={{ cursor: 'pointer', display: 'inline-flex', marginTop: 8, gap: 6 }}>
                    <Upload size={13} /> Agregar imágenes/GIFs
                    <input type="file" multiple accept="image/*,image/gif" style={{ display: 'none' }} onChange={e => handleImages(modal.id, e.target.files)} />
                  </label>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setModal(null)}>Cancelar</button>
              <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
                {saving ? 'Guardando...' : 'Guardar producto'}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
