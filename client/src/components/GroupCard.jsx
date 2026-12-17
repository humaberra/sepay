import { Link } from 'react-router-dom';
import { formatMoney } from '../utils/money.js';

const TYPE_ICONS = { Home: '🏠', Trip: '✈️', Project: '📁', Other: '👥' };

// Group card on the Dashboard (Module C, Berra Ceyda):
// group name, member count, type and the user's balance in this group.
// group: { _id, name, type, memberCount, myBalance }  (from GET /api/dashboard)
export default function GroupCard({ group }) {
  const { _id, name, type, memberCount, myBalance } = group;

  let status;
  if (myBalance > 0) status = <span className="amount-positive">you get {formatMoney(myBalance)}</span>;
  else if (myBalance < 0) status = <span className="amount-negative">you owe {formatMoney(-myBalance)}</span>;
  else status = <span className="amount-zero">settled ✓</span>;

  return (
    <Link to={`/groups/${_id}`} className="card group-card">
      <div className="group-card-title">
        <span aria-hidden="true">{TYPE_ICONS[type] ?? TYPE_ICONS.Other}</span>
        {name}
      </div>
      <div className="mc-muted">
        {memberCount} {memberCount === 1 ? 'member' : 'members'} · {type}
      </div>
      <div className="group-card-balance">{status}</div>
    </Link>
  );
}
