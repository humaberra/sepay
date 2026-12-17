import { useState } from 'react';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from '../components/Avatar.jsx';
import './AuthPages.css';
import './GroupForms.css';
import './ProfilePage.css';

// Kullanıcının seçebileceği avatar renkleri
const COLORS = ['#0f766e', '#2563eb', '#7c3aed', '#db2777', '#dc2626', '#ea580c', '#ca8a04', '#16a34a'];

export default function ProfilePage() {
  const { user, updateUser } = useAuth();

  // ---------- 1) Profil bilgileri ----------
  const [name, setName] = useState(user.name);
  const [color, setColor] = useState(user.avatarColor);
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [savingProfile, setSavingProfile] = useState(false);

  async function handleProfileSubmit(event) {
    event.preventDefault();
    if (!name.trim()) {
      setProfileMsg({ type: 'error', text: 'Name cannot be empty' });
      return;
    }
    setSavingProfile(true);
    setProfileMsg({ type: '', text: '' });
    try {
      const updated = await api.put('/users/me', { name, avatarColor: color });
      updateUser(updated); // Navbar'daki ad ve avatar da hemen güncellenir
      setProfileMsg({ type: 'success', text: 'Profile updated' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.message });
    } finally {
      setSavingProfile(false);
    }
  }

  // ---------- 2) Şifre değiştirme ----------
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [pwMsg, setPwMsg] = useState({ type: '', text: '' });
  const [savingPw, setSavingPw] = useState(false);

  function handlePwChange(event) {
    setPw({ ...pw, [event.target.name]: event.target.value });
  }

  async function handlePasswordSubmit(event) {
    event.preventDefault();
    let error = '';
    if (!pw.current) error = 'Current password is required';
    else if (pw.next.length < 8) error = 'New password must be at least 8 characters';
    else if (pw.next !== pw.confirm) error = 'Passwords do not match';
    if (error) {
      setPwMsg({ type: 'error', text: error });
      return;
    }

    setSavingPw(true);
    setPwMsg({ type: '', text: '' });
    try {
      await api.put('/users/me/password', { currentPassword: pw.current, newPassword: pw.next });
      setPw({ current: '', next: '', confirm: '' }); // formu temizle
      setPwMsg({ type: 'success', text: 'Password changed' });
    } catch (err) {
      setPwMsg({ type: 'error', text: err.message }); // ör. "Current password is incorrect"
    } finally {
      setSavingPw(false);
    }
  }

  return (
    <>
      {/* Profil kartı */}
      <div className="form-card">
        <div className="profile-header">
          <Avatar name={name || user.name} color={color} size={56} />
          <div>
            <h1>{user.name}</h1>
            <p className="muted">{user.email}</p>
          </div>
        </div>

        <form className="auth-form" onSubmit={handleProfileSubmit} noValidate>
          {profileMsg.text && (
            <div className={profileMsg.type === 'success' ? 'form-success' : 'form-error'}>{profileMsg.text}</div>
          )}

          <div className="field">
            <label htmlFor="name">Name</label>
            <input id="name" value={name} onChange={(e) => setName(e.target.value)} maxLength={50} />
          </div>

          <div className="field">
            <label>Avatar color</label>
            <div className="color-options">
              {COLORS.map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`color-swatch ${color === c ? 'selected' : ''}`}
                  style={{ background: c }}
                  onClick={() => setColor(c)}
                  aria-label={`Choose color ${c}`}
                />
              ))}
            </div>
          </div>

          <button type="submit" className="btn-primary" disabled={savingProfile}>
            {savingProfile ? 'Saving…' : 'Save changes'}
          </button>
        </form>
      </div>

      {/* Şifre kartı */}
      <div className="form-card">
        <h2 className="section-title">Change password</h2>
        <form className="auth-form" onSubmit={handlePasswordSubmit} noValidate>
          {pwMsg.text && (
            <div className={pwMsg.type === 'success' ? 'form-success' : 'form-error'}>{pwMsg.text}</div>
          )}

          <div className="field">
            <label htmlFor="current">Current password</label>
            <input id="current" name="current" type="password" value={pw.current} onChange={handlePwChange} />
          </div>
          <div className="field">
            <label htmlFor="next">New password</label>
            <input id="next" name="next" type="password" value={pw.next} onChange={handlePwChange} />
          </div>
          <div className="field">
            <label htmlFor="confirm">Confirm new password</label>
            <input id="confirm" name="confirm" type="password" value={pw.confirm} onChange={handlePwChange} />
          </div>

          <button type="submit" className="btn-primary" disabled={savingPw}>
            {savingPw ? 'Changing…' : 'Change password'}
          </button>
        </form>
      </div>
    </>
  );
}
