import { Router } from 'express';
import db from '../database/db.js';
import { OrderRepository } from '../repositories/OrderRepository.js';
import { ProductRepository } from '../repositories/ProductRepository.js';
import { requireAuth, requireWholesaler } from '../middlewares/auth.js';

const router = Router();

// Mayoristas: ver mis pedidos
router.get('/my-orders', requireWholesaler, (req, res) => {
  const { page, status } = req.query;
  const result = OrderRepository.findAll({
    wholesalerId: req.wholesaler.id,
    status: status || undefined,
    page: page ? parseInt(page) : 1,
  });
  res.json(result);
});

// Mayoristas: hacer pedido
router.post('/', requireWholesaler, (req, res) => {
  const { items, notes } = req.body;
  if (!items || !Array.isArray(items) || items.length === 0) {
    return res.status(400).json({ error: 'Items requeridos' });
  }

  const placeOrder = db.transaction(() => {
    let total = 0;
    const resolvedItems = [];

    for (const item of items) {
      const product = ProductRepository.findById(item.product_id);
      if (!product || !product.active) {
        throw new Error(`Producto ${item.product_id} no disponible`);
      }
      const qty = parseInt(item.quantity_bundles);
      if (qty < 1) throw new Error('Cantidad inválida');

      const subtotal = qty * product.quantity_per_bundle * product.price_per_unit;
      total += subtotal;

      resolvedItems.push({
        product_id: product.id,
        brand_id: product.brand_id,
        quantity_bundles: qty,
        price_per_unit: product.price_per_unit,
        quantity_per_bundle: product.quantity_per_bundle,
        subtotal,
      });
    }

    const orderId = OrderRepository.create(req.wholesaler.id, total, notes);
    for (const item of resolvedItems) {
      OrderRepository.addItem(orderId, item);
    }
    return OrderRepository.findById(orderId);
  });

  try {
    const order = placeOrder();
    res.status(201).json(order);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
});

// Panel: listar pedidos de mi marca
router.get('/admin', requireAuth, (req, res) => {
  const { page, status } = req.query;
  const brandId = req.user.role === 'admin' ? parseInt(req.query.brand_id) || undefined : req.user.brand_id;
  const result = OrderRepository.findAll({
    brandId,
    status: status || undefined,
    page: page ? parseInt(page) : 1,
  });
  res.json(result);
});

// Panel: ver detalle de pedido
router.get('/admin/:id', requireAuth, (req, res) => {
  const order = OrderRepository.findById(parseInt(req.params.id));
  if (!order) return res.status(404).json({ error: 'Pedido no encontrado' });

  if (req.user.role !== 'admin') {
    const belongsToBrand = order.items.some(i => i.brand_id === req.user.brand_id);
    if (!belongsToBrand) return res.status(403).json({ error: 'Sin permiso' });
  }
  res.json(order);
});

// Panel: actualizar estado
router.put('/admin/:id/status', requireAuth, (req, res) => {
  const { status } = req.body;
  const validStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
  if (!validStatuses.includes(status)) {
    return res.status(400).json({ error: 'Estado inválido' });
  }
  const order = OrderRepository.updateStatus(parseInt(req.params.id), status);
  res.json(order);
});

// Panel: estadísticas
router.get('/admin/stats/summary', requireAuth, (req, res) => {
  const brandId = req.user.role === 'admin' ? undefined : req.user.brand_id;
  const stats = OrderRepository.stats(brandId);
  res.json(stats);
});

export default router;
