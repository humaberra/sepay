import { Router } from 'express';
import mongoose from 'mongoose';
import Group from '../models/Group.js';
import { requireAuth } from '../middleware/auth.js';
import { requireGroupMember } from '../middleware/membership.js';
import { httpError } from '../utils/httpError.js';

const router = Router();

// Bu dosyadaki TÜM endpoint'ler giriş gerektirir.
router.use(requireAuth);

const GROUP_TYPES = ['Home', 'Trip', 'Project', 'Other'];
const MEMBER_FIELDS = 'name email avatarColor'; // üyelerden sadece bu alanlar gönderilir
const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; // karışan harfler yok: 0/O, 1/I

// ---------- Yardımcı fonksiyonlar ----------

// Oluşturma ve düzenleme formundan gelen veriyi kontrol eder.
function validateGroupInput(body) {
  const name = String(body?.name ?? '').trim();
  const description = String(body?.description ?? '').trim();
  const type = body?.type ?? 'Other';

  if (!name) throw httpError(400, 'Group name is required');
  if (name.length > 50) throw httpError(400, 'Group name can be at most 50 characters');
  if (!GROUP_TYPES.includes(type)) {
    throw httpError(400, `Group type must be one of: ${GROUP_TYPES.join(', ')}`);
  }
  return { name, description, type };
}

// Rastgele 6 karakterlik davet kodu üretir, başka grupta kullanılmadığından emin olur.
async function generateUniqueInviteCode() {
  for (let attempt = 0; attempt < 10; attempt++) {
    let code = '';
    for (let i = 0; i < 6; i++) {
      code += CODE_CHARS[Math.floor(Math.random() * CODE_CHARS.length)];
    }
    const taken = await Group.exists({ inviteCode: code });
    if (!taken) return code;
  }
  throw httpError(500, 'Could not generate an invite code, please try again');
}

function isMember(group, userId) {
  return group.members.some((m) => (m._id ?? m).toString() === userId);
}

// ---------- Endpoint'ler ----------

// GET /api/groups → giriş yapan kullanıcının üye olduğu gruplar
router.get('/', async (req, res) => {
  const groups = await Group.find({ members: req.user.id })
    .sort({ createdAt: -1 })
    .populate('members', MEMBER_FIELDS);
  res.json(groups);
});

// POST /api/groups → yeni grup oluşturur, oluşturan kişi ilk üye olur
// Gövde: { name, description?, type? }
router.post('/', async (req, res) => {
  const data = validateGroupInput(req.body);
  const group = await Group.create({
    ...data,
    inviteCode: await generateUniqueInviteCode(),
    members: [req.user.id],
    createdBy: req.user.id,
  });
  await group.populate('members', MEMBER_FIELDS);
  res.status(201).json(group);
});

// POST /api/groups/join → davet koduyla gruba katılır
// Gövde: { inviteCode }
router.post('/join', async (req, res) => {
  const code = String(req.body?.inviteCode ?? '').trim().toUpperCase();
  if (code.length !== 6) throw httpError(400, 'Invite code must be 6 characters');

  const group = await Group.findOne({ inviteCode: code });
  if (!group) throw httpError(404, 'No group found with this invite code');
  if (isMember(group, req.user.id)) throw httpError(409, 'You are already a member of this group');

  group.members.push(req.user.id);
  await group.save();
  await group.populate('members', MEMBER_FIELDS);
  res.json(group);
});

// GET /api/groups/:id → grup detayı (sadece üyeler)
router.get('/:id', requireGroupMember, async (req, res) => {
  await req.group.populate('members', MEMBER_FIELDS);
  res.json(req.group);
});

// PUT /api/groups/:id → grup bilgilerini günceller (her üye)
// Gövde: { name, description?, type? }
router.put('/:id', requireGroupMember, async (req, res) => {
  Object.assign(req.group, validateGroupInput(req.body));
  await req.group.save();
  await req.group.populate('members', MEMBER_FIELDS);
  res.json(req.group);
});

// DELETE /api/groups/:id → grubu siler (sadece oluşturan kişi)
router.delete('/:id', requireGroupMember, async (req, res) => {
  if (req.group.createdBy.toString() !== req.user.id) {
    throw httpError(403, 'Only the group creator can delete the group');
  }
  const groupId = req.group._id;
  // Gruba ait harcama ve ödemeleri de sil (Modül B ve C'nin koleksiyonları)
  await mongoose.connection.collection('expenses').deleteMany({ group: groupId });
  await mongoose.connection.collection('settlements').deleteMany({ group: groupId });
  await req.group.deleteOne();
  res.status(204).end(); // 204: başarılı, gönderilecek içerik yok
});

// POST /api/groups/:id/leave → gruptan ayrılır
router.post('/:id/leave', requireGroupMember, async (req, res) => {
  if (req.group.createdBy.toString() === req.user.id) {
    throw httpError(400, 'The group creator cannot leave the group, but can delete it');
  }
  req.group.members = req.group.members.filter((m) => m.toString() !== req.user.id);
  await req.group.save();
  res.status(204).end();
});

export default router;
