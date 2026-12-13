// GroupPage.jsx — group detail page with 4 tabs (layout: Module B, Azra)
//   Expenses → Azra | Balances, Reports → Berra Ceyda | Settings → Hüma Berra
// The active tab is kept in the URL: /groups/123?tab=balances
import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { api } from '../api/client.js';
import ExpensesTab from '../components/ExpensesTab.jsx';
import Toast from '../components/Toast.jsx';
import '../styles/expenses.css';

const TYPE_ICONS = { Home: '🏠', Trip: '✈️', Project: '📁', Other: '👥' };

const TABS = [
  { key: 'expenses', label: 'Expenses' },
  { key: 'balances', label: 'Balances' },
  { key: 'reports', label: 'Reports' },
  { key: 'settings', label: 'Settings' },
];

// Temporary content until teammates add their tabs
function ComingSoon({ name }) {
  return <div className="card muted">{name} tab is coming soon.</div>;
}

export default function GroupPage() {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeTab = searchParams.get('tab') || 'expenses';

  const [group, setGroup] = useState(null);
  const [error, setError] = useState('');
  const [toast, setToast] = useState(location.state?.toast ? { type: 'success', message: location.state.toast } : null);

  // useCallback: keep the same function so Toast's timer doesn't restart on every render
  const closeToast = useCallback(() => setToast(null), []);

  // Remove the toast message from history so it doesn't show again on refresh
  useEffect(() => {
    if (location.state?.toast) navigate(location.pathname + location.search, { replace: true, state: null });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  useEffect(() => {
    api.get(`/groups/${id}`).then(setGroup).catch((err) => setError(err.message));
  }, [id]);

  if (error) return <div className="page"><p className="error">{error}</p></div>;
  if (!group) return <div className="page"><p>Loading…</p></div>;

  return (
    <div className="page">
      {/* ---------- Header ---------- */}
      <div className="group-header">
        <div>
          <h1>{TYPE_ICONS[group.type] || '👥'} {group.name}</h1>
          <p className="muted">
            {group.members.length} {group.members.length === 1 ? 'member' : 'members'} · invite code: <b className="invite-code">{group.inviteCode}</b>
          </p>
        </div>
        <Link to={`/groups/${group._id}/expenses/new`} className="btn btn-primary">+ Add expense</Link>
      </div>

      {/* ---------- Tabs ---------- */}
      <nav className="tabs">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            className={`tab ${activeTab === tab.key ? 'tab-active' : ''}`}
            onClick={() => setSearchParams({ tab: tab.key })}
          >
            {tab.label}
          </button>
        ))}
      </nav>

      {/* ---------- Tab content ---------- */}
      {activeTab === 'expenses' && <ExpensesTab group={group} showToast={setToast} />}
      {/* Berra Ceyda: replace with <BalancesTab group={group} showToast={setToast} /> */}
      {activeTab === 'balances' && <ComingSoon name="Balances" />}
      {/* Berra Ceyda: replace with <ReportsTab group={group} /> */}
      {activeTab === 'reports' && <ComingSoon name="Reports" />}
      {/* Hüma Berra: replace with <SettingsTab group={group} onChange={setGroup} /> */}
      {activeTab === 'settings' && <ComingSoon name="Settings" />}

      <Toast toast={toast} onClose={closeToast} />
    </div>
  );
}
