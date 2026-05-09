import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { requireAuth, requireAdmin } from '../middlewares/auth.js';
import { UserRepository } from '../repositories/UserRepository.js';
import { WholesalerRepository } from '../repositories/WholesalerRepository.js';
import { BrandRepository } from '../repositories/BrandRepository.js';
import { OrderRepository } from '../repositories/OrderRepository.js';

const router = Router();

// Crear usuario para una marca
router.post('/users', requireAuth, requireAdmin, async (req, res) => {
  const { name, email, password, brand_id, role } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Campos requeridos' });

  const existing = UserRepository.findByEmail(email);
  if (existing) return res.status(409).json({ error: 'Email ya registrado' });

  const password_hash = await bcrypt.hash(password, 10);
  const user = UserRepository.create({
    name,
    email,
    password_hash,
    brand_id: brand_id ? parseInt(brand_id) : null,
    role: role || 'brand_manager',
  });
  const { password_hash: _, ...safe } = user;
  res.status(201).json(safe);
});

router.get('/users', requireAuth, requireAdmin, (req, res) => {
  const users = UserRepository.findAll();
  res.json(users.map(({ password_hash, ...u }) => u));
});

// Mayoristas
router.get('/wholesalers', requireAuth, requireAdmin, (req, res) => {
  const wholesalers = WholesalerRepository.findAll();
  res.json(wholesalers.map(({ password_hash, ...w }) => w));
});

router.post('/wholesalers/:id/approve', requireAuth, requireAdmin, (req, res) => {
  const wholesaler = WholesalerRepository.approve(parseInt(req.params.id));
  res.json(wholesaler);
});

// Marcas (admin)
router.get('/brands', requireAuth, requireAdmin, (req, res) => {
  res.json(BrandRepository.findAllAdmin());
});

// Clientes (mayoristas con estadísticas de pedidos)
router.get('/clientes', requireAuth, (req, res) => {
  const brandId = req.user.role === 'admin' ? null : req.user.brand_id;
  const clients = WholesalerRepository.findWithStats(brandId);
  res.json(clients);
});

router.get('/clientes/:id/orders', requireAuth, (req, res) => {
  const wholesalerId = parseInt(req.params.id);
  const brandId = req.user.role === 'admin' ? undefined : req.user.brand_id;
  const result = OrderRepository.findAll({ wholesalerId, brandId, limit: 50 });
  res.json(result);
});

// Stats globales
router.get('/stats', requireAuth, requireAdmin, (req, res) => {
  const stats = OrderRepository.stats();
  res.json(stats);
});

export default router;
