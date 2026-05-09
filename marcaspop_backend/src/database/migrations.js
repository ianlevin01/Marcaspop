import db from './db.js';

export function runMigrations() {
  db.exec(`
    CREATE TABLE IF NOT EXISTS brands (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      slug TEXT UNIQUE NOT NULL,
      description TEXT,
      logo_url TEXT,
      banner_url TEXT,
      banner_type TEXT DEFAULT 'image',
      color TEXT DEFAULT '#C4973A',
      active INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS brand_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      brand_id INTEGER NOT NULL,
      image_url TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0,
      FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS products (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      brand_id INTEGER NOT NULL,
      name TEXT NOT NULL,
      description TEXT,
      price_per_unit REAL NOT NULL DEFAULT 0,
      quantity_per_bundle INTEGER NOT NULL DEFAULT 1,
      stock INTEGER DEFAULT 0,
      category TEXT,
      active INTEGER DEFAULT 1,
      featured INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS product_images (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      product_id INTEGER NOT NULL,
      image_url TEXT NOT NULL,
      sort_order INTEGER DEFAULT 0,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      brand_id INTEGER,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT DEFAULT 'brand_manager',
      created_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (brand_id) REFERENCES brands(id) ON DELETE SET NULL
    );

    CREATE TABLE IF NOT EXISTS wholesalers (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      phone TEXT,
      company_name TEXT,
      approved INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      wholesaler_id INTEGER NOT NULL,
      status TEXT DEFAULT 'pending',
      total REAL DEFAULT 0,
      notes TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now')),
      FOREIGN KEY (wholesaler_id) REFERENCES wholesalers(id)
    );

    CREATE TABLE IF NOT EXISTS order_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      product_id INTEGER NOT NULL,
      brand_id INTEGER NOT NULL,
      quantity_bundles INTEGER NOT NULL,
      price_per_unit REAL NOT NULL,
      quantity_per_bundle INTEGER NOT NULL,
      subtotal REAL NOT NULL,
      FOREIGN KEY (order_id) REFERENCES orders(id) ON DELETE CASCADE,
      FOREIGN KEY (product_id) REFERENCES products(id),
      FOREIGN KEY (brand_id) REFERENCES brands(id)
    );

    CREATE VIRTUAL TABLE IF NOT EXISTS products_fts USING fts5(
      name,
      description,
      category,
      content=products,
      content_rowid=id
    );

    CREATE TRIGGER IF NOT EXISTS products_fts_ai
    AFTER INSERT ON products BEGIN
      INSERT INTO products_fts(rowid, name, description, category)
      VALUES (new.id, new.name, new.description, new.category);
    END;

    CREATE TRIGGER IF NOT EXISTS products_fts_ad
    AFTER DELETE ON products BEGIN
      INSERT INTO products_fts(products_fts, rowid, name, description, category)
      VALUES ('delete', old.id, old.name, old.description, old.category);
    END;

    CREATE TRIGGER IF NOT EXISTS products_fts_au
    AFTER UPDATE ON products BEGIN
      INSERT INTO products_fts(products_fts, rowid, name, description, category)
      VALUES ('delete', old.id, old.name, old.description, old.category);
      INSERT INTO products_fts(rowid, name, description, category)
      VALUES (new.id, new.name, new.description, new.category);
    END;

    CREATE TABLE IF NOT EXISTS products_vec (
      id INTEGER PRIMARY KEY,
      product_id INTEGER NOT NULL,
      embedding BLOB NOT NULL,
      FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE
    );
  `);

  // Additive column migrations — safe to run multiple times
  const alterations = [
    `ALTER TABLE products ADD COLUMN presentation_video_url TEXT`,
    `ALTER TABLE products ADD COLUMN hero_image_url TEXT`,
  ];
  for (const sql of alterations) {
    try { db.exec(sql); } catch {}
  }

  console.log('Migraciones ejecutadas correctamente');
}
