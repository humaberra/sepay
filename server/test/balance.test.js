// Modül C birim testleri. Çalıştırmak için: cd server && npm test
// Node'un kendi test aracı (node:test) kullanılır, ek paket gerekmez.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { simplifyDebts } from '../src/services/simplify.js';
import { calculateBalances, countPaymentsWithoutSimplification } from '../src/services/balance.service.js';
import { buildReport, monthKey } from '../src/services/report.service.js';

const sum = (list) => list.reduce((s, x) => s + x, 0);

// Ödemeleri bakiyelere uygulayınca herkes 0'a iniyor mu?
function applyPayments(balances, payments) {
  const result = { ...balances };
  for (const p of payments) {
    result[p.from] += p.amount;
    result[p.to] -= p.amount;
  }
  return result;
}

test('sadeleştirme: proposal örneği (Ali +260, Can −120, Deniz −140) → 2 ödeme', () => {
  const balances = { ali: 26000, ayse: 0, can: -12000, deniz: -14000 };
  const payments = simplifyDebts(balances);
  assert.deepEqual(payments, [
    { from: 'deniz', to: 'ali', amount: 14000 },
    { from: 'can', to: 'ali', amount: 12000 },
  ]);
});

test('sadeleştirme: herkes 0 ise ödeme yok', () => {
  assert.deepEqual(simplifyDebts({ a: 0, b: 0 }), []);
  assert.deepEqual(simplifyDebts({}), []);
});

test('sadeleştirme: ödemeler sonrası herkes sıfırlanır ve en fazla n−1 ödeme çıkar', () => {
  const balances = { a: 5000, b: 3001, c: -2000, d: -4500, e: -1501 };
  assert.equal(sum(Object.values(balances)), 0);
  const payments = simplifyDebts(balances);
  assert.ok(payments.length <= 4);
  assert.ok(payments.every((p) => p.amount > 0 && Number.isInteger(p.amount)));
  assert.ok(Object.values(applyPayments(balances, payments)).every((v) => v === 0));
});

test('sadeleştirme: rastgele 200 senaryoda her zaman dengeye ulaşır', () => {
  for (let run = 0; run < 200; run++) {
    const n = 2 + Math.floor(Math.random() * 7);
    const balances = {};
    let total = 0;
    for (let i = 0; i < n - 1; i++) {
      const v = Math.floor(Math.random() * 20001) - 10000;
      balances[`u${i}`] = v;
      total += v;
    }
    balances[`u${n - 1}`] = -total;
    const payments = simplifyDebts(balances);
    assert.ok(payments.length <= n - 1);
    assert.ok(Object.values(applyPayments(balances, payments)).every((v) => v === 0));
  }
});

test('bakiye: harcama ve geri ödemeden doğru hesaplanır', () => {
  // Ali 400 ₺ market öder, 4 kişi eşit böler (100'er)
  const expenses = [
    {
      paidBy: 'ali',
      amount: 40000,
      shares: ['ali', 'ayse', 'can', 'deniz'].map((u) => ({ user: u, amount: 10000 })),
    },
  ];
  const rows = calculateBalances(['ali', 'ayse', 'can', 'deniz'], expenses, []);
  assert.equal(rows.ali.balance, 30000);
  assert.equal(rows.ayse.balance, -10000);
  assert.equal(sum(Object.values(rows).map((r) => r.balance)), 0);

  // Ayşe, Ali'ye 100 ₺ öder → Ayşe 0, Ali +200
  const after = calculateBalances(['ali', 'ayse', 'can', 'deniz'], expenses, [
    { from: 'ayse', to: 'ali', amount: 10000 },
  ]);
  assert.equal(after.ayse.balance, 0);
  assert.equal(after.ali.balance, 20000);
});

test('bakiye: harcaması olmayan üye 0 ile listelenir, ObjectId benzeri değerler de çalışır', () => {
  const oid = (s) => ({ toString: () => s });
  const rows = calculateBalances(
    ['a', 'b', 'c'],
    [{ paidBy: oid('a'), amount: 1000, shares: [{ user: oid('a'), amount: 500 }, { user: oid('b'), amount: 500 }] }],
    []
  );
  assert.deepEqual(Object.keys(rows).sort(), ['a', 'b', 'c']);
  assert.equal(rows.c.balance, 0);
});

test('sadeleştirmesiz ödeme sayısı: karşılıklı borçlar birbirinden düşülür', () => {
  const expenses = [
    { paidBy: 'a', amount: 2000, shares: [{ user: 'a', amount: 1000 }, { user: 'b', amount: 1000 }] },
    { paidBy: 'b', amount: 2000, shares: [{ user: 'a', amount: 1000 }, { user: 'b', amount: 1000 }] },
    { paidBy: 'c', amount: 3000, shares: [{ user: 'a', amount: 1000 }, { user: 'b', amount: 1000 }, { user: 'c', amount: 1000 }] },
  ];
  // a↔b birbirini götürür; a→c ve b→c kalır
  assert.equal(countPaymentsWithoutSimplification(expenses, []), 2);
  // a, c'ye borcunu öderse 1 kalır
  assert.equal(countPaymentsWithoutSimplification(expenses, [{ from: 'a', to: 'c', amount: 1000 }]), 1);
});

test('rapor: kategori, ay ve üye toplamları', () => {
  const expenses = [
    { amount: 45000, category: 'Rent', date: new Date('2026-09-10'), paidBy: 'a' },
    { amount: 25000, category: 'Food', date: new Date('2026-11-02'), paidBy: 'b' },
    { amount: 30000, category: 'Rent', date: new Date('2026-11-20'), paidBy: 'a' },
  ];
  const report = buildReport(expenses);
  assert.equal(report.total, 100000);
  assert.deepEqual(report.byCategory, [
    { category: 'Rent', total: 75000, percent: 75 },
    { category: 'Food', total: 25000, percent: 25 },
  ]);
  // Ekim'de harcama yok ama grafikte 0 olarak görünmeli
  assert.deepEqual(report.byMonth, [
    { month: '2026-09', total: 45000 },
    { month: '2026-10', total: 0 },
    { month: '2026-11', total: 55000 },
  ]);
  assert.deepEqual(report.byMember, [
    { userId: 'a', paid: 75000, percent: 75 },
    { userId: 'b', paid: 25000, percent: 25 },
  ]);
});

test('rapor: ay Türkiye saatine göre belirlenir, yıl geçişi doğru', () => {
  // UTC 31 Ekim 22:30 = Türkiye 1 Kasım 01:30
  assert.equal(monthKey('2026-10-31T22:30:00Z'), '2026-11');
  const report = buildReport([
    { amount: 100, date: '2026-12-15', paidBy: 'a' },
    { amount: 100, date: '2027-02-15', paidBy: 'a' },
  ]);
  assert.deepEqual(report.byMonth.map((m) => m.month), ['2026-12', '2027-01', '2027-02']);
});

test('rapor: boş grup', () => {
  assert.deepEqual(buildReport([]), { total: 0, byCategory: [], byMonth: [], byMember: [] });
});
