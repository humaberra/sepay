import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User, { toPublicUser } from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { httpError } from '../utils/httpError.js';

const router = Router();

// Bu dosyadaki TÜM endpoint'ler giriş gerektirir.
router.use(requireAuth);

const COLOR_REGEX = /^#[0-9a-fA-F]{6}$/; // ör. #0f766e

// GET /api/users/me → giriş yapmış kullanıcının bilgileri
router.get('/me', (req, res) => {
  res.json(req.user);
});

// PUT /api/users/me → adı ve avatar rengini günceller
// Gövde: { name, avatarColor }
router.put('/me', async (req, res) => {
  const name = String(req.body?.name ?? '').trim();
  const avatarColor = req.body?.avatarColor;

  if (!name) throw httpError(400, 'Name cannot be empty');
  if (name.length > 50) throw httpError(400, 'Name can be at most 50 characters');
  if (avatarColor !== undefined && !COLOR_REGEX.test(avatarColor)) {
    throw httpError(400, 'Color must be in #RRGGBB format');
  }

  const user = await User.findById(req.user.id);
  user.name = name;
  if (avatarColor !== undefined) user.avatarColor = avatarColor;
  await user.save();

  res.json(toPublicUser(user));
});

// PUT /api/users/me/password → şifre değiştirir
// Gövde: { currentPassword, newPassword }
router.put('/me/password', async (req, res) => {
  const { currentPassword, newPassword } = req.body ?? {};
  if (!currentPassword || !newPassword) throw httpError(400, 'Current and new password are required');
  if (String(newPassword).length < 8) throw httpError(400, 'New password must be at least 8 characters');

  const user = await User.findById(req.user.id);
  const ok = await bcrypt.compare(String(currentPassword), user.passwordHash);
  if (!ok) throw httpError(400, 'Current password is incorrect');

  user.passwordHash = await bcrypt.hash(String(newPassword), 10);
  await user.save();
  res.status(204).end();
});

export default router;
