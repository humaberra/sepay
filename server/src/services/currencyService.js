// currencyService.js — Module B (Azra)
// Converts EUR / USD / GBP to TRY using the Frankfurter API (free, no API key).
// Docs: https://frankfurter.dev
import { httpError } from '../utils/httpError.js';

const API_URL = 'https://api.frankfurter.dev/v2/rate';
const SUPPORTED = ['TRY', 'EUR', 'USD', 'GBP'];

// How many TRY is 1 unit of the currency? (e.g. EUR → 38.25)
export async function getRateToTRY(currency) {
  if (!SUPPORTED.includes(currency)) {
    throw httpError(400, `Desteklenmeyen para birimi: ${currency}`);
  }
  if (currency === 'TRY') return 1;

  let data;
  try {
    const res = await fetch(`${API_URL}/${currency.toLowerCase()}/try`, {
      signal: AbortSignal.timeout(5000), // give up after 5 seconds
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    data = await res.json();
  } catch (err) {
    console.error('Frankfurter error:', err.message);
    throw httpError(503, 'Döviz kuru şu an alınamıyor. Kuru elle girebilirsiniz.');
  }

  const rate = Number(data.rate);
  if (!Number.isFinite(rate) || rate <= 0) {
    throw httpError(503, 'Döviz kuru şu an alınamıyor. Kuru elle girebilirsiniz.');
  }
  return rate;
}

// Converts the original amount (cents) to TRY kuruş.
// If manualRate is given, the API is not called (used when the API is down).
export async function convertToTRY(originalAmount, currency = 'TRY', manualRate) {
  if (!Number.isInteger(originalAmount) || originalAmount <= 0) {
    throw httpError(400, 'Tutar pozitif bir tam sayı (kuruş) olmalı');
  }

  let rate;
  if (currency === 'TRY') {
    rate = 1;
  } else if (manualRate !== undefined && manualRate !== null && manualRate !== '') {
    rate = Number(manualRate);
    if (!Number.isFinite(rate) || rate <= 0) throw httpError(400, 'Geçersiz döviz kuru');
  } else {
    rate = await getRateToTRY(currency);
  }

  return {
    amount: Math.round(originalAmount * rate), // TRY kuruş
    originalAmount,
    currency,
    exchangeRate: rate,
  };
}
