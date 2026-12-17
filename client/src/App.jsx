import { Routes, Route, Navigate, Link } from 'react-router-dom';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';
import LoginPage from './pages/LoginPage.jsx';
import RegisterPage from './pages/RegisterPage.jsx';
import ExpenseFormPage from './pages/ExpenseFormPage.jsx';
import GroupPage from './pages/GroupPage.jsx';
import LandingPage from './pages/LandingPage.jsx';
import DashboardPage from './pages/DashboardPage.jsx';
import CreateGroupPage from './pages/CreateGroupPage.jsx';
import JoinGroupPage from './pages/JoinGroupPage.jsx';
import ProfilePage from './pages/ProfilePage.jsx';

// Olmayan bir adrese gidilirse gösterilen sayfa
function NotFound() {
  return (
    <div style={{ padding: 24, textAlign: 'center' }}>
      <h1>Page not found</h1>
      <Link to="/">Go to home page</Link>
    </div>
  );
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
      <Route path="/groups/new" element={<ProtectedRoute><CreateGroupPage /></ProtectedRoute>} />
      <Route path="/groups/join" element={<ProtectedRoute><JoinGroupPage /></ProtectedRoute>} />
      <Route path="/groups/:id" element={<ProtectedRoute><GroupPage /></ProtectedRoute>} />
      <Route path="/groups/:id/expenses/new" element={<ProtectedRoute><ExpenseFormPage mode="new" /></ProtectedRoute>} />
      <Route path="/expenses/:id/edit" element={<ProtectedRoute><ExpenseFormPage mode="edit" /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute><ProfilePage /></ProtectedRoute>} />

      <Route path="*" element={<NotFound />} />
    </Routes>
  );
}
