// ExpenseList.jsx — list of expenses with the total at the bottom (Module B, Azra)
import ExpenseItem from './ExpenseItem.jsx';
import { formatMoney } from '../utils/money.js';

export default function ExpenseList({ expenses, onDelete }) {
  if (expenses.length === 0) {
    return <p className="empty muted">No expenses found.</p>;
  }

  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  return (
    <>
      <ul className="expense-list">
        {expenses.map((e) => <ExpenseItem key={e._id} expense={e} onDelete={onDelete} />)}
      </ul>
      <p className="expense-total">Total: <strong>{formatMoney(total)}</strong></p>
    </>
  );
}
