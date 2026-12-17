import { useState } from 'react';
import Avatar from '../Avatar.jsx';
import { formatMoney } from '../../utils/money.js';

// One payment suggested by the debt simplification algorithm: "Deniz → Ali 140,00 ₺"
// "Mark as paid" asks for confirmation first, then calls onMarkPaid(suggestion).
export default function SettlementSuggestion({ suggestion, onMarkPaid, currentUserId }) {
  const { from, to, amount } = suggestion;
  const [confirming, setConfirming] = useState(false);
  const [saving, setSaving] = useState(false);

  const youPay = from.id === currentUserId;
  const youReceive = to.id === currentUserId;

  async function handleConfirm() {
    setSaving(true);
    try {
      await onMarkPaid(suggestion);
    } finally {
      setSaving(false);
      setConfirming(false);
    }
  }

  return (
    <li className={`suggestion ${youPay ? 'suggestion-you-pay' : ''} ${youReceive ? 'suggestion-you-receive' : ''}`}>
      <div className="suggestion-people">
        <Avatar name={from.name} color={from.avatarColor} size={28} />
        <span>{youPay ? 'You' : from.name}</span>
        <span className="suggestion-arrow" aria-label="pays">→</span>
        <Avatar name={to.name} color={to.avatarColor} size={28} />
        <span>{youReceive ? 'You' : to.name}</span>
      </div>
      <div className="suggestion-amount">{formatMoney(amount)}</div>

      {confirming ? (
        <div className="suggestion-confirm">
          <span className="mc-small">Was this payment made?</span>
          <button className="btn btn-primary btn-small" onClick={handleConfirm} disabled={saving}>
            {saving ? 'Saving…' : 'Yes'}
          </button>
          <button className="btn btn-secondary btn-small" onClick={() => setConfirming(false)} disabled={saving}>
            Cancel
          </button>
        </div>
      ) : (
        <button className="btn btn-secondary btn-small" onClick={() => setConfirming(true)}>
          Mark as paid
        </button>
      )}
    </li>
  );
}
