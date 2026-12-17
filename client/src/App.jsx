import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ExpenseFormPage from './pages/ExpenseFormPage.jsx';
import GroupPage from './pages/GroupPage.jsx';
import LandingPage from './pages/LandingPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';

// Sayfalar henüz yazılmadı; her modül kendi sayfasını pages/ klasörüne ekleyip
// buradaki geçici <Placeholder> bileşenini değiştirecek.
function Placeholder({ title }) {
  return <h1 style={{ padding: 24 }}>{title} (yakında)</h1>;
}

export default function App() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Herkese açık sayfalar */}
      <Route path="/" element={<LandingPage />} />
      {/* Giriş yapmış kullanıcı /login veya /register'a giderse dashboard'a yönlendir */}
      <Route path="/login" element={user ? <Navigate to="/dashboard" replace /> : <LoginPage />} />
      <Route path="/register" element={user ? <Navigate to="/dashboard" replace /> : <RegisterPage />} />

      {/* Giriş gerektiren sayfalar */}
      <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
      <Route path="/groups/new" element={<ProtectedRoute><Placeholder title="Grup oluştur" /></ProtectedRoute>} />
      <Route path="/groups/join" element={<ProtectedRoute><Placeholder title="Gruba katıl" /></ProtectedRoute>} />
      <Route path="/groups/:id" element={<ProtectedRoute><GroupPage /></ProtectedRoute>} />
      <Route path="/groups/:id/expenses/new" element={<ProtectedRoute><ExpenseFormPage mode="new" /></ProtectedRoute>} />
      <Route path="/expenses/:id/edit" element={<ProtectedRoute><ExpenseFormPage mode="edit" /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><Placeholder title="Profil" /></ProtectedRoute>} />

      <Route path="*" element={<Placeholder title="Sayfa bulunamadı" />} />
    </Routes>
  );
}