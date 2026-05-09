import db from '../database/db.js';

export const OrderRepository = {
  create(wholesalerId, total, notes) {
    const result = db.prepare(`
      INSERT INTO orders (wholesaler_id, total, notes) VALUES (?, ?, ?)
    `).run(wholesalerId, total, notes || null);
    return result.lastInsertRowid;
  },

  addItem(orderId, item) {
    db.prepare(`
      INSERT INTO order_items (order_id, product_id, brand_id, quantity_bundles, price_per_unit, quantity_per_bundle, subtotal)
      VALUES (@order_id, @product_id, @brand_id, @quantity_bundles, @price_per_unit, @quantity_per_bundle, @subtotal)
    `).run({ order_id: orderId, ...item });
  },

  findById(id) {
    const order = db.prepare(`
      SELECT o.*, w.name as wholesaler_name, w.email as wholesaler_email, w.company_name
      FROM orders o
      JOIN wholesalers w ON w.id = o.wholesaler_id
      WHERE o.id = ?
    `).get(id);
    if (!order) return null;

    order.items = db.prepare(`
      SELECT oi.*, p.name as product_name,
        (SELECT pi.image_url FROM product_images pi WHERE pi.product_id = oi.product_id ORDER BY pi.sort_order LIMIT 1) as product_image,
        b.name as brand_name
      FROM order_items oi
      JOIN products p ON p.id = oi.product_id
      JOIN brands b ON b.id = oi.brand_id
      WHERE oi.order_id = ?
    `).all(id);

    return order;
  },

  findAll({ brandId, wholesalerId, status, page = 1, limit = 20 } = {}) {
    const conditions = [];
    const params = [];

    if (wholesalerId) { conditions.push('o.wholesaler_id = ?'); params.push(wholesalerId); }
    if (status) { conditions.push('o.status = ?'); params.push(status); }

    let brandJoin = '';
    if (brandId) {
      brandJoin = 'JOIN order_items oi ON oi.order_id = o.id';
      conditions.push('oi.brand_id = ?');
      params.push(brandId);
    }

    const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
    const offset = (page - 1) * limit;

    const countRow = db.prepare(`SELECT COUNT(DISTINCT o.id) as count FROM orders o ${brandJoin} ${where}`).get(params);
    const rows = db.prepare(`
      SELECT DISTINCT o.*, w.name as wholesaler_name, w.email as wholesaler_email, w.company_name
      FROM orders o
      JOIN wholesalers w ON w.id = o.wholesaler_id
      ${brandJoin}
      ${where}
      ORDER BY o.created_at DESC
      LIMIT ? OFFSET ?
    `).all([...params, limit, offset]);

    return {
      orders: rows,
      total: countRow.count,
      page,
      pages: Math.ceil(countRow.count / limit),
    };
  },

  updateStatus(id, status) {
    db.prepare(`UPDATE orders SET status = ?, updated_at = datetime('now') WHERE id = ?`).run(status, id);
    return this.findById(id);
  },

  stats(brandId) {
    if (brandId) {
      return db.prepare(`
        SELECT
          COUNT(DISTINCT o.id) as total_orders,
          SUM(oi.subtotal) as total_revenue,
          COUNT(DISTINCT o.wholesaler_id) as total_customers,
          COUNT(DISTINCT CASE WHEN o.status = 'pending' THEN o.id END) as pending_orders
        FROM orders o
        JOIN order_items oi ON oi.order_id = o.id
        WHERE oi.brand_id = ?
      `).get(brandId);
    }
    return db.prepare(`
      SELECT
        COUNT(*) as total_orders,
        SUM(total) as total_revenue,
        COUNT(DISTINCT wholesaler_id) as total_customers,
        COUNT(CASE WHEN status = 'pending' THEN 1 END) as pending_orders
      FROM orders
    `).get();
  },
};
