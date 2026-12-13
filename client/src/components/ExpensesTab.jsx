// ExpensesTab.jsx — "Expenses" tab of the group page (Module B, Azra)
// Loads the expenses with the selected filters and handles deleting.
import { useEffect, useState } from 'react';
import { api } from '../api/client.js';
import FilterBar, { EMPTY_FILTERS } from './FilterBar.jsx';
import ExpenseList from './ExpenseList.jsx';
import Modal from './Modal.jsx';

export default function ExpensesTab({ group, showToast }) {
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null); // the expense waiting for delete confirmation
  const [deleting, setDeleting] = useState(false);

  // Reload whenever a filter changes (wait 300 ms so we don't send a request on every key press)
  useEffect(() => {
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        // Only add filters that have a value: ?member=..&category=Food
        const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
        const query = params.toString() ? `?${params}` : '';
        setExpenses(await api.get(`/groups/${group._id}/expenses${query}`));
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [filters, group._id]);

  async function confirmDelete() {
    setDeleting(true);
    try {
      await api.del(`/expenses/${toDelete._id}`);
      setExpenses((list) => list.filter((e) => e._id !== toDelete._id)); // remove it from the screen
      showToast({ type: 'success', message: 'Expense deleted' });
    } catch (err) {
      showToast({ type: 'error', message: err.message });
    } finally {
      setDeleting(false);
      setToDelete(null);
    }
  }

  return (
    <div className="card">
      <FilterBar members={group.members} filters={filters} onChange={setFilters} />

      {error && <p className="error">{error}</p>}
      {loading ? <p className="muted">Loading…</p> : <ExpenseList expenses={expenses} onDelete={setToDelete} />}

      <Modal
        open={!!toDelete}
        title="Delete expense?"
        message={toDelete ? `"${toDelete.description}" will be deleted and balances will be recalculated.` : ''}
        confirmText="Delete"
        danger
        busy={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </div>
  );
}
