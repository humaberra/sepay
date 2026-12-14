import mongoose from 'mongoose';
import Group from '../models/Group.js';
import { httpError } from '../utils/httpError.js';

// Bir grubu getirir ve kullanıcının o grubun üyesi olduğunu kontrol eder.
// Üye değilse 403, grup yoksa 404 fırlatır. Grubu döndürür.
//
// Adresinde grup id'si OLMAYAN endpoint'lerde kullanın, örneğin:
//   PUT /api/expenses/:id  →  önce harcamayı bulun, sonra:
//   await loadGroupAsMember(expense.group, req.user.id);
export async function loadGroupAsMember(groupId, userId) {
  if (!mongoose.isValidObjectId(groupId)) throw httpError(404, 'Group not found');
  const group = await Group.findById(groupId);
  if (!group) throw httpError(404, 'Group not found');

  const isMember = group.members.some((m) => m.toString() === userId);
  if (!isMember) throw httpError(403, 'You are not a member of this group');
  return group;
}

// Adresinde grup id'si OLAN endpoint'ler için middleware.
// requireAuth'tan SONRA kullanılmalı (req.user gerekir).
// Grup id'sini req.params.groupId veya req.params.id'den okur.
// Başarılı olursa grubu req.group'a koyar.
//
// Örnek:
//   router.get('/:groupId/expenses', requireAuth, requireGroupMember, handler);
//   // handler içinde: req.group.members, req.group.name ...
export async function requireGroupMember(req, res, next) {
  const groupId = req.params.groupId || req.params.id;
  req.group = await loadGroupAsMember(groupId, req.user.id);
  next();
}
