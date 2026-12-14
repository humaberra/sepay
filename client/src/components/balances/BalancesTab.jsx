import { useCallback, useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import { useAuth } from '../../context/AuthContext.jsx';
import BalanceList from './BalanceList.jsx';
import SettlementSuggestion from './SettlementSuggestion.jsx';
import { formatMoney, formatShortDate } from '../../utils/money.js';
import '../../styles/module-c.css';

// "Balances" tab of the group page (F5, F6, F7 — Module C, Berra Ceyda).
// Used in GroupPage:  <BalancesTab group={group} showToast={setToast} />
export default function BalancesTab({ group, showToast }) {
  const groupId = group._id;
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [history, setHistory] = useState([]);
  const [showHistory, setShowHistory] = useState(false);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const [balances, settlements] = await Promise.all([
        api.get(`/groups/${groupId}/balances`),
        api.get(`/groups/${groupId}/settlements`),
      ]);
      setData(balances);
      setHistory(settlements);
      setError('');
    } catch (err) {
      setError(err.message);
    }
  }, [groupId]);

  useEffect(() => {
    load();
  }, [load]);

  async function markPaid({ from, to, amount }) {
    try {
      await api.post(`/groups/${groupId}/settlements`, { from: from.id, to: to.id, amount });
      showToast?.({ type: 'success', message: `${from.name} → ${to.name} ${formatMoney(amount)} marked as paid` });
      await load(); // balances update immediately
    } catch (err) {
      showToast?.({ type: 'error', message: err.message });
    }
  }

  if (error) return <p className="error-box">{error}</p>;
  if (!data) return <p className="mc-muted">Loading…</p>;

  const { balances, suggestions, paymentsWithoutSimplification } = data;

  return (
    <div className="balances-tab">
      <div className="balances-layout">
        <section className="card">
          <h3>Member balances</h3>
          <BalanceList balances={balances} currentUserId={user?.id} />
        </section>

        <section className="card">
          <h3>Suggested payments ({suggestions.length})</h3>
          {suggestions.length === 0 ? (
            <p className="all-settled">Everyone is settled up ✓</p>
          ) : (
            <>
              <ul className="suggestion-list">
                {suggestions.map((s) => (
                  <SettlementSuggestion
                    key={`${s.from.id}-${s.to.id}`}
                    suggestion={s}
                    currentUserId={user?.id}
                    onMarkPaid={markPaid}
                  />
                ))}
              </ul>
              {paymentsWithoutSimplification > suggestions.length && (
                <p className="mc-muted mc-small">
                  Without simplification these debts would need {paymentsWithoutSimplification} payments.
                </p>
              )}
            </>
          )}
        </section>
      </div>

      <section className="card">
        <button className="link-button" onClick={() => setShowHistory((v) => !v)}>
          Settlement history ({history.length}) {showHistory ? '▾' : '▸'}
        </button>
        {showHistory &&
          (history.length === 0 ? (
            <p className="mc-muted mc-small">No payments recorded yet.</p>
          ) : (
            <ul className="history-list">
              {history.map((s) => (
                <li key={s._id} className="history-row">
                  <span>
                    {s.from?.name ?? 'Deleted user'} → {s.to?.name ?? 'Deleted user'}
                  </span>
                  <span className="mc-muted mc-small">{formatShortDate(s.date)}</span>
                  <span className="history-amount">{formatMoney(s.amount)}</span>
                </li>
              ))}
            </ul>
          ))}
      </section>
    </div>
  );
}
