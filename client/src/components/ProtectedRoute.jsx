import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Navbar from './Navbar.jsx';

// Giriş yapmamış kullanıcıyı /login sayfasına yönlendirir.
// Giriş yapmışsa sayfayı Navbar ile birlikte gösterir.
// Kullanım (App.jsx içinde):
//   <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
export default function ProtectedRoute({ children }) {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;

  return (
    <>
      <Navbar />
      <main className="page">{children}</main>
    </>
  );
}
