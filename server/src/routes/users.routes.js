import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

// GET /api/users/me  → giriş yapmış kullanıcının bilgileri
// requireAuth token'ı kontrol edip req.user'ı doldurur.
router.get('/me', requireAuth, (req, res) => {
  res.json(req.user);
});

export default router;