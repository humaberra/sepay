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
