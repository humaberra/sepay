import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import './AuthPages.css';
import './GroupForms.css';

// Grup türleri: backend'deki GROUP_TYPES ile aynı olmalı
const GROUP_TYPES = [
  { value: 'Home', label: 'Home', icon: '🏠' },
  { value: 'Trip', label: 'Trip', icon: '✈️' },
  { value: 'Project', label: 'Project', icon: '📁' },
  { value: 'Other', label: 'Other', icon: '👥' },
];

export default function CreateGroupPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', description: '', type: 'Home' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Group name is required';
    else if (form.name.trim().length > 50) e.name = 'Group name can be at most 50 characters';
    return e;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return;

    setLoading(true);
    setServerError('');
    try {
      const group = await api.post('/groups', form);
      navigate(`/groups/${group._id}`); // yeni grubun sayfasına git
    } catch (err) {
      setServerError(err.message);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="form-card">
      <h1>Create a group</h1>
      <p className="subtitle">Share expenses with your flatmates, friends or team.</p>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {serverError && <div className="form-error">{serverError}</div>}

        <div className="field">
          <label htmlFor="name">Group name</label>
          <input id="name" name="name" value={form.name} onChange={handleChange} placeholder="e.g. Our Flat" maxLength={50} />
          {errors.name && <span className="field-error">{errors.name}</span>}
        </div>

        <div className="field">
          <label htmlFor="description">Description (optional)</label>
          <textarea id="description" name="description" value={form.description} onChange={handleChange} placeholder="e.g. Rent, bills and groceries" />
        </div>

        <div className="field">
          <label>Type</label>
          <div className="type-options">
            {GROUP_TYPES.map((t) => (
              <button
                key={t.value}
                type="button" // formu göndermesin, sadece seçsin
                className={`type-option ${form.type === t.value ? 'selected' : ''}`}
                onClick={() => setForm({ ...form, type: t.value })}
              >
                <span className="icon">{t.icon}</span>
                {t.label}
              </button>
            ))}
          </div>
        </div>

        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={() => navigate('/dashboard')}>Cancel</button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Creating…' : 'Create group'}
          </button>
        </div>
      </form>

      <p className="form-switch">
        Have an invite code? <Link to="/groups/join">Join a group</Link>
      </p>
    </div>
  );
}
