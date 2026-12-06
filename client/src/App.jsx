import { Routes, Route } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';

// Sayfalar henüz yazılmadı; her modül kendi sayfasını pages/ klasörüne ekleyip
// buradaki geçici <Placeholder> bileşenini değiştirecek.
function Placeholder({ title }) {
  return <h1 style={{ padding: 24 }}>{title} (yakında)</h1>;
}

export default function App() {
  return (
    <Routes>
      {/* Herkese açık sayfalar */}
      <Route path="/" element={<Placeholder title="$ePay – Landing" />} />
      <Route path="/login" element={<Placeholder title="Giriş" />} />
      <Route path="/register" element={<Placeholder title="Kayıt" />} />

      {/* Giriş gerektiren sayfalar */}
      <Route path="/dashboard" element={<ProtectedRoute><Placeholder title="Dashboard" /></ProtectedRoute>} />
      <Route path="/groups/new" element={<ProtectedRoute><Placeholder title="Grup oluştur" /></ProtectedRoute>} />
      <Route path="/groups/join" element={<ProtectedRoute><Placeholder title="Gruba katıl" /></ProtectedRoute>} />
      <Route path="/groups/:id" element={<ProtectedRoute><Placeholder title="Grup detayı" /></ProtectedRoute>} />
      <Route path="/groups/:id/expenses/new" element={<ProtectedRoute><Placeholder title="Harcama ekle" /></ProtectedRoute>} />
      <Route path="/expenses/:id/edit" element={<ProtectedRoute><Placeholder title="Harcama düzenle" /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Placeholder title="Profil" /></ProtectedRoute>} />

      <Route path="*" element={<Placeholder title="Sayfa bulunamadı" />} />
    </Routes>
  );
}
