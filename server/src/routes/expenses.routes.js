// routes/expenses.js — Module B (Azra): expense endpoints
//
//   GET    /api/groups/:groupId/expenses   → list a group's expenses (with filters)
//   POST   /api/groups/:groupId/expenses   → add an expense
//   GET    /api/expenses/:id               → get one expense (for the edit page)
//   PUT    /api/expenses/:id               → edit an expense
//   DELETE /api/expenses/:id               → delete an expense
//
// Request body (POST/PUT), amounts in KURUŞ:
//   { description, category, date, currency, originalAmount, exchangeRate?, paidBy, participants: [userId] }
//   exchangeRate is only sent when the user enters the rate manually.
import { Router } from 'express';
import mongoose from 'mongoose';
import Expense, { CATEGORIES } from '../models/Expense.js';
import { requireAuth } from '../middleware/auth.js';
import { requireGroupMember, loadGroupAsMember } from '../middleware/membership.js';
import { splitEqually } from '../services/splitService.js';
import { convertToTRY } from '../services/currencyService.js';
import { httpError } from '../utils/httpError.js';

const router = Router();

// Replace user ids with name + avatar color so the UI can show names
const withUsers = [
  { path: 'paidBy', select: 'name avatarColor' },
  { path: 'shares.user', select: 'name avatarColor' },
];

// Validates form data, converts currency and calculates the shares
async function buildExpenseData(body, group, oldExpense) {
  const { description, category, date, paidBy, participants } = body;
  const currency = body.currency || 'TRY';
  const originalAmount = Number(body.originalAmount);

  if (!description || !description.trim()) throw httpError(400, 'Description is required');
  if (category && !CATEGORIES.includes(category)) throw httpError(400, `Invalid category: ${category}`);

  // Are the payer and all participants members of this group?
  const memberIds = group.members.map((m) => m.toString());
  if (!memberIds.includes(String(paidBy))) throw httpError(400, 'The payer is not a member of this group');
  if (!Array.isArray(participants) || participants.length === 0) {
    throw httpError(400, 'Select at least one participant');
  }
  if (participants.some((p) => !memberIds.includes(String(p)))) {
    throw httpError(400, 'One of the participants is not a member of this group');
  }

  // When editing, keep the old rate if the currency did not change (old expenses must not change)
  let rate = body.exchangeRate;
  if (oldExpense && !rate && oldExpense.currency === currency) rate = oldExpense.exchangeRate;

  const converted = await convertToTRY(originalAmount, currency, rate);

  return {
    description: description.trim(),
    category,
    date: date || Date.now(),
    paidBy,
    ...converted, // amount (TRY kuruş), originalAmount, currency, exchangeRate
    shares: splitEqually(converted.amount, participants, paidBy),
  };
}

// Finds the expense and checks that the user is a member of its group
async function findExpenseForMember(id, userId) {
  if (!mongoose.isValidObjectId(id)) throw httpError(404, 'Expense not found');
  const expense = await Expense.findById(id);
  if (!expense) throw httpError(404, 'Expense not found');
  const group = await loadGroupAsMember(expense.group, userId);
  return { expense, group };
}

// "2026-11-01" → Date (UTC midnight). Invalid text → 400 instead of a database error
function parseDay(text) {
  const date = new Date(text);
  if (Number.isNaN(date.getTime())) throw httpError(400, `Invalid date: ${text}`);
  return date;
}

// Escape special characters like "(" so the search does not crash
function escapeRegex(text) {
  return text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// ---------- LIST + FILTER ----------
// Example: /api/groups/123/expenses?member=abc&category=Food&from=2026-11-01&to=2026-11-30&q=market
router.get('/groups/:groupId/expenses', requireAuth, requireGroupMember, async (req, res) => {
  const { member, category, from, to, q } = req.query;
  const filter = { group: req.group._id };

  if (member) {
    if (!mongoose.isValidObjectId(member)) throw httpError(400, 'Invalid member filter');
    filter.$or = [{ paidBy: member }, { 'shares.user': member }]; // payer or participant
  }
  if (category) filter.category = category;
  if (from || to) {
    filter.date = {};
    // Dates are saved as UTC midnight ("2026-11-01" → 2026-11-01T00:00Z), so the range uses UTC too
    if (from) filter.date.$gte = parseDay(from);
    if (to) {
      const end = parseDay(to);
      end.setUTCHours(23, 59, 59, 999); // include the whole end day
      filter.date.$lte = end;
    }
  }
  if (q) filter.description = { $regex: escapeRegex(q), $options: 'i' }; // case-insensitive

  const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 }).populate(withUsers);
  res.json(expenses);
});

// ---------- ADD ----------
router.post('/groups/:groupId/expenses', requireAuth, requireGroupMember, async (req, res) => {
  const data = await buildExpenseData(req.body, req.group);
  const expense = await Expense.create({ ...data, group: req.group._id, createdBy: req.user.id });
  await expense.populate(withUsers);
  res.status(201).json(expense);
});

// ---------- GET ONE ----------
router.get('/expenses/:id', requireAuth, async (req, res) => {
  const { expense } = await findExpenseForMember(req.params.id, req.user.id);
  await expense.populate(withUsers);
  res.json(expense);
});

// ---------- EDIT ----------
router.put('/expenses/:id', requireAuth, async (req, res) => {
  const { expense, group } = await findExpenseForMember(req.params.id, req.user.id);

  // Fields that are not sent keep their old values
  const body = {
    description: expense.description,
    category: expense.category,
    date: expense.date,
    currency: expense.currency,
    originalAmount: expense.originalAmount,
    paidBy: expense.paidBy.toString(),
    participants: expense.shares.map((s) => s.user.toString()),
    ...req.body,
  };

  const data = await buildExpenseData(body, group, expense);
  expense.set(data);
  await expense.save();
  await expense.populate(withUsers);
  res.json(expense);
});

// ---------- DELETE ----------
router.delete('/expenses/:id', requireAuth, async (req, res) => {
  const { expense } = await findExpenseForMember(req.params.id, req.user.id);
  await expense.deleteOne();
  res.json({ message: 'Expense deleted' });
});

export default router;
