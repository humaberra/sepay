import { createContext, useContext, useReducer } from 'react';
import { tokenStorage } from '../api/client.js';

// Giriş yapan kullanıcıyı uygulamanın her yerinden erişilebilir tutar.
//
// Herhangi bir bileşende:
//   import { useAuth } from '../context/AuthContext.jsx';
//   const { user, login, logout } = useAuth();
//   user → { id, name, email, avatarColor }  ya da giriş yoksa null
//
// login(token, user): giriş/kayıt başarılı olunca çağrılır.
// logout(): token'ı siler, kullanıcıyı null yapar.

const AuthContext = createContext(null);
const USER_KEY = 'sepay_user';

function loadInitialState() {
  const token = tokenStorage.get();
  const savedUser = localStorage.getItem(USER_KEY);
  return { token, user: token && savedUser ? JSON.parse(savedUser) : null };
}

function authReducer(state, action) {
  switch (action.type) {
    case 'LOGIN':
      return { token: action.token, user: action.user };
    case 'UPDATE_USER':
      return { ...state, user: action.user };
    case 'LOGOUT':
      return { token: null, user: null };
    default:
      return state;
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(authReducer, undefined, loadInitialState);

  const login = (token, user) => {
    tokenStorage.set(token);
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    dispatch({ type: 'LOGIN', token, user });
  };

  const updateUser = (user) => {
    localStorage.setItem(USER_KEY, JSON.stringify(user));
    dispatch({ type: 'UPDATE_USER', user });
  };

  const logout = () => {
    tokenStorage.clear();
    localStorage.removeItem(USER_KEY);
    dispatch({ type: 'LOGOUT' });
  };

  return (
    <AuthContext.Provider value={{ user: state.user, login, updateUser, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
