import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import GroupCard from '../components/GroupCard.jsx';
import { formatMoney, formatSigned, balanceClass, formatShortDate } from '../utils/money.js';
import '../styles/module-c.css';

// /dashboard — home page after login (F11, Module C, Berra Ceyda)
// 1) Three summary cards: you will receive, you owe, net balance
// 2) "My groups": a GroupCard for every group
// 3) Recent expenses from all groups
export default function DashboardPage() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false; // don't update state if the page was closed before the answer came
    api
      .get('/dashboard')
      .then((d) => !ignore && setData(d))
      .catch((err) => !ignore && setError(err.message));
    return () => {
      ignore = true;
    };
  }, []);

  if (error) return <main className="page dashboard"><p className="error-box">{error}</p></main>;
  if (!data) return <main className="page dashboard"><p className="mc-muted">Loading…</p></main>;

  return (
    <main className="page dashboard">
      <h1 className="page-title">Hi, {user?.name?.split(' ')[0]} 👋</h1>

      <section className="summary-cards">
        <div className="card summary-card">
          <div className="mc-muted">You will receive</div>
          <div className="summary-value amount-positive">{formatSigned(data.toReceive)}</div>
        </div>
        <div className="card summary-card">
          <div className="mc-muted">You owe</div>
          <div className="summary-value amount-negative">{formatSigned(-data.toPay)}</div>
        </div>
        <div className="card summary-card">
          <div className="mc-muted">Net balance</div>
          <div className={`summary-value ${balanceClass(data.net)}`}>{formatSigned(data.net)}</div>
        </div>
      </section>

      <section>
        <div className="section-header">
          <h2>My groups</h2>
          <div className="section-actions">
            <Link to="/groups/new" className="btn btn-primary">+ New group</Link>
            <Link to="/groups/join" className="btn btn-secondary">Join with code</Link>
          </div>
        </div>

        {data.groups.length === 0 ? (
          <div className="card empty-state">
            You are not in any group yet. Create a new group or join one with an invite code.
          </div>
        ) : (
          <div className="group-grid">
            {data.groups.map((g) => (
              <GroupCard key={g._id} group={g} />
            ))}
          </div>
        )}
      </section>

      <section>
        <h2>Recent expenses</h2>
        {data.recentExpenses.length === 0 ? (
          <div className="card empty-state">No expenses yet.</div>
        ) : (
          <ul className="card recent-list">
            {data.recentExpenses.map((e) => (
              <li key={e._id} className="recent-item">
                <div>
                  <div className="recent-title">{e.description}</div>
                  <div className="mc-muted mc-small">
                    <Link to={`/groups/${e.group._id}`}>{e.group.name}</Link> · paid by {e.paidBy.name} ·{' '}
                    {formatShortDate(e.date)}
                    {e.currency !== 'TRY' && <> · ({formatMoney(e.originalAmount, e.currency)} → TRY)</>}
                  </div>
                </div>
                <div className="recent-amount">{formatMoney(e.amount)}</div>
              </li>
            ))}
          </ul>
        )}
      </section>
    </main>
  );
}
