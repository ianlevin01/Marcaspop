import 'dotenv/config';
import bcrypt from 'bcryptjs';
import db from './db.js';
import { runMigrations } from './migrations.js';
import { generateEmbedding, serializeEmbedding } from '../services/EmbeddingService.js';

runMigrations();

const existing = db.prepare(`SELECT COUNT(*) as c FROM users`).get();
if (existing.c > 0) {
  console.log('DB ya tiene datos, saltando seed.');
  process.exit(0);
}

const adminHash = await bcrypt.hash('admin123', 10);
const brandHash = await bcrypt.hash('marca123', 10);

// ── MARCAS ──────────────────────────────────────────────────────────────
const insertBrand = db.prepare(`
  INSERT INTO brands (name, slug, description, logo_url, banner_url, banner_type, color)
  VALUES (@name, @slug, @description, @logo_url, @banner_url, @banner_type, @color)
`);

const brands = [
  {
    name: 'Distribuidora Los Alpes',
    slug: 'los-alpes',
    description: 'Líder en distribución de alimentos secos, conservas y productos de almacén en toda la región.',
    logo_url: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?w=800&h=800&fit=crop',
    banner_url: 'https://images.unsplash.com/photo-1542838132-92c53300491e?w=1600&h=600&fit=crop',
    banner_type: 'image',
    color: '#2E7D32',
  },
  {
    name: 'Textil Córdoba',
    slug: 'textil-cordoba',
    description: 'Indumentaria mayorista: remeras, pantalones, ropa deportiva y accesorios de las mejores marcas nacionales.',
    logo_url: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&h=800&fit=crop',
    banner_url: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1600&h=600&fit=crop',
    banner_type: 'image',
    color: '#6A1B9A',
  },
  {
    name: 'Bebidas Premium del Norte',
    slug: 'bebidas-norte',
    description: 'Importador y distribuidor de bebidas alcohólicas y no alcohólicas. Atendemos a bares, restaurantes y comercios.',
    logo_url: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=800&h=800&fit=crop',
    banner_url: 'https://images.unsplash.com/photo-1436076863939-06870fe779c2?w=1600&h=600&fit=crop',
    banner_type: 'image',
    color: '#B71C1C',
  },
  {
    name: 'Limpieza Total',
    slug: 'limpieza-total',
    description: 'Productos de limpieza e higiene para hogares, industrias y comercios. Distribución mayorista en bultos.',
    logo_url: 'https://images.unsplash.com/photo-1563453392212-326f5e854473?w=800&h=800&fit=crop',
    banner_url: 'https://images.unsplash.com/photo-1527515637462-cff94aca55f2?w=1600&h=600&fit=crop',
    banner_type: 'image',
    color: '#0277BD',
  },
];

const brandIds = {};
for (const brand of brands) {
  const r = insertBrand.run(brand);
  brandIds[brand.slug] = r.lastInsertRowid;
}

// ── ADMIN ────────────────────────────────────────────────────────────────
db.prepare(`INSERT INTO users (brand_id, name, email, password_hash, role) VALUES (NULL, 'Administrador', 'admin@marcaspop.com', ?, 'admin')`).run(adminHash);
db.prepare(`INSERT INTO users (brand_id, name, email, password_hash, role) VALUES (?, 'Gerente Los Alpes', 'gerente@losalpes.com', ?, 'brand_manager')`).run(brandIds['los-alpes'], brandHash);
db.prepare(`INSERT INTO users (brand_id, name, email, password_hash, role) VALUES (?, 'Gerente Textil', 'gerente@textilcordoba.com', ?, 'brand_manager')`).run(brandIds['textil-cordoba'], brandHash);
db.prepare(`INSERT INTO users (brand_id, name, email, password_hash, role) VALUES (?, 'Gerente Bebidas', 'gerente@bebidasnorte.com', ?, 'brand_manager')`).run(brandIds['bebidas-norte'], brandHash);
db.prepare(`INSERT INTO users (brand_id, name, email, password_hash, role) VALUES (?, 'Gerente Limpieza', 'gerente@limpiezatotal.com', ?, 'brand_manager')`).run(brandIds['limpieza-total'], brandHash);

// ── PRODUCTS ─────────────────────────────────────────────────────────────
const insertProduct = db.prepare(`
  INSERT INTO products (brand_id, name, description, price_per_unit, quantity_per_bundle, stock, category, active, featured)
  VALUES (@brand_id, @name, @description, @price_per_unit, @quantity_per_bundle, @stock, @category, 1, @featured)
`);
const insertImage = db.prepare(`INSERT INTO product_images (product_id, image_url, sort_order) VALUES (?, ?, 0)`);
const insertVec = db.prepare(`INSERT OR REPLACE INTO products_vec (product_id, embedding) VALUES (?, ?)`);

