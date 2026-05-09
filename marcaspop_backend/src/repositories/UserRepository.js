import db from '../database/db.js';

export const UserRepository = {
  findByEmail(email) {
    return db.prepare(`SELECT u.*, b.name as brand_name, b.slug as brand_slug FROM users u LEFT JOIN brands b ON b.id = u.brand_id WHERE u.email = ?`).get(email);
  },

  findById(id) {
    return db.prepare(`SELECT u.*, b.name as brand_name, b.slug as brand_slug FROM users u LEFT JOIN brands b ON b.id = u.brand_id WHERE u.id = ?`).get(id);
  },

  create(data) {
    const result = db.prepare(`
      INSERT INTO users (brand_id, name, email, password_hash, role)
      VALUES (@brand_id, @name, @email, @password_hash, @role)
    `).run(data);
    return this.findById(result.lastInsertRowid);
  },

  findAll() {
    return db.prepare(`SELECT u.*, b.name as brand_name FROM users u LEFT JOIN brands b ON b.id = u.brand_id ORDER BY u.name`).all();
  },
};
