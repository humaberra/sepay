// ExpenseForm.jsx — shared form for adding AND editing an expense (Module B, Azra)
//
// Props:
//   members   → group members [{ _id, name }]
//   initial   → existing expense when editing (undefined when adding)
//   defaultPayer → id of the logged-in user (pre-selected as "Paid by")
//   onSubmit(payload) → called with the data to send to the backend
//   onCancel  → called when "Cancel" is clicked
//   submitting → true while the request is being sent
import { useEffect, useState } from 'react';
import { formatMoney, toKurus, kurusToInput } from '../utils/money.js';
import '../styles/expenses.css';

export const CATEGORIES = ['Food', 'Rent', 'Bills', 'Transport', 'Shopping', 'Entertainment', 'Other'];
const CURRENCIES = ['TRY', 'EUR', 'USD', 'GBP'];

// Today's date in the user's LOCAL time, e.g. "2026-12-13"
// (toISOString() would give yesterday's date between 00:00 and 03:00 in Turkey)
const today = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

export default function ExpenseForm({ members, initial, defaultPayer, onSubmit, onCancel, submitting }) {
  // ---------- Form fields ----------
  const [description, setDescription] = useState(initial?.description || '');
  const [amountText, setAmountText] = useState(initial ? kurusToInput(initial.originalAmount) : '');
  const [currency, setCurrency] = useState(initial?.currency || 'TRY');
  const [category, setCategory] = useState(initial?.category || 'Food');
  const [date, setDate] = useState(initial ? initial.date.slice(0, 10) : today());
  const [paidBy, setPaidBy] = useState(initial?.paidBy?._id || defaultPayer || members[0]?._id);
  const [participants, setParticipants] = useState(
    initial ? initial.shares.map((s) => s.user._id) : members.map((m) => m._id) // everyone by default
  );
  const [manualRate, setManualRate] = useState('');
  const [errors, setErrors] = useState({});

  // ---------- Exchange rate for the live preview ----------
  const [liveRate, setLiveRate] = useState(1);
  const [rateFailed, setRateFailed] = useState(false);

  useEffect(() => {
    setRateFailed(false);
    if (currency === 'TRY') return setLiveRate(1);
    // When editing and the currency did not change, show the rate that was saved
    if (initial && initial.currency === currency) return setLiveRate(initial.exchangeRate);

    setLiveRate(null);
    fetch(`https://api.frankfurter.dev/v2/rate/${currency.toLowerCase()}/try`)
      .then((res) => (res.ok ? res.json() : Promise.reject()))
      .then((data) => setLiveRate(Number(data.rate)))
      .catch(() => setRateFailed(true)); // the user can type the rate manually
  }, [currency, initial]);

  // ---------- Live preview: TRY amount and per-person share ----------
  const amount = toKurus(amountText); // original amount in kuruş/cents
  const rate = manualRate ? Number(manualRate.replace(',', '.')) : liveRate;
  const tryAmount = amount && rate ? Math.round(amount * rate) : null;
  const perPerson = tryAmount && participants.length ? Math.floor(tryAmount / participants.length) : null;

  // Tick / untick a participant
  function toggleParticipant(id) {
    setParticipants((list) => (list.includes(id) ? list.filter((p) => p !== id) : [...list, id]));
  }

  function handleSubmit(e) {
    e.preventDefault();

    // Simple validation before sending
    const newErrors = {};
    if (!description.trim()) newErrors.description = 'Description is required';
    if (!amount) newErrors.amount = 'Enter a valid amount, e.g. 400,00';
    if (participants.length === 0) newErrors.participants = 'Select at least one person';
    if (currency !== 'TRY' && !rate) newErrors.rate = 'Exchange rate could not be loaded, please enter it';
    setErrors(newErrors);
    if (Object.keys(newErrors).length > 0) return;

    const payload = {
      description: description.trim(),
      originalAmount: amount,
      currency,
      category,
      date,
      paidBy,
      participants,
    };
    if (currency !== 'TRY' && manualRate) payload.exchangeRate = rate; // only send if typed by the user
    onSubmit(payload);
  }

  return (
    <form className="card expense-form" onSubmit={handleSubmit} noValidate>
      <label className="field">
        <span>Description</span>
        <input value={description} onChange={(e) => setDescription(e.target.value)} placeholder="Groceries" maxLength={100} />
        {errors.description && <small className="error">{errors.description}</small>}
      </label>

      <div className="row">
        <label className="field grow">
          <span>Amount</span>
          <input value={amountText} onChange={(e) => setAmountText(e.target.value)} placeholder="400,00" inputMode="decimal" />
          {errors.amount && <small className="error">{errors.amount}</small>}
        </label>
        <label className="field">
          <span>Currency</span>
          <select value={currency} onChange={(e) => { setCurrency(e.target.value); setManualRate(''); }}>
            {CURRENCIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
      </div>

      {/* Only shown for foreign currencies */}
      {currency !== 'TRY' && (
        <div className="rate-box">
          {liveRate && !manualRate && <span>1 {currency} = {liveRate.toFixed(4)} ₺</span>}
          {rateFailed && !manualRate && <span className="error">Live rate is not available.</span>}
          {!liveRate && !rateFailed && <span>Loading rate…</span>}
          <label className="field">
            <span>Enter rate manually (optional)</span>
            <input value={manualRate} onChange={(e) => setManualRate(e.target.value)} placeholder="e.g. 36,50" inputMode="decimal" />
          </label>
          {errors.rate && <small className="error">{errors.rate}</small>}
        </div>
      )}

      <div className="row">
        <label className="field grow">
          <span>Category</span>
          <select value={category} onChange={(e) => setCategory(e.target.value)}>
            {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
        </label>
        <label className="field grow">
          <span>Date</span>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        </label>
      </div>

      <label className="field">
        <span>Paid by</span>
        <select value={paidBy} onChange={(e) => setPaidBy(e.target.value)}>
          {members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
        </select>
      </label>

      <fieldset className="field">
        <span>Split equally between</span>
        <div className="chips">
          {members.map((m) => (
            <label key={m._id} className={`chip ${participants.includes(m._id) ? 'chip-on' : ''}`}>
              <input type="checkbox" checked={participants.includes(m._id)} onChange={() => toggleParticipant(m._id)} />
              {m.name}
            </label>
          ))}
        </div>
        {errors.participants && <small className="error">{errors.participants}</small>}
      </fieldset>

      {/* Live "per person" preview */}
      <div className="preview">
        {currency !== 'TRY' && tryAmount && <div>Total in TRY: <b>{formatMoney(tryAmount)}</b></div>}
        <div>Each person pays: <b>{perPerson ? formatMoney(perPerson) : '—'}</b></div>
      </div>

      <div className="actions">
        <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
        <button type="submit" className="btn btn-primary" disabled={submitting}>
          {submitting ? 'Saving…' : 'Save expense'}
        </button>
      </div>
    </form>
  );
}