function addProduct(p) {
  const r = insertProduct.run(p);
  const id = r.lastInsertRowid;
  if (p.image_url) insertImage.run(id, p.image_url);
  const text = [p.name, p.description, p.category].filter(Boolean).join(' ');
  insertVec.run(id, serializeEmbedding(generateEmbedding(text)));
  return id;
}

// Los Alpes - Alimentos
const alpesProducts = [
  { brand_id: brandIds['los-alpes'], name: 'Arroz Largo Fino 1kg', description: 'Arroz largo fino de primera calidad, ideal para preparaciones diarias.', price_per_unit: 850, quantity_per_bundle: 12, stock: 500, category: 'Arroz y Legumbres', featured: 1, image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?w=400&h=400&fit=crop' },
  { brand_id: brandIds['los-alpes'], name: 'Aceite de Girasol 1.5L', description: 'Aceite de girasol refinado de alta pureza, sin colesterol.', price_per_unit: 1200, quantity_per_bundle: 12, stock: 300, category: 'Aceites y Vinagres', featured: 1, image_url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=400&h=400&fit=crop' },
  { brand_id: brandIds['los-alpes'], name: 'Harina 000 1kg', description: 'Harina de trigo triple cero para panadería y repostería.', price_per_unit: 620, quantity_per_bundle: 24, stock: 800, category: 'Harinas y Panificación', featured: 0, image_url: 'https://images.unsplash.com/photo-1585478259715-4d3f99c49582?w=400&h=400&fit=crop' },
  { brand_id: brandIds['los-alpes'], name: 'Azúcar Común 1kg', description: 'Azúcar blanca granulada de caña, refinada.', price_per_unit: 580, quantity_per_bundle: 24, stock: 600, category: 'Azúcares y Endulzantes', featured: 0, image_url: 'https://images.unsplash.com/photo-1559181567-c3190bba3b46?w=400&h=400&fit=crop' },
  { brand_id: brandIds['los-alpes'], name: 'Fideos Spaghetti 500g', description: 'Fideos de sémola de trigo durum, corte clásico spaghetti.', price_per_unit: 410, quantity_per_bundle: 24, stock: 1200, category: 'Pastas', featured: 1, image_url: 'https://images.unsplash.com/photo-1551462147-37885acc36f1?w=400&h=400&fit=crop' },
  { brand_id: brandIds['los-alpes'], name: 'Lenteja x 500g', description: 'Lentejas verdes seleccionadas, sin impurezas.', price_per_unit: 680, quantity_per_bundle: 12, stock: 400, category: 'Arroz y Legumbres', featured: 0, image_url: 'https://images.unsplash.com/photo-1615485290382-441e4d049cb5?w=400&h=400&fit=crop' },
];

// Textil Córdoba
const textilProducts = [
  { brand_id: brandIds['textil-cordoba'], name: 'Remera Básica Algodón', description: 'Remera 100% algodón peinado 30/1, talles S al XXL, colores variados.', price_per_unit: 2800, quantity_per_bundle: 6, stock: 200, category: 'Remeras', featured: 1, image_url: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?w=400&h=400&fit=crop' },
  { brand_id: brandIds['textil-cordoba'], name: 'Buzo Canguro', description: 'Buzo canguro con capucha, interior afelpado, 280g/m².', price_per_unit: 6500, quantity_per_bundle: 6, stock: 100, category: 'Buzos y Camperas', featured: 1, image_url: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400&h=400&fit=crop' },
  { brand_id: brandIds['textil-cordoba'], name: 'Jogger Deportivo', description: 'Pantalón jogger con elástico y cordón, liviano y transpirable.', price_per_unit: 5200, quantity_per_bundle: 6, stock: 150, category: 'Pantalones', featured: 1, image_url: 'https://images.unsplash.com/photo-1506629082955-511b1aa562c8?w=400&h=400&fit=crop' },
  { brand_id: brandIds['textil-cordoba'], name: 'Medias Cortas x3', description: 'Pack x3 pares de medias tobilleras unisex, algodón elastizado.', price_per_unit: 1800, quantity_per_bundle: 10, stock: 500, category: 'Accesorios', featured: 0, image_url: 'https://images.unsplash.com/photo-1586350977771-b3b0abd50c82?w=400&h=400&fit=crop' },
  { brand_id: brandIds['textil-cordoba'], name: 'Calza Deportiva', description: 'Calza deportiva mujer, tela lycra 4 vías, tiros altos.', price_per_unit: 4200, quantity_per_bundle: 6, stock: 180, category: 'Indumentaria Deportiva', featured: 0, image_url: 'https://images.unsplash.com/photo-1535639818669-c059d2f038e6?w=400&h=400&fit=crop' },
];

// Bebidas Norte
const bebidasProducts = [
  { brand_id: brandIds['bebidas-norte'], name: 'Agua Mineral sin gas 500ml', description: 'Agua mineral natural de manantial, sin gas, envase PET.', price_per_unit: 350, quantity_per_bundle: 24, stock: 2000, category: 'Aguas', featured: 1, image_url: 'https://images.unsplash.com/photo-1548839140-29a749e1cf4d?w=400&h=400&fit=crop' },
  { brand_id: brandIds['bebidas-norte'], name: 'Gaseosa Cola 2.25L', description: 'Bebida cola carbonatada, botella PET retornable.', price_per_unit: 980, quantity_per_bundle: 6, stock: 800, category: 'Gaseosas', featured: 1, image_url: 'https://images.unsplash.com/photo-1594534475808-b18fc33b045e?w=400&h=400&fit=crop' },
  { brand_id: brandIds['bebidas-norte'], name: 'Cerveza Artesanal IPA 473ml', description: 'Cerveza artesanal tipo India Pale Ale, lata 473ml. 5.5° alc.', price_per_unit: 1650, quantity_per_bundle: 24, stock: 600, category: 'Cervezas', featured: 1, image_url: 'https://images.unsplash.com/photo-1608270586620-248524c67de9?w=400&h=400&fit=crop' },
  { brand_id: brandIds['bebidas-norte'], name: 'Jugo de Naranja 1L', description: 'Jugo de naranja exprimido, sin azúcar agregada, botella de vidrio.', price_per_unit: 1200, quantity_per_bundle: 12, stock: 400, category: 'Jugos', featured: 0, image_url: 'https://images.unsplash.com/photo-1621506289937-a8e4df240d0b?w=400&h=400&fit=crop' },
  { brand_id: brandIds['bebidas-norte'], name: 'Vino Tinto Malbec 750ml', description: 'Vino tinto varietal Malbec, valle de Mendoza. 13.5° alc.', price_per_unit: 3800, quantity_per_bundle: 6, stock: 300, category: 'Vinos', featured: 0, image_url: 'https://images.unsplash.com/photo-1510812431401-41d2bd2722f3?w=400&h=400&fit=crop' },
];

// Limpieza Total
const limpiezaProducts = [
  { brand_id: brandIds['limpieza-total'], name: 'Lavandina 1L', description: 'Lavandina concentrada 55g/L cloro activo, botella 1 litro.', price_per_unit: 680, quantity_per_bundle: 12, stock: 1000, category: 'Desinfectantes', featured: 1, image_url: 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?w=400&h=400&fit=crop' },
  { brand_id: brandIds['limpieza-total'], name: 'Detergente Líquido 500ml', description: 'Detergente desengrasante concentrado, aroma limón, biodegradable.', price_per_unit: 890, quantity_per_bundle: 12, stock: 800, category: 'Limpieza Hogar', featured: 1, image_url: 'https://images.unsplash.com/photo-1583947582875-4aff5f2a42ea?w=400&h=400&fit=crop' },
  { brand_id: brandIds['limpieza-total'], name: 'Rollo de Cocina x2', description: 'Pack x2 rollos absorbentes doble hoja, 120 paños por rollo.', price_per_unit: 1100, quantity_per_bundle: 8, stock: 600, category: 'Papel e Higiene', featured: 0, image_url: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=400&h=400&fit=crop' },
  { brand_id: brandIds['limpieza-total'], name: 'Jabón en Polvo 1kg', description: 'Jabón en polvo con enzimas activas, todos los colores, aroma floral.', price_per_unit: 1450, quantity_per_bundle: 12, stock: 500, category: 'Limpieza Ropa', featured: 1, image_url: 'https://images.unsplash.com/photo-1610557892470-55d9e80c0bce?w=400&h=400&fit=crop' },
  { brand_id: brandIds['limpieza-total'], name: 'Trapo de Piso x2', description: 'Pack x2 trapos de piso de algodón 400g, mayor absorbencia.', price_per_unit: 1200, quantity_per_bundle: 6, stock: 300, category: 'Utensilios', featured: 0, image_url: 'https://images.unsplash.com/photo-1527515637462-cff94aca55f2?w=400&h=400&fit=crop' },
];

const allProducts = [...alpesProducts, ...textilProducts, ...bebidasProducts, ...limpiezaProducts];
for (const p of allProducts) {
  addProduct(p);
}

// ── MAYORISTA DE EJEMPLO ─────────────────────────────────────────────────
const wholesalerHash = await bcrypt.hash('mayorista123', 10);
db.prepare(`
  INSERT INTO wholesalers (name, email, password_hash, phone, company_name, approved)
  VALUES ('Supermercado El Sol', 'compras@elsol.com', ?, '3512345678', 'El Sol SRL', 1)
`).run(wholesalerHash);

console.log('✓ Seed completado.');
console.log('  Admin:      admin@marcaspop.com / admin123');
console.log('  Los Alpes:  gerente@losalpes.com / marca123');
console.log('  Textil:     gerente@textilcordoba.com / marca123');
console.log('  Bebidas:    gerente@bebidasnorte.com / marca123');
console.log('  Limpieza:   gerente@limpiezatotal.com / marca123');
console.log('  Mayorista:  compras@elsol.com / mayorista123');
