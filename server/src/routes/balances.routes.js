import { Router } from 'express';
import mongoose from 'mongoose';
import Settlement from '../models/Settlement.js';
import User from '../models/User.js';
import { requireAuth } from '../middleware/auth.js';
import { requireGroupMember } from '../middleware/membership.js';
import { httpError } from '../utils/httpError.js';
import { getGroupBalances, findGroupExpenses } from '../services/balance.service.js';
import { buildReport } from '../services/report.service.js';

// Modül C: bakiyeler, geri ödemeler (settle up) ve raporlar.
// index.js'te /api/groups altına bağlanır; tüm adresler grup id'si içerir:
//   GET  /api/groups/:groupId/balances
//   GET  /api/groups/:groupId/settlements
//   POST /api/groups/:groupId/settlements
//   GET  /api/groups/:groupId/reports
// Her endpoint önce girişi (requireAuth), sonra grup üyeliğini (requireGroupMember) kontrol eder.

const router = Router();
const member = [requireAuth, requireGroupMember];
const USER_FIELDS = 'name avatarColor';

// GET /api/groups/:groupId/balances
// Cevap: {
//   balances: [{ user: { id, name, avatarColor }, isMember, paid, share, sent, received, balance }],
//   suggestions: [{ from: {…}, to: {…}, amount }],    ← sadeleştirilmiş ödeme listesi
//   paymentsWithoutSimplification: 6
// }
router.get('/:groupId/balances', ...member, async (req, res) => {
  res.json(await getGroupBalances(req.group));
});

// GET /api/groups/:groupId/settlements → geri ödeme geçmişi (yeniden eskiye)
router.get('/:groupId/settlements', ...member, async (req, res) => {
  const settlements = await Settlement.find({ group: req.group._id })
    .sort({ date: -1, createdAt: -1 })
    .populate('from', USER_FIELDS)
    .populate('to', USER_FIELDS)
    .lean();
  res.json(settlements);
});

// POST /api/groups/:groupId/settlements → "Mark as paid"
// Gövde: { from: userId, to: userId, amount: kuruş, date?: '2026-12-14' }
router.post('/:groupId/settlements', ...member, async (req, res) => {
  const { from, to, amount, date } = req.body ?? {};

  if (!from || !to) throw httpError(400, 'Payer and receiver are required');
  if (String(from) === String(to)) throw httpError(400, 'A person cannot pay themselves');
  if (!Number.isInteger(amount) || amount <= 0) {
    throw httpError(400, 'Amount must be a positive integer (in kuruş)');
  }

  const memberIds = req.group.members.map((m) => m.toString());
  if (!memberIds.includes(String(from)) || !memberIds.includes(String(to))) {
    throw httpError(400, 'Payer and receiver must be members of the group');
  }

  let paidAt = new Date();
  if (date !== undefined) {
    paidAt = new Date(date);
    if (Number.isNaN(paidAt.getTime())) throw httpError(400, 'Invalid date');
  }

  const settlement = await Settlement.create({
    group: req.group._id,
    from,
    to,
    amount,
    date: paidAt,
    createdBy: req.user.id,
  });
  await settlement.populate([
    { path: 'from', select: USER_FIELDS },
    { path: 'to', select: USER_FIELDS },
  ]);
  res.status(201).json(settlement);
});

// GET /api/groups/:groupId/reports
// Cevap: {
//   total,
//   byCategory: [{ category, total, percent }],
//   byMonth:    [{ month: '2026-11', total }],
//   byMember:   [{ user: { id, name, avatarColor }, paid, percent }]
// }
router.get('/:groupId/reports', ...member, async (req, res) => {
  const expenses = await findGroupExpenses(req.group._id);
  const report = buildReport(expenses);

  const ids = report.byMember.map((m) => m.userId);
  const users = await User.find({ _id: { $in: ids.filter((x) => mongoose.isValidObjectId(x)) } }, USER_FIELDS).lean();
  const byId = Object.fromEntries(users.map((u) => [u._id.toString(), u]));

  res.json({
    ...report,
    byMember: report.byMember.map(({ userId, ...rest }) => ({
      user: {
        id: userId,
        name: byId[userId]?.name ?? 'Deleted user',
        avatarColor: byId[userId]?.avatarColor ?? '#94a3b8',
      },
      ...rest,
    })),
  });
});

export default router;
