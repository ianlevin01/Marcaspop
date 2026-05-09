import db from '../database/db.js';

export const WholesalerRepository = {
  findByEmail(email) {
    return db.prepare(`SELECT * FROM wholesalers WHERE email = ?`).get(email);
  },

  findById(id) {
    return db.prepare(`SELECT * FROM wholesalers WHERE id = ?`).get(id);
  },

  create(data) {
    const result = db.prepare(`
      INSERT INTO wholesalers (name, email, password_hash, phone, company_name)
      VALUES (@name, @email, @password_hash, @phone, @company_name)
    `).run(data);
    return this.findById(result.lastInsertRowid);
  },

  approve(id) {
    db.prepare(`UPDATE wholesalers SET approved = 1 WHERE id = ?`).run(id);
    return this.findById(id);
  },

  findAll() {
    return db.prepare(`SELECT * FROM wholesalers ORDER BY created_at DESC`).all();
  },

  findWithStats(brandId) {
    if (brandId) {
      return db.prepare(`
        SELECT w.id, w.name, w.email, w.company_name, w.phone, w.approved, w.created_at,
          COUNT(DISTINCT o.id) as order_count,
          COALESCE(SUM(oi.subtotal), 0) as total_spent,
          MAX(o.created_at) as last_order_at
        FROM wholesalers w
        JOIN orders o ON o.wholesaler_id = w.id
        JOIN order_items oi ON oi.order_id = o.id AND oi.brand_id = ?
        GROUP BY w.id
        ORDER BY last_order_at DESC
      `).all(brandId);
    }
    return db.prepare(`
      SELECT w.id, w.name, w.email, w.company_name, w.phone, w.approved, w.created_at,
        COUNT(DISTINCT o.id) as order_count,
        COALESCE(SUM(o.total), 0) as total_spent,
        MAX(o.created_at) as last_order_at
      FROM wholesalers w
      LEFT JOIN orders o ON o.wholesaler_id = w.id
      GROUP BY w.id
      ORDER BY COALESCE(last_order_at, '1970') DESC
    `).all();
  },
};
