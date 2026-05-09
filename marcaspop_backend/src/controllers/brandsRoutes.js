import { Router } from 'express';
import path from 'path';
import { BrandRepository } from '../repositories/BrandRepository.js';
import { requireAuth, requireAdmin } from '../middlewares/auth.js';
import { upload } from '../middlewares/upload.js';

const router = Router();

// Públicas
router.get('/', (req, res) => {
  const brands = BrandRepository.findAll();
  res.json(brands);
});

router.get('/:slug', (req, res) => {
  const brand = BrandRepository.findBySlug(req.params.slug);
  if (!brand) return res.status(404).json({ error: 'Marca no encontrada' });
  res.json(brand);
});

// Admin: crear marca
router.post('/', requireAuth, requireAdmin, upload.single('logo'), (req, res) => {
  const { name, slug, description, color, banner_type } = req.body;
  if (!name || !slug) return res.status(400).json({ error: 'Nombre y slug requeridos' });

  const logo_url = req.file ? `/uploads/${req.file.filename}` : null;
  const brand = BrandRepository.create({ name, slug, description: description || null, logo_url, banner_url: null, banner_type: banner_type || 'image', color: color || '#C4973A' });
  res.status(201).json(brand);
});

// Admin o brand_manager propio: actualizar marca
router.put('/:id', requireAuth, upload.single('logo'), (req, res) => {
  const id = parseInt(req.params.id);
  const brand = BrandRepository.findById(id);
  if (!brand) return res.status(404).json({ error: 'Marca no encontrada' });

  if (req.user.role !== 'admin' && req.user.brand_id !== id) {
    return res.status(403).json({ error: 'Sin permiso' });
  }

  const updates = {};
  const allowed = ['name', 'slug', 'description', 'color', 'banner_type', 'active'];
  for (const key of allowed) {
    if (req.body[key] !== undefined) updates[key] = req.body[key];
  }
  if (req.file) updates.logo_url = `/uploads/${req.file.filename}`;

  const updated = BrandRepository.update(id, updates);
  res.json(updated);
});

// Subir banner (imagen o video)
router.post('/:id/banner', requireAuth, upload.single('banner'), (req, res) => {
  const id = parseInt(req.params.id);
  const brand = BrandRepository.findById(id);
  if (!brand) return res.status(404).json({ error: 'Marca no encontrada' });

  if (req.user.role !== 'admin' && req.user.brand_id !== id) {
    return res.status(403).json({ error: 'Sin permiso' });
  }
  if (!req.file) return res.status(400).json({ error: 'Archivo requerido' });

  const ext = path.extname(req.file.originalname).toLowerCase();
  const isVideo = ['.mp4', '.mov', '.webm'].includes(ext);
  const banner_url = `/uploads/${req.file.filename}`;
  const banner_type = isVideo ? 'video' : 'image';

  const updated = BrandRepository.update(id, { banner_url, banner_type });
  res.json(updated);
});

// Agregar imagen de showcase
router.post('/:id/images', requireAuth, upload.single('image'), (req, res) => {
  const id = parseInt(req.params.id);
  if (req.user.role !== 'admin' && req.user.brand_id !== id) {
    return res.status(403).json({ error: 'Sin permiso' });
  }
  if (!req.file) return res.status(400).json({ error: 'Imagen requerida' });
  const result = BrandRepository.addImage(id, `/uploads/${req.file.filename}`, parseInt(req.body.sort_order) || 0);
  res.status(201).json({ id: result.lastInsertRowid });
});

router.delete('/:id/images/:imageId', requireAuth, (req, res) => {
  const id = parseInt(req.params.id);
  if (req.user.role !== 'admin' && req.user.brand_id !== id) {
    return res.status(403).json({ error: 'Sin permiso' });
  }
  BrandRepository.deleteImage(parseInt(req.params.imageId));
  res.json({ ok: true });
});

router.delete('/:id', requireAuth, requireAdmin, (req, res) => {
  BrandRepository.delete(parseInt(req.params.id));
  res.json({ ok: true });
});

export default router;
