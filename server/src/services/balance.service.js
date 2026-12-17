import mongoose from 'mongoose';
import User from '../models/User.js';
import Settlement from '../models/Settlement.js';
import { simplifyDebts } from './simplify.js';

// Bakiye hesaplama (F5).
//
// Bir üyenin net bakiyesi:
//   ödediği harcamalar − harcamalardaki payı + yaptığı geri ödemeler − aldığı geri ödemeler
//   pozitif → para alacak (yeşil), negatif → para borçlu (kırmızı)
//
// Bakiyeler veritabanında SAKLANMAZ. Her istekte harcamalardan ve settlement'lardan
// yeniden hesaplanır; böylece bir harcama düzenlense/silinse bile bakiye hiç bozulmaz.

const id = (value) => (value?._id ?? value).toString();

// ---------- Saf (veritabanına dokunmayan) fonksiyonlar: test edilebilir ----------

// memberIds: grubun mevcut üyeleri (string dizisi)
// expenses:  [{ paidBy, amount, shares: [{ user, amount }] }]  (tutarlar kuruş)
// settlements: [{ from, to, amount }]
// Dönen: { [userId]: { paid, share, sent, received, balance } }
export function calculateBalances(memberIds, expenses, settlements) {
  const rows = {};
  const row = (userId) => {
    if (!rows[userId]) rows[userId] = { paid: 0, share: 0, sent: 0, received: 0, balance: 0 };
    return rows[userId];
  };

  // Gruptaki herkes listede olsun (hiç harcaması olmayan da 0 ile görünsün).
  memberIds.forEach((m) => row(id(m)));

  for (const expense of expenses) {
    row(id(expense.paidBy)).paid += expense.amount;
    for (const share of expense.shares ?? []) {
      row(id(share.user)).share += share.amount;
    }
  }

  for (const s of settlements) {
    row(id(s.from)).sent += s.amount; // ödeyenin borcu azalır
    row(id(s.to)).received += s.amount; // alanın alacağı azalır
  }

  for (const r of Object.values(rows)) {
    r.balance = r.paid - r.share + r.sent - r.received;
  }
  return rows;
}

// Sadeleştirme OLMASAYDI kaç ödeme gerekirdi? (ekrandaki "Without simplification
// these debts would need N payments" yazısı için)
// Her harcamada katılımcı, ödeyene kendi payını borçlanır. Aynı iki kişi arasındaki
// borçlar birbirinden düşülür; sıfır olmayan her ikili bir ödeme sayılır.
export function countPaymentsWithoutSimplification(expenses, settlements) {
  const net = {}; // "a|b" (a < b) → a'nın b'ye net borcu (negatifse b, a'ya borçlu)
  const add = (debtor, creditor, amount) => {
    if (debtor === creditor) return;
    if (debtor < creditor) net[`${debtor}|${creditor}`] = (net[`${debtor}|${creditor}`] ?? 0) + amount;
    else net[`${creditor}|${debtor}`] = (net[`${creditor}|${debtor}`] ?? 0) - amount;
  };

  for (const expense of expenses) {
    for (const share of expense.shares ?? []) add(id(share.user), id(expense.paidBy), share.amount);
  }
  // Geri ödeme, borcun ters yönünde bir harekettir.
  for (const s of settlements) add(id(s.to), id(s.from), s.amount);

  return Object.values(net).filter((v) => v !== 0).length;
}

// ---------- Veritabanı fonksiyonları ----------

// Bir grubun harcamalarını okur.
// Not: Expense modeli Modül B'dedir (Azra). Dosyaları birbirine bağımlı olmasın diye
// koleksiyonu doğrudan okuyoruz; alan adları ekip sözleşmesindeki şemayla aynı:
// { group, paidBy, amount, shares: [{ user, amount }], category, date, description }
export function findGroupExpenses(groupId, filter = {}) {
  return mongoose.connection
    .collection('expenses')
    .find({ group: new mongoose.Types.ObjectId(id(groupId)), ...filter })
    .toArray();
}

// GET /api/groups/:groupId/balances için tüm veriyi hazırlar.
export async function getGroupBalances(group) {
  const memberIds = group.members.map(id);
  const [expenses, settlements] = await Promise.all([
    findGroupExpenses(group._id),
    Settlement.find({ group: group._id }).lean(),
  ]);

  const rows = calculateBalances(memberIds, expenses, settlements);

  // Gruptan ayrılmış ama eski harcamalarda adı geçen kişiler de olabilir; hepsinin adını çek.
  const users = await User.find({ _id: { $in: Object.keys(rows) } }, 'name avatarColor').lean();
  const userInfo = {};
  for (const u of users) userInfo[id(u)] = { id: id(u), name: u.name, avatarColor: u.avatarColor };
  const info = (userId) => userInfo[userId] ?? { id: userId, name: 'Deleted user', avatarColor: '#94a3b8' };

  const balances = Object.entries(rows)
    .map(([userId, r]) => ({ user: info(userId), isMember: memberIds.includes(userId), ...r }))
    // Gruptan ayrılmış ve hesabı kapalı olanları gösterme
    .filter((b) => b.isMember || b.balance !== 0)
    .sort((a, b) => b.balance - a.balance);

  const onlyBalances = Object.fromEntries(Object.entries(rows).map(([k, r]) => [k, r.balance]));
  const suggestions = simplifyDebts(onlyBalances).map((p) => ({
    from: info(p.from),
    to: info(p.to),
    amount: p.amount,
  }));

  return {
    balances,
    suggestions,
    paymentsWithoutSimplification: countPaymentsWithoutSimplification(expenses, settlements),
  };
}

// Dashboard için: kullanıcının bir gruptaki net bakiyesi.
export async function getUserBalanceInGroup(group, userId) {
  const [expenses, settlements] = await Promise.all([
    findGroupExpenses(group._id),
    Settlement.find({ group: group._id }).lean(),
  ]);
  const rows = calculateBalances(group.members.map(id), expenses, settlements);
  return rows[userId]?.balance ?? 0;
}
