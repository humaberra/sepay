import { useEffect, useState } from 'react';
import { api } from '../../api/client.js';
import Avatar from '../Avatar.jsx';
import CategoryBars from './CategoryBars.jsx';
import MonthlyBars from './MonthlyBars.jsx';
import { formatMoney } from '../../utils/money.js';
import '../../styles/module-c.css';

// "Reports" tab of the group page (F9 — Module C, Berra Ceyda).
// Used in GroupPage:  <ReportsTab group={group} />
export default function ReportsTab({ group }) {
  const groupId = group._id;
  const [report, setReport] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    let ignore = false;
    setReport(null);
    api
      .get(`/groups/${groupId}/reports`)
      .then((r) => !ignore && setReport(r))
      .catch((err) => !ignore && setError(err.message));
    return () => {
      ignore = true;
    };
  }, [groupId]);

  if (error) return <p className="error-box">{error}</p>;
  if (!report) return <p className="mc-muted">Loading…</p>;
  if (report.total === 0) {
    return <div className="card empty-state">Add some expenses to see reports.</div>;
  }

  return (
    <div className="reports-tab">
      <p className="mc-muted">
        Total spent: <strong className="text-strong">{formatMoney(report.total)}</strong>
      </p>

      <div className="reports-layout">
        <section className="card">
          <h3>Spending by category</h3>
          <CategoryBars items={report.byCategory} />
        </section>

        <section className="card">
          <h3>Spending by month</h3>
          <MonthlyBars items={report.byMonth} />
        </section>
      </div>

      <section className="card">
        <h3>Total paid by each member</h3>
        <ul className="member-totals">
          {report.byMember.map((m) => (
            <li key={m.user.id} className="balance-row">
              <Avatar name={m.user.name} color={m.user.avatarColor} />
              <span className="balance-name">{m.user.name}</span>
              <span className="mc-muted mc-small">{m.percent}%</span>
              <span className="balance-amount">{formatMoney(m.paid)}</span>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
