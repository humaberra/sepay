import Avatar from '../Avatar.jsx';
import { formatSigned, balanceClass } from '../../utils/money.js';

// Net balance of every member: green = will receive, red = owes.
// balances: the "balances" array from GET /api/groups/:id/balances
export default function BalanceList({ balances, currentUserId }) {
  return (
    <ul className="balance-list">
      {balances.map((b) => (
        <li key={b.user.id} className="balance-row">
          <Avatar name={b.user.name} color={b.user.avatarColor} />
          <span className="balance-name">
            {b.user.name}
            {b.user.id === currentUserId && <span className="mc-muted"> (you)</span>}
            {!b.isMember && <span className="mc-muted mc-small"> · left the group</span>}
          </span>
          <span className={`balance-amount ${balanceClass(b.balance)}`}>{formatSigned(b.balance)}</span>
        </li>
      ))}
    </ul>
  );
}
