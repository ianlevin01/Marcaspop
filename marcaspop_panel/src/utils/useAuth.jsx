import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mp_panel_user')); } catch { return null; }
  });

  function login(token, userData) {
    localStorage.setItem('mp_panel_token', token);
    localStorage.setItem('mp_panel_user', JSON.stringify(userData));
    setUser(userData);
  }

  function logout() {
    localStorage.removeItem('mp_panel_token');
    localStorage.removeItem('mp_panel_user');
    setUser(null);
  }

  return <AuthContext.Provider value={{ user, login, logout }}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  return useContext(AuthContext);
}
