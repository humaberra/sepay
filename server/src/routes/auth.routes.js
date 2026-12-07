import { Router } from 'express';
import bcrypt from 'bcryptjs';
import User, { toPublicUser } from '../models/User.js';
import { signToken } from '../middleware/auth.js';
import { httpError } from '../utils/httpError.js';

const router = Router();
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// POST /api/auth/register  → yeni hesap oluşturur
// Gövde: { name, email, password }
// Cevap (201): { token, user }
router.post('/register', async (req, res) => {
  const { name, email, password } = req.body ?? {};

  // 1) Doğrulama (validation): gelen veriye asla güvenme, kontrol et
  if (!name || !email || !password) throw httpError(400, 'Ad, e-posta ve şifre zorunludur');
  const cleanEmail = String(email).trim().toLowerCase();
  if (!EMAIL_REGEX.test(cleanEmail)) throw httpError(400, 'Geçerli bir e-posta adresi girin');
  if (String(password).length < 8) throw httpError(400, 'Şifre en az 8 karakter olmalı');

  // 2) Bu e-posta daha önce kullanılmış mı?
  const exists = await User.findOne({ email: cleanEmail });
  if (exists) throw httpError(409, 'Bu e-posta ile kayıtlı bir hesap var');

  // 3) Şifreyi hashle ve kullanıcıyı kaydet
  const passwordHash = await bcrypt.hash(String(password), 10);
  const user = await User.create({ name: String(name).trim(), email: cleanEmail, passwordHash });

  // 4) Token üret ve kullanıcıyla birlikte gönder
  res.status(201).json({ token: signToken(user._id), user: toPublicUser(user) });
});

// POST /api/auth/login  → giriş yapar
// Gövde: { email, password }
// Cevap (200): { token, user }
router.post('/login', async (req, res) => {
  const { email, password } = req.body ?? {};
  if (!email || !password) throw httpError(400, 'E-posta ve şifre zorunludur');

  const user = await User.findOne({ email: String(email).trim().toLowerCase() });
  const passwordOk = user && (await bcrypt.compare(String(password), user.passwordHash));

  // Güvenlik: "e-posta yok" mu "şifre yanlış" mı söylemiyoruz, aynı mesaj
  if (!passwordOk) throw httpError(401, 'E-posta veya şifre hatalı');

  res.json({ token: signToken(user._id), user: toPublicUser(user) });
});

export default router;