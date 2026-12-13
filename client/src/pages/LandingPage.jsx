// LandingPage.jsx — public home page at "/" (Module B, Azra)
// Short introduction + Log in / Register buttons.
// If the user is already logged in, we show a "Go to dashboard" button instead.
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import '../styles/landing.css';

const FEATURES = [
  { icon: '👥', title: 'Create groups', text: 'Make a group for your flat, a trip or a project and invite friends with a 6-letter code.' },
  { icon: '🧾', title: 'Add expenses', text: 'Record who paid and who joined. The amount is split equally, down to the last kuruş.' },
  { icon: '💱', title: 'Any currency', text: 'Paid in EUR, USD or GBP? It is converted to Turkish lira with live exchange rates.' },
  { icon: '✅', title: 'Settle up easily', text: 'See who owes whom with the smallest number of payments, then mark them as paid.' },
];

export default function LandingPage() {
  const { user } = useAuth();

  return (
    <div className="landing">
      {/* ---------- Top bar ---------- */}
      <header className="landing-top">
        <span className="logo">$ePay</span>
        {!user && <Link to="/login" className="btn btn-secondary">Log in</Link>}
      </header>

      {/* ---------- Hero ---------- */}
      <section className="hero">
        <h1>Share expenses, <span>not arguments.</span></h1>
        <p>
          $ePay keeps track of shared costs with your flatmates and friends. Add what you spent,
          and we calculate who owes whom.
        </p>
        <div className="hero-buttons">
          {user ? (
            <Link to="/dashboard" className="btn btn-primary btn-large">Go to dashboard</Link>
          ) : (
            <>
              <Link to="/register" className="btn btn-primary btn-large">Register</Link>
              <Link to="/login" className="btn btn-secondary btn-large">Log in</Link>
            </>
          )}
        </div>
      </section>

      {/* ---------- Features ---------- */}
      <section className="features">
        {FEATURES.map((f) => (
          <div key={f.title} className="feature card">
            <div className="feature-icon">{f.icon}</div>
            <h3>{f.title}</h3>
            <p className="muted">{f.text}</p>
          </div>
        ))}
      </section>

      <footer className="landing-footer muted">$ePay · Web Programming Project 2026</footer>
    </div>
  );
}
