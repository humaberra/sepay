import { Router } from 'express';
import mongoose from 'mongoose';
import Group from '../models/Group.js';
import User from '../models/User.js';
import Settlement from '../models/Settlement.js';
import { requireAuth } from '../middleware/auth.js';
import { calculateBalances } from '../services/balance.service.js';

// Modül C: Dashboard (F11)
//   GET /api/dashboard
// Cevap: {
//   toReceive: 26000,      ← tüm gruplarda alacağı toplam (kuruş)
//   toPay: 4500,           ← tüm gruplarda borcu toplam (pozitif sayı)
//   net: 21500,
//   groups: [{ _id, name, type, memberCount, myBalance }],
//   recentExpenses: [{ _id, description, amount, currency, originalAmount, date,
//                      group: { _id, name }, paidBy: { id, name } }]
// }

const router = Router();
const RECENT_LIMIT = 5;

router.get('/', requireAuth, async (req, res) => {
  const userId = req.user.id;
  const groups = await Group.find({ members: userId }).sort({ createdAt: -1 }).lean();
  const groupIds = groups.map((g) => g._id);

  // Tüm grupların harcama ve ödemelerini TEK seferde çek (her grup için ayrı sorgu yerine)
  const [expenses, settlements] = await Promise.all([
    mongoose.connection.collection('expenses').find({ group: { $in: groupIds } }).toArray(),
    Settlement.find({ group: { $in: groupIds } }).lean(),
  ]);

  let toReceive = 0;
  let toPay = 0;

  const groupSummaries = groups.map((g) => {
    const gid = g._id.toString();
    const rows = calculateBalances(
      g.members.map((m) => m.toString()),
      expenses.filter((e) => e.group.toString() === gid),
      settlements.filter((s) => s.group.toString() === gid)
    );
    const myBalance = rows[userId]?.balance ?? 0;
    if (myBalance > 0) toReceive += myBalance;
    else toPay += -myBalance;

    return { _id: g._id, name: g.name, type: g.type, memberCount: g.members.length, myBalance };
  });

  // Son harcamalar (en yeni önce)
  const recent = [...expenses]
    .sort((a, b) => new Date(b.date ?? b.createdAt) - new Date(a.date ?? a.createdAt))
    .slice(0, RECENT_LIMIT);

  const payerIds = [...new Set(recent.map((e) => e.paidBy.toString()))];
  const payers = await User.find({ _id: { $in: payerIds } }, 'name').lean();
  const payerName = Object.fromEntries(payers.map((u) => [u._id.toString(), u.name]));
  const groupName = Object.fromEntries(groups.map((g) => [g._id.toString(), g.name]));

  const recentExpenses = recent.map((e) => ({
    _id: e._id,
    description: e.description,
    amount: e.amount,
    currency: e.currency ?? 'TRY',
    originalAmount: e.originalAmount ?? e.amount,
    date: e.date ?? e.createdAt,
    group: { _id: e.group, name: groupName[e.group.toString()] },
    paidBy: { id: e.paidBy.toString(), name: payerName[e.paidBy.toString()] ?? 'Deleted user' },
  }));

  res.json({ toReceive, toPay, net: toReceive - toPay, groups: groupSummaries, recentExpenses });
});

export default router;
