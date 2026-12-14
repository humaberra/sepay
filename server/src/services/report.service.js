// Rapor hesaplamaları (F9). Veritabanına dokunmaz; harcama listesini alır, özet çıkarır.
//
// Tüm tutarlar kuruş (TRY). Döviz harcamalarında da `amount` TRY karşılığıdır.

const id = (value) => (value?._id ?? value).toString();

// Tarihi Türkiye saatine göre "2026-11" biçimine çevirir (ay sınırında kayma olmasın).
const monthFormatter = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'Europe/Istanbul',
  year: 'numeric',
  month: '2-digit',
});
export function monthKey(date) {
  return monthFormatter.format(new Date(date)).slice(0, 7); // "2026-11-23" → "2026-11"
}

// "2026-09" → "2026-10" gibi bir sonraki ay
function nextMonth(key) {
  let [y, m] = key.split('-').map(Number);
  m += 1;
  if (m === 13) { m = 1; y += 1; }
  return `${y}-${String(m).padStart(2, '0')}`;
}

// Yüzde, 1 ondalık basamakla (ör. 45.3)
const percent = (part, total) => (total === 0 ? 0 : Math.round((part * 1000) / total) / 10);

// expenses: [{ amount, category, date, paidBy }]
// Dönen:
// {
//   total,
//   byCategory: [{ category, total, percent }]        büyükten küçüğe
//   byMonth:    [{ month: '2026-11', total }]          eskiden yeniye, aradaki boş aylar 0 ile
//   byMember:   [{ userId, paid, percent }]            büyükten küçüğe
// }
export function buildReport(expenses) {
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  const categoryTotals = {};
  const monthTotals = {};
  const memberTotals = {};

  for (const e of expenses) {
    const category = e.category || 'Other';
    categoryTotals[category] = (categoryTotals[category] ?? 0) + e.amount;

    const month = monthKey(e.date ?? e.createdAt ?? Date.now());
    monthTotals[month] = (monthTotals[month] ?? 0) + e.amount;

    const payer = id(e.paidBy);
    memberTotals[payer] = (memberTotals[payer] ?? 0) + e.amount;
  }

  const byCategory = Object.entries(categoryTotals)
    .map(([category, t]) => ({ category, total: t, percent: percent(t, total) }))
    .sort((a, b) => b.total - a.total);

  // Aylar: ilk harcamanın ayından son harcamanın ayına kadar, boş aylar dahil
  const months = Object.keys(monthTotals).sort();
  const byMonth = [];
  if (months.length > 0) {
    const last = months[months.length - 1];
    for (let m = months[0]; ; m = nextMonth(m)) {
      byMonth.push({ month: m, total: monthTotals[m] ?? 0 });
      if (m === last) break;
    }
  }

  const byMember = Object.entries(memberTotals)
    .map(([userId, paid]) => ({ userId, paid, percent: percent(paid, total) }))
    .sort((a, b) => b.paid - a.paid);

  return { total, byCategory, byMonth, byMember };
}
