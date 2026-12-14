import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import './AuthPages.css';
import './GroupForms.css';

export default function JoinGroupPage() {
  const navigate = useNavigate();
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    // Sadece harf ve rakam, büyük harfe çevir, en fazla 6 karakter
    const clean = event.target.value.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 6);
    setCode(clean);
  }

  async function handleSubmit(event) {
    event.preventDefault();
    if (code.length !== 6) {
      setError('Invite code must be 6 characters');
      return;
    }

    setLoading(true);
    setError('');
    try {
      const group = await api.post('/groups/join', { inviteCode: code });
      navigate(`/groups/${group._id}`);
    } catch (err) {
      setError(err.message); // ör. "No group found with this invite code"
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="form-card">
      <h1>Join a group</h1>
      <p className="subtitle">Enter the 6-character code a group member shared with you.</p>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {error && <div className="form-error">{error}</div>}

        <div className="field">
          <label htmlFor="code">Invite code</label>
          <input id="code" className="code-input" value={code} onChange={handleChange} placeholder="K7P2QX" autoComplete="off" />
        </div>

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={() => navigate('/dashboard')}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Joining…' : 'Join group'}
          </button>
        </div>
      </form>

      <p className="form-switch">
        Want to start a new one? <Link to="/groups/new">Create a group</Link>
      </p>
    </div>
  );
}
