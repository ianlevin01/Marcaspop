import db from '../database/db.js';

export const BrandRepository = {
  findAll() {
    const brands = db.prepare(`
      SELECT b.*,
        (SELECT json_group_array(json_object('id', bi.id, 'image_url', bi.image_url, 'sort_order', bi.sort_order))
         FROM brand_images bi WHERE bi.brand_id = b.id ORDER BY bi.sort_order) as images_raw,
        (SELECT json_group_array(json_object(
            'id', p.id, 'name', p.name, 'price_per_unit', p.price_per_unit,
            'quantity_per_bundle', p.quantity_per_bundle,
            'image_url', (SELECT pi2.image_url FROM product_images pi2 WHERE pi2.product_id = p.id ORDER BY pi2.sort_order LIMIT 1)
          ))
         FROM products p WHERE p.brand_id = b.id AND p.featured = 1 AND p.active = 1 LIMIT 5) as featured_raw
      FROM brands b
      WHERE b.active = 1
      ORDER BY b.name
    `).all();

    return brands.map(parseBrand);
  },

  findBySlug(slug) {
    const brand = db.prepare(`SELECT * FROM brands WHERE slug = ? AND active = 1`).get(slug);
    if (!brand) return null;

    brand.images = db.prepare(
      `SELECT * FROM brand_images WHERE brand_id = ? ORDER BY sort_order`
    ).all(brand.id);

    return brand;
  },

  findById(id) {
    return db.prepare(`SELECT * FROM brands WHERE id = ?`).get(id);
  },

  create(data) {
    const stmt = db.prepare(`
      INSERT INTO brands (name, slug, description, logo_url, banner_url, banner_type, color)
      VALUES (@name, @slug, @description, @logo_url, @banner_url, @banner_type, @color)
    `);
    const result = stmt.run(data);
    return this.findById(result.lastInsertRowid);
  },

  update(id, data) {
    const fields = Object.keys(data).map(k => `${k} = @${k}`).join(', ');
    db.prepare(`UPDATE brands SET ${fields} WHERE id = @id`).run({ ...data, id });
    return this.findById(id);
  },

  delete(id) {
    return db.prepare(`UPDATE brands SET active = 0 WHERE id = ?`).run(id);
  },

  addImage(brandId, imageUrl, sortOrder = 0) {
    return db.prepare(
      `INSERT INTO brand_images (brand_id, image_url, sort_order) VALUES (?, ?, ?)`
    ).run(brandId, imageUrl, sortOrder);
  },

  deleteImage(imageId) {
    return db.prepare(`DELETE FROM brand_images WHERE id = ?`).run(imageId);
  },

  findAllAdmin() {
    return db.prepare(`SELECT * FROM brands ORDER BY name`).all();
  },
};

function parseBrand(row) {
  return {
    ...row,
    images: safeParseJson(row.images_raw, []),
    featured_products: safeParseJson(row.featured_raw, []),
    images_raw: undefined,
    featured_raw: undefined,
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
