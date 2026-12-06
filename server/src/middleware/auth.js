import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import { httpError } from '../utils/httpError.js';

// Giriş yapmış kullanıcıyı zorunlu kılan middleware.
//
// İstemci her istekte şu başlığı gönderir:
//   Authorization: Bearer <token>
// Token geçerliyse kullanıcı veritabanından okunur ve req.user'a konur:
//   req.user = { id: '665f...', name: 'Ali', email: 'ali@x.com', avatarColor: '#0f766e' }
// (id bir string'dir; karşılaştırmalarda doğrudan kullanılabilir.)
// Token yoksa veya geçersizse 401 döner.
export async function requireAuth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) throw httpError(401, 'Giriş yapmanız gerekiyor');

  let payload;
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET); // { id: '...' }
  } catch {
    throw httpError(401, 'Oturum geçersiz veya süresi dolmuş');
  }

  const user = await User.findById(payload.id).lean();
  if (!user) throw httpError(401, 'Kullanıcı bulunamadı');

  req.user = {
    id: user._id.toString(),
    name: user.name,
    email: user.email,
    avatarColor: user.avatarColor,
  };
  next();
}

// Kayıt ve girişte token üretmek için yardımcı fonksiyon (7 gün geçerli).
export function signToken(userId) {
  return jwt.sign({ id: userId.toString() }, process.env.JWT_SECRET, { expiresIn: '7d' });
}
