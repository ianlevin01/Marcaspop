import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { WholesalerRepository } from '../repositories/WholesalerRepository.js';
import { requireWholesaler, signToken } from '../middlewares/auth.js';

const router = Router();

router.post('/register', async (req, res) => {
  const { name, email, password, phone, company_name } = req.body;
  if (!name || !email || !password) return res.status(400).json({ error: 'Nombre, email y contraseña requeridos' });

  const existing = WholesalerRepository.findByEmail(email);
  if (existing) return res.status(409).json({ error: 'Ya existe una cuenta con ese email' });

  const password_hash = await bcrypt.hash(password, 10);
  const wholesaler = WholesalerRepository.create({ name, email, password_hash, phone: phone || null, company_name: company_name || null });

  res.status(201).json({ message: 'Cuenta creada. Tu cuenta está pendiente de aprobación.', wholesaler: { id: wholesaler.id, name, email } });
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email y contraseña requeridos' });

  const wholesaler = WholesalerRepository.findByEmail(email);
  if (!wholesaler) return res.status(401).json({ error: 'Credenciales inválidas' });

  const valid = await bcrypt.compare(password, wholesaler.password_hash);
  if (!valid) return res.status(401).json({ error: 'Credenciales inválidas' });

  if (!wholesaler.approved) {
    return res.status(403).json({ error: 'Tu cuenta está pendiente de aprobación. Te contactaremos pronto.' });
  }

  const token = signToken({
    id: wholesaler.id,
    email: wholesaler.email,
    name: wholesaler.name,
    type: 'wholesaler',
  }, '30d');

  const { password_hash, ...safe } = wholesaler;
  res.json({ token, wholesaler: safe });
});

router.get('/me', requireWholesaler, (req, res) => {
  const wholesaler = WholesalerRepository.findById(req.wholesaler.id);
  if (!wholesaler) return res.status(404).json({ error: 'No encontrado' });
  const { password_hash, ...safe } = wholesaler;
  res.json(safe);
});

export default router;
