import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { UserRepository } from '../repositories/UserRepository.js';
import { requireAuth, signToken } from '../middlewares/auth.js';

const router = Router();

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'Email y contraseña requeridos' });

  const user = UserRepository.findByEmail(email);
  if (!user) return res.status(401).json({ error: 'Credenciales inválidas' });

  const valid = await bcrypt.compare(password, user.password_hash);
  if (!valid) return res.status(401).json({ error: 'Credenciales inválidas' });

  const token = signToken({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    brand_id: user.brand_id,
    brand_name: user.brand_name,
    brand_slug: user.brand_slug,
    type: 'user',
  });

  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role, brand_id: user.brand_id, brand_name: user.brand_name, brand_slug: user.brand_slug } });
});

router.get('/me', requireAuth, (req, res) => {
  const user = UserRepository.findById(req.user.id);
  if (!user) return res.status(404).json({ error: 'Usuario no encontrado' });
  const { password_hash, ...safe } = user;
  res.json(safe);
});

export default router;
