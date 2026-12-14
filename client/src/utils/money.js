// money.js — helpers for showing and reading money (Module B, Azra)
// The backend always works in kuruş (integers): 125,50 ₺ → 12550

const SYMBOLS = { TRY: '₺', EUR: '€', USD: '$', GBP: '£' };

// 12550 → "125,50 ₺"
export function formatMoney(kurus, currency = 'TRY') {
  const value = (kurus / 100).toLocaleString('tr-TR', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  return `${value} ${SYMBOLS[currency] || currency}`;
}

// "1.250,50" or "1250.50" → 125050 (returns null if the text is not a valid positive amount)
export function toKurus(text) {
  let clean = String(text).trim().replace(/\s/g, '');
  if (clean.includes(',')) clean = clean.replace(/\./g, '').replace(',', '.'); // Turkish format
  const number = Number(clean);
  if (!clean || !Number.isFinite(number) || number <= 0) return null;
  return Math.round(number * 100);
}

// 12550 → "125,50" (for filling an input when editing)
export function kurusToInput(kurus) {
  return (kurus / 100).toFixed(2).replace('.', ',');
}

// ---------- Bakiye ve rapor yardımcıları (Module C, Berra Ceyda) ----------

// Signed amount: 26000 → "+ 260,00 ₺", -4500 → "− 45,00 ₺", 0 → "0,00 ₺"
export function formatSigned(kurus) {
  if (!kurus) return formatMoney(0);
  return `${kurus > 0 ? '+' : '−'} ${formatMoney(Math.abs(kurus))}`;
}

// CSS class for a balance: green (will receive) / red (owes) / grey (settled)
export function balanceClass(kurus) {
  if (kurus > 0) return 'amount-positive';
  if (kurus < 0) return 'amount-negative';
  return 'amount-zero';
}

// "2026-11" → "Nov" (or "Nov 2026" with withYear)
export function formatMonth(key, withYear = false) {
  const [y, m] = key.split('-').map(Number);
  const date = new Date(y, m - 1, 1);
  return date.toLocaleDateString('en-GB', withYear ? { month: 'short', year: 'numeric' } : { month: 'short' });
}

// ISO date → "21 Nov"
export function formatShortDate(value) {
  return new Date(value).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}
