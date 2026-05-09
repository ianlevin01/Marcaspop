import { Router } from 'express';
import { ProductRepository } from '../repositories/ProductRepository.js';
import { requireAuth } from '../middlewares/auth.js';
import { upload } from '../middlewares/upload.js';

const router = Router();

// Públicas
router.get('/', (req, res) => {
  const { brand_id, category, search, page, limit, sort, featured } = req.query;
  const result = ProductRepository.findAll({
    brandId: brand_id ? parseInt(brand_id) : undefined,
    category: category || undefined,
    search: search || undefined,
    featured: featured === '1' ? true : undefined,
    page: page ? parseInt(page) : 1,
    limit: limit ? parseInt(limit) : 24,
    sort: sort || 'name',
  });
  res.json(result);
});

router.get('/categories', (req, res) => {
  const categories = ProductRepository.findCategories(req.query.brand_id ? parseInt(req.query.brand_id) : undefined);
  res.json(categories);
});

router.get('/search/vector', (req, res) => {
  const { q, limit } = req.query;
  if (!q) return res.status(400).json({ error: 'Parámetro q requerido' });
  const results = ProductRepository.vectorSearch(q, limit ? parseInt(limit) : 12);
  res.json(results);
});

router.get('/:id', (req, res) => {
  const product = ProductRepository.findById(parseInt(req.params.id));
  if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
  res.json(product);
});

// Rutas de panel (requieren auth)
router.post('/', requireAuth, (req, res) => {
  const { name, description, price_per_unit, quantity_per_bundle, stock, category, featured, presentation_video_url, hero_image_url } = req.body;
  if (!name || !price_per_unit || !quantity_per_bundle) {
    return res.status(400).json({ error: 'Nombre, precio y cantidad por bulto requeridos' });
  }

  const brandId = req.user.role === 'admin' ? parseInt(req.body.brand_id) : req.user.brand_id;
  if (!brandId) return res.status(400).json({ error: 'brand_id requerido' });

  const product = ProductRepository.create({
    brand_id: brandId,
    name,
    description: description || null,
    price_per_unit: parseFloat(price_per_unit),
    quantity_per_bundle: parseInt(quantity_per_bundle),
    stock: parseInt(stock) || 0,
    category: category || null,
    active: 1,
    featured: featured ? 1 : 0,
    presentation_video_url: presentation_video_url || null,
    hero_image_url: hero_image_url || null,
  });
  res.status(201).json(product);
});

router.put('/:id', requireAuth, (req, res) => {
  const id = parseInt(req.params.id);
  const product = ProductRepository.findById(id);
  if (!product) return res.status(404).json({ error: 'Producto no encontrado' });

  if (req.user.role !== 'admin' && req.user.brand_id !== product.brand_id) {
    return res.status(403).json({ error: 'Sin permiso' });
  }

  const updates = {};
  const allowed = ['name', 'description', 'price_per_unit', 'quantity_per_bundle', 'stock', 'category', 'active', 'featured', 'presentation_video_url', 'hero_image_url'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) {
      updates[key] = ['price_per_unit'].includes(key) ? parseFloat(req.body[key])
        : ['quantity_per_bundle', 'stock', 'active', 'featured'].includes(key) ? parseInt(req.body[key])
        : req.body[key];
    }
  }

  const updated = ProductRepository.update(id, updates);
  res.json(updated);
});

router.delete('/:id', requireAuth, (req, res) => {
  const id = parseInt(req.params.id);
  const product = ProductRepository.findById(id);
  if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
  if (req.user.role !== 'admin' && req.user.brand_id !== product.brand_id) {
    return res.status(403).json({ error: 'Sin permiso' });
  }
  ProductRepository.delete(id);
  res.json({ ok: true });
});

router.post('/:id/images', requireAuth, upload.array('images', 10), (req, res) => {
  const id = parseInt(req.params.id);
  const product = ProductRepository.findById(id);
  if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
  if (req.user.role !== 'admin' && req.user.brand_id !== product.brand_id) {
    return res.status(403).json({ error: 'Sin permiso' });
  }
  if (!req.files?.length) return res.status(400).json({ error: 'Imágenes requeridas' });

  const saved = req.files.map((file, i) => {
    ProductRepository.addImage(id, `/uploads/${file.filename}`, i);
    return `/uploads/${file.filename}`;
  });
  res.status(201).json({ images: saved });
});

router.delete('/:id/images/:imageId', requireAuth, (req, res) => {
  const product = ProductRepository.findById(parseInt(req.params.id));
  if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
  if (req.user.role !== 'admin' && req.user.brand_id !== product.brand_id) {
    return res.status(403).json({ error: 'Sin permiso' });
  }
  ProductRepository.deleteImage(parseInt(req.params.imageId));
  res.json({ ok: true });
});

router.post('/:id/video', requireAuth, upload.single('video'), (req, res) => {
  const id = parseInt(req.params.id);
  const product = ProductRepository.findById(id);
  if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
  if (req.user.role !== 'admin' && req.user.brand_id !== product.brand_id) {
    return res.status(403).json({ error: 'Sin permiso' });
  }
  if (!req.file) return res.status(400).json({ error: 'Video requerido' });
  const updated = ProductRepository.update(id, { presentation_video_url: `/uploads/${req.file.filename}` });
  res.json(updated);
});

router.post('/:id/featured', requireAuth, (req, res) => {
  const id = parseInt(req.params.id);
  const product = ProductRepository.findById(id);
  if (!product) return res.status(404).json({ error: 'Producto no encontrado' });
  if (req.user.role !== 'admin' && req.user.brand_id !== product.brand_id) {
    return res.status(403).json({ error: 'Sin permiso' });
  }
  const updated = ProductRepository.toggleFeatured(id);
  res.json(updated);
});

// Listar productos del panel (por marca del usuario)
router.get('/admin/my-products', requireAuth, (req, res) => {
  const brandId = req.user.role === 'admin' ? parseInt(req.query.brand_id) : req.user.brand_id;
  if (!brandId) return res.status(400).json({ error: 'brand_id requerido' });
  const products = ProductRepository.findByBrandAdmin(brandId);
  res.json(products);
});

export default router;
