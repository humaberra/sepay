// ExpenseFormPage.jsx — "Add expense" and "Edit expense" pages (Module B, Azra)
//   /groups/:id/expenses/new  → mode="new",  :id is the GROUP id
//   /expenses/:id/edit        → mode="edit", :id is the EXPENSE id
import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import ExpenseForm from '../components/ExpenseForm.jsx';

export default function ExpenseFormPage({ mode }) {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [group, setGroup] = useState(null);
  const [expense, setExpense] = useState(null);
  const [loadError, setLoadError] = useState('');
  const [submitError, setSubmitError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Load the group (and the expense when editing)
  useEffect(() => {
    async function load() {
      try {
        if (mode === 'edit') {
          const exp = await api.get(`/expenses/${id}`);
          setExpense(exp);
          setGroup(await api.get(`/groups/${exp.group}`));
        } else {
          setGroup(await api.get(`/groups/${id}`));
        }
      } catch (err) {
        setLoadError(err.message);
      }
    }
    load();
  }, [id, mode]);

  async function handleSubmit(payload) {
    setSubmitting(true);
    setSubmitError('');
    try {
      if (mode === 'edit') await api.put(`/expenses/${id}`, payload);
      else await api.post(`/groups/${group._id}/expenses`, payload);
      navigate(`/groups/${group._id}`, { state: { toast: mode === 'edit' ? 'Expense updated' : 'Expense added' } });
    } catch (err) {
      setSubmitError(err.message); // message from the backend, e.g. "Katılımcılardan biri grubun üyesi değil"
    } finally {
      setSubmitting(false);
    }
  }

  if (loadError) return <div className="page"><p className="error">{loadError}</p></div>;
  if (!group) return <div className="page"><p>Loading…</p></div>;

  return (
    <div className="page page-narrow">
      <h1>{mode === 'edit' ? 'Edit expense' : 'Add expense'}</h1>
      <p className="muted">{group.name}</p>
      {submitError && <p className="error banner">{submitError}</p>}
      <ExpenseForm
        members={group.members}
        initial={expense || undefined}
        defaultPayer={user?.id}
        onSubmit={handleSubmit}
        onCancel={() => navigate(`/groups/${group._id}`)}
        submitting={submitting}
      />
    </div>
  );
}
