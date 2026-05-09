import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

import { runMigrations } from './database/migrations.js';

import authRoutes from './controllers/authRoutes.js';
import wholesalerAuthRoutes from './controllers/wholesalerAuthRoutes.js';
import brandsRoutes from './controllers/brandsRoutes.js';
import productsRoutes from './controllers/productsRoutes.js';
import ordersRoutes from './controllers/ordersRoutes.js';
import adminRoutes from './controllers/adminRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors({
  origin: ['http://localhost:5174', 'http://localhost:5175', 'http://localhost:5173'],
  credentials: true,
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Servir archivos subidos
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Rutas
app.use('/api/auth', authRoutes);
app.use('/api/wholesale/auth', wholesalerAuthRoutes);
app.use('/api/brands', brandsRoutes);
app.use('/api/products', productsRoutes);
app.use('/api/orders', ordersRoutes);
app.use('/api/admin', adminRoutes);

app.get('/api/health', (req, res) => res.json({ ok: true, ts: new Date().toISOString() }));

// Ejecutar migraciones al iniciar
runMigrations();

app.listen(PORT, () => {
  console.log(`MarcasPop API corriendo en http://localhost:${PORT}`);
});
