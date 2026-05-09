import db from '../database/db.js';
import { generateEmbedding, serializeEmbedding, deserializeEmbedding, cosineSimilarity } from '../services/EmbeddingService.js';

export const ProductRepository = {
  findAll({ brandId, category, featured, search, page = 1, limit = 24, sort = 'name' } = {}) {
    const conditions = ['p.active = 1'];
    const params = [];

    if (brandId) { conditions.push('p.brand_id = ?'); params.push(brandId); }
    if (category) { conditions.push('p.category = ?'); params.push(category); }
    if (featured === true) { conditions.push('p.featured = 1'); }

    const where = conditions.join(' AND ');
    const offset = (page - 1) * limit;
    const sortMap = {
      name: 'p.name ASC',
      price_asc: 'p.price_per_unit ASC',
      price_desc: 'p.price_per_unit DESC',
      newest: 'p.created_at DESC',
    };
    const orderBy = sortMap[sort] || 'p.name ASC';

    if (search) {
      const searchEscaped = search.replace(/"/g, '""');
      const ftsQuery = `"${searchEscaped}"*`;
      const countRow = db.prepare(`
        SELECT COUNT(*) as count FROM products_fts f
        JOIN products p ON p.id = f.rowid
        WHERE f.products_fts MATCH ? AND ${where}
      `).get([ftsQuery, ...params]);

      const rows = db.prepare(`
        SELECT p.*, b.name as brand_name, b.slug as brand_slug, b.color as brand_color,
          (SELECT json_group_array(json_object('id', pi.id, 'image_url', pi.image_url))
           FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.sort_order) as images_raw
        FROM products_fts f
        JOIN products p ON p.id = f.rowid
        JOIN brands b ON b.id = p.brand_id
        WHERE f.products_fts MATCH ? AND ${where}
        ORDER BY bm25(products_fts)
        LIMIT ? OFFSET ?
      `).all([ftsQuery, ...params, limit, offset]);

      return {
        products: rows.map(parseProduct),
        total: countRow.count,
        page,
        pages: Math.ceil(countRow.count / limit),
      };
    }

    const countRow = db.prepare(`SELECT COUNT(*) as count FROM products p WHERE ${where}`).get(params);
    const rows = db.prepare(`
      SELECT p.*, b.name as brand_name, b.slug as brand_slug, b.color as brand_color,
        (SELECT json_group_array(json_object('id', pi.id, 'image_url', pi.image_url))
         FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.sort_order) as images_raw
      FROM products p
      JOIN brands b ON b.id = p.brand_id
      WHERE ${where}
      ORDER BY ${orderBy}
      LIMIT ? OFFSET ?
    `).all([...params, limit, offset]);

    return {
      products: rows.map(parseProduct),
      total: countRow.count,
      page,
      pages: Math.ceil(countRow.count / limit),
    };
  },

  findById(id) {
    const row = db.prepare(`
      SELECT p.*, b.name as brand_name, b.slug as brand_slug, b.color as brand_color,
        (SELECT COALESCE(SUM(oi.quantity_bundles), 0)
         FROM order_items oi WHERE oi.product_id = p.id) as purchase_count
      FROM products p
      JOIN brands b ON b.id = p.brand_id
      WHERE p.id = ?
    `).get(id);
    if (!row) return null;
    row.images = db.prepare(`SELECT * FROM product_images WHERE product_id = ? ORDER BY sort_order`).all(id);
    row.bundle_price = row.price_per_unit * row.quantity_per_bundle;
    return row;
  },

  findCategories(brandId) {
    const q = brandId
      ? `SELECT DISTINCT category FROM products WHERE brand_id = ? AND active = 1 AND category IS NOT NULL ORDER BY category`
      : `SELECT DISTINCT category FROM products WHERE active = 1 AND category IS NOT NULL ORDER BY category`;
    return db.prepare(q).all(brandId ? [brandId] : []).map(r => r.category);
  },

  create(data) {
    const stmt = db.prepare(`
      INSERT INTO products (brand_id, name, description, price_per_unit, quantity_per_bundle, stock, category, active, featured, presentation_video_url, hero_image_url)
      VALUES (@brand_id, @name, @description, @price_per_unit, @quantity_per_bundle, @stock, @category, @active, @featured, @presentation_video_url, @hero_image_url)
    `);
    const result = stmt.run({
      brand_id: data.brand_id,
      name: data.name,
      description: data.description || null,
      price_per_unit: data.price_per_unit,
      quantity_per_bundle: data.quantity_per_bundle,
      stock: data.stock || 0,
      category: data.category || null,
      active: data.active !== undefined ? data.active : 1,
      featured: data.featured || 0,
      presentation_video_url: data.presentation_video_url || null,
      hero_image_url: data.hero_image_url || null,
    });
    const product = this.findById(result.lastInsertRowid);
    this._upsertVec(product);
    return product;
  },

  update(id, data) {
    const allowed = ['name', 'description', 'price_per_unit', 'quantity_per_bundle', 'stock', 'category', 'active', 'featured', 'presentation_video_url', 'hero_image_url'];
    const updates = {};
    for (const key of allowed) {
      if (data[key] !== undefined) updates[key] = data[key];
    }
    updates.updated_at = new Date().toISOString();
    const fields = Object.keys(updates).map(k => `${k} = @${k}`).join(', ');
    db.prepare(`UPDATE products SET ${fields} WHERE id = @id`).run({ ...updates, id });
    const product = this.findById(id);
    this._upsertVec(product);
    return product;
  },

  delete(id) {
    db.prepare(`DELETE FROM products_vec WHERE product_id = ?`).run(id);
    return db.prepare(`DELETE FROM products WHERE id = ?`).run(id);
  },

  addImage(productId, imageUrl, sortOrder = 0) {
    return db.prepare(
      `INSERT INTO product_images (product_id, image_url, sort_order) VALUES (?, ?, ?)`
    ).run(productId, imageUrl, sortOrder);
  },

  deleteImage(imageId) {
    return db.prepare(`DELETE FROM product_images WHERE id = ?`).run(imageId);
  },

  toggleFeatured(id) {
    db.prepare(`UPDATE products SET featured = CASE WHEN featured = 1 THEN 0 ELSE 1 END WHERE id = ?`).run(id);
    return this.findById(id);
  },

  vectorSearch(queryText, limit = 12) {
    const queryEmbedding = generateEmbedding(queryText);
    const rows = db.prepare(`
      SELECT p.*, b.name as brand_name, b.slug as brand_slug, b.color as brand_color,
        pv.embedding,
        (SELECT json_group_array(json_object('id', pi.id, 'image_url', pi.image_url))
         FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.sort_order) as images_raw
      FROM products_vec pv
      JOIN products p ON p.id = pv.product_id
      JOIN brands b ON b.id = p.brand_id
      WHERE p.active = 1
    `).all();

    const scored = rows.map(row => {
      const emb = deserializeEmbedding(row.embedding);
      return { ...row, score: cosineSimilarity(queryEmbedding, emb), embedding: undefined };
    });
    scored.sort((a, b) => b.score - a.score);
    return scored.slice(0, limit).map(parseProduct);
  },

  _upsertVec(product) {
    if (!product) return;
    const text = [product.name, product.description, product.category].filter(Boolean).join(' ');
    const emb = generateEmbedding(text);
    const buf = serializeEmbedding(emb);
    db.prepare(`INSERT OR REPLACE INTO products_vec (product_id, embedding) VALUES (?, ?)`).run(product.id, buf);
  },

  findByBrandAdmin(brandId) {
    const rows = db.prepare(`
      SELECT p.*,
        (SELECT json_group_array(json_object('id', pi.id, 'image_url', pi.image_url))
         FROM product_images pi WHERE pi.product_id = p.id ORDER BY pi.sort_order) as images_raw
      FROM products p
      WHERE p.brand_id = ?
      ORDER BY p.name
    `).all(brandId);
    return rows.map(parseProduct);
  },
};

function parseProduct(row) {
  return {
    ...row,
    images: safeParseJson(row.images_raw, []),
    images_raw: undefined,
    bundle_price: row.price_per_unit * row.quantity_per_bundle,
  };
}

function safeParseJson(str, fallback) {
  try {
    if (!str || str === '[null]') return fallback;
    const parsed = JSON.parse(str);
    return Array.isArray(parsed) ? parsed.filter(Boolean) : fallback;
  } catch {
    return fallback;
  }
}
