import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import './AuthPages.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  // Form alanları
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // Alan bazlı hatalar ({ email: '...', password: '...' }) ve sunucu hatası
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  function validate() {
    const e = {};
    if (!EMAIL_REGEX.test(email)) e.email = 'Please enter a valid email address';
    if (!password) e.password = 'Password is required';
    return e;
  }

  async function handleSubmit(event) {
    event.preventDefault(); // formun sayfayı yenilemesini engelle
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length > 0) return; // hata varsa sunucuya gitme

    setLoading(true);
    setServerError('');
    try {
      const data = await api.post('/auth/login', { email, password });
      login(data.token, data.user); // AuthContext'e kaydet
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.message); // ör. "Incorrect email or password"
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-logo">$ePay</h1>
        <p className="auth-tagline">Share expenses, not arguments.</p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {serverError && <div className="form-error">{serverError}</div>}

          <div className="field">
            <label htmlFor="email">Email</label>
            <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="field">
            <label htmlFor="password">Password</label>
            <input id="password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <p className="auth-switch">
          Don't have an account? <Link to="/register">Register</Link>
        </p>
      </div>
    </div>
  );
}
