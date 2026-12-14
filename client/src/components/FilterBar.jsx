// FilterBar.jsx — search + member / category / date filters for the expense list (Module B, Azra)
// filters = { q, member, category, from, to }  — empty string means "no filter"
import { CATEGORIES } from './ExpenseForm.jsx';

export const EMPTY_FILTERS = { q: '', member: '', category: '', from: '', to: '' };

export default function FilterBar({ members, filters, onChange }) {
  // Update one field and keep the others
  const set = (field) => (e) => onChange({ ...filters, [field]: e.target.value });
  const hasFilter = Object.values(filters).some(Boolean);

  return (
    <div className="filter-bar">
      <input className="filter-search" placeholder="🔍 Search…" value={filters.q} onChange={set('q')} />

      <select value={filters.member} onChange={set('member')}>
        <option value="">All members</option>
        {members.map((m) => <option key={m._id} value={m._id}>{m.name}</option>)}
      </select>

      <select value={filters.category} onChange={set('category')}>
        <option value="">All categories</option>
        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
      </select>

      <input type="date" value={filters.from} onChange={set('from')} title="From" />
      <input type="date" value={filters.to} onChange={set('to')} title="To" />

      {hasFilter && (
        <button className="btn btn-secondary btn-small" onClick={() => onChange(EMPTY_FILTERS)}>Clear</button>
      )}
    </div>
  );
}
