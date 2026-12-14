import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import './AuthPages.css';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function RegisterPage() {
  const { login } = useAuth();
  const navigate = useNavigate();

  // Dört alanı tek bir nesnede tutuyoruz
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [loading, setLoading] = useState(false);

  // Hangi input değişirse onun "name" özelliğine göre form'u güncelle
  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  function validate() {
    const e = {};
    if (!form.name.trim()) e.name = 'Ad zorunludur';
    if (!EMAIL_REGEX.test(form.email)) e.email = 'Geçerli bir e-posta adresi girin';
    if (form.password.length < 8) e.password = 'Şifre en az 8 karakter olmalı';
    if (form.confirm !== form.password) e.confirm = 'Şifreler eşleşmiyor';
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
      const { name, email, password } = form; // "confirm" sunucuya gönderilmez
      const data = await api.post('/auth/register', { name, email, password });
      login(data.token, data.user); // kayıt olunca otomatik giriş
      navigate('/dashboard');
    } catch (err) {
      setServerError(err.message); // ör. "Bu e-posta ile kayıtlı bir hesap var"
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-logo">$ePay</h1>
        <p className="auth-tagline">Hesap oluştur</p>

        <form className="auth-form" onSubmit={handleSubmit} noValidate>
          {serverError && <div className="form-error">{serverError}</div>}

          <div className="field">
            <label htmlFor="name">Ad soyad</label>
            <input id="name" name="name" value={form.name} onChange={handleChange} />
            {errors.name && <span className="field-error">{errors.name}</span>}
          </div>

          <div className="field">
            <label htmlFor="email">E-posta</label>
            <input id="email" name="email" type="email" value={form.email} onChange={handleChange} />
            {errors.email && <span className="field-error">{errors.email}</span>}
          </div>

          <div className="field">
            <label htmlFor="password">Şifre</label>
            <input id="password" name="password" type="password" value={form.password} onChange={handleChange} />
            {errors.password && <span className="field-error">{errors.password}</span>}
          </div>

          <div className="field">
            <label htmlFor="confirm">Şifre (tekrar)</label>
            <input id="confirm" name="confirm" type="password" value={form.confirm} onChange={handleChange} />
            {errors.confirm && <span className="field-error">{errors.confirm}</span>}
          </div>

          <button className="btn-primary" type="submit" disabled={loading}>
            {loading ? 'Kaydediliyor…' : 'Kayıt ol'}
          </button>
        </form>

        <p className="auth-switch">
          Zaten hesabın var mı? <Link to="/login">Giriş yap</Link>
        </p>
      </div>
    </div>
  );
}