// SettingsTab.jsx — grup sayfasındaki "Settings" sekmesi (Modül A, Hüma Berra)
//   - Üye listesi
//   - Davet kodu + kopyalama butonu
//   - Grup bilgilerini düzenleme (PUT /groups/:id)
//   - Gruptan ayrılma (POST /groups/:id/leave) — oluşturan kişi ayrılamaz
//   - Grubu silme (DELETE /groups/:id) — sadece oluşturan kişi
//
// Props (GroupPage.jsx'ten gelir):
//   group     → grup bilgisi (members dolu gelir: {_id, name, email, avatarColor})
//   onChange  → grup güncellenince GroupPage'deki state'i yeniler
//   showToast → (isteğe bağlı) Azra'nın Toast bileşeniyle mesaj gösterir
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api/client.js';
import { useAuth } from '../context/AuthContext.jsx';
import Avatar from './Avatar.jsx';
import '../pages/AuthPages.css';
import '../pages/GroupForms.css';
import './SettingsTab.css';

// Backend'deki GROUP_TYPES ile aynı olmalı
const GROUP_TYPES = [
  { value: 'Home', label: 'Home', icon: '🏠' },
  { value: 'Trip', label: 'Trip', icon: '✈️' },
  { value: 'Project', label: 'Project', icon: '📁' },
  { value: 'Other', label: 'Other', icon: '👥' },
];

export default function SettingsTab({ group, onChange, showToast }) {
  const { user } = useAuth();
  const navigate = useNavigate();

  // createdBy bazen id (string), bazen populate edilmiş obje olabilir — ikisini de destekle
  const creatorId = String(group.createdBy?._id ?? group.createdBy);
  const isCreator = creatorId === user.id;

  const [form, setForm] = useState({
    name: group.name,
    description: group.description || '',
    type: group.type || 'Other',
  });
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(false);
  const [dangerError, setDangerError] = useState('');
  const [busy, setBusy] = useState(false);

  // Toast varsa onu kullan, yoksa sessiz geç
  function notify(message, type = 'success') {
    if (showToast) showToast({ type, message });
  }

  function handleChange(event) {
    setForm({ ...form, [event.target.name]: event.target.value });
  }

  // ---------- Davet kodunu kopyala ----------
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(group.inviteCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Tarayıcı izin vermezse kullanıcı kodu elle seçebilir
      notify('Could not copy, please select the code manually', 'error');
    }
  }

  // ---------- Grup bilgilerini kaydet ----------
  async function handleSave(event) {
    event.preventDefault();
    if (!form.name.trim()) return setFormError('Group name is required');
    if (form.name.trim().length > 50) return setFormError('Group name can be at most 50 characters');

    setSaving(true);
    setFormError('');
    try {
      const updated = await api.put(`/groups/${group._id}`, form);
      onChange(updated); // başlıktaki grup adı da hemen güncellenir
      notify('Group updated');
    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  // ---------- Gruptan ayrıl ----------
  async function handleLeave() {
    if (!window.confirm(`Leave "${group.name}"? You will need the invite code to join again.`)) return;
    setBusy(true);
    setDangerError('');
    try {
      await api.post(`/groups/${group._id}/leave`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setDangerError(err.message);
      setBusy(false);
    }
  }

  // ---------- Grubu sil ----------
  async function handleDelete() {
    if (!window.confirm(`Delete "${group.name}"? All expenses and settlements in this group will be deleted. This cannot be undone.`)) return;
    setBusy(true);
    setDangerError('');
    try {
      await api.del(`/groups/${group._id}`);
      navigate('/dashboard', { replace: true });
    } catch (err) {
      setDangerError(err.message);
      setBusy(false);
    }
  }

  return (
    <div className="settings-tab">
      {/* ---------- Üyeler + davet kodu ---------- */}
      <section className="settings-card">
        <h2 className="section-title">Members ({group.members.length})</h2>
        <ul className="member-list">
          {group.members.map((m) => (
            <li key={m._id} className="member-row">
              <Avatar name={m.name} color={m.avatarColor} size={36} />
              <div className="member-info">
                <span className="member-name">
                  {m.name}
                  {m._id === user.id && <span className="badge">You</span>}
                  {m._id === creatorId && <span className="badge badge-creator">Creator</span>}
                </span>
                <span className="member-email">{m.email}</span>
              </div>
            </li>
          ))}
        </ul>

        <div className="invite-box">
          <div>
            <div className="invite-label">Invite code</div>
            <div className="invite-value">{group.inviteCode}</div>
          </div>
          <button type="button" className="btn-secondary" onClick={copyCode}>
            {copied ? '✓ Copied' : 'Copy'}
          </button>
        </div>
        <p className="hint">Share this code with friends so they can join from “Join a group”.</p>
      </section>

      {/* ---------- Grup bilgilerini düzenle ---------- */}
      <section className="settings-card">
        <h2 className="section-title">Group details</h2>
        <form className="auth-form" onSubmit={handleSave} noValidate>
          {formError && <div className="form-error">{formError}</div>}

          <div className="field">
            <label htmlFor="group-name">Group name</label>
            <input id="group-name" name="name" value={form.name} onChange={handleChange} maxLength={50} />
          </div>

          <div className="field">
            <label htmlFor="group-description">Description (optional)</label>
            <textarea id="group-description" name="description" value={form.description} onChange={handleChange} />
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
            <button type="submit" className="btn-primary" disabled={saving}>
              {saving ? 'Saving…' : 'Save changes'}
            </button>
          </div>
        </form>
      </section>

      {/* ---------- Tehlikeli işlemler ---------- */}
      <section className="settings-card danger-zone">
        <h2 className="section-title">Danger zone</h2>
        {dangerError && <div className="form-error">{dangerError}</div>}

        {isCreator ? (
          <div className="danger-row">
            <div>
              <strong>Delete this group</strong>
              <p className="hint">Removes the group with all its expenses and settlements for everyone.</p>
            </div>
            <button type="button" className="btn-danger" onClick={handleDelete} disabled={busy}>
              Delete group
            </button>
          </div>
        ) : (
          <div className="danger-row">
            <div>
              <strong>Leave this group</strong>
              <p className="hint">You will no longer see this group. Your past expenses stay in the history.</p>
            </div>
            <button type="button" className="btn-danger" onClick={handleLeave} disabled={busy}>
              Leave group
            </button>
          </div>
        )}
      </section>
    </div>
  );
}
