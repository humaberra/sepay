// ExpenseItem.jsx — one row in the expense list (Module B, Azra)
import { Link } from 'react-router-dom';
import { formatMoney } from '../utils/money.js';

export default function ExpenseItem({ expense, onDelete }) {
  const date = new Date(expense.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' }); // "21 Nov"
  const people = expense.shares.length;

  return (
    <li className="expense-item">
      <div className="expense-info">
        <strong>{expense.description}</strong>
        <small className="muted">
          {expense.category} · {expense.paidBy?.name || 'Unknown'} paid · {people} {people === 1 ? 'person' : 'people'} · {date}
        </small>
      </div>

      <div className="expense-amount">
        <strong>{formatMoney(expense.amount)}</strong>
        {/* For foreign currency, also show the original amount */}
        {expense.currency !== 'TRY' && (
          <small className="muted">{formatMoney(expense.originalAmount, expense.currency)}</small>
        )}
      </div>

      <div className="expense-actions">
        <Link to={`/expenses/${expense._id}/edit`} className="icon-btn" title="Edit">✎</Link>
        <button className="icon-btn" title="Delete" onClick={() => onDelete(expense)}>🗑</button>
      </div>
    </li>
  );
}
