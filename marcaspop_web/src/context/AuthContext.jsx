import { createContext, useContext, useState } from 'react';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [wholesaler, setWholesaler] = useState(() => {
    try { return JSON.parse(localStorage.getItem('mp_wholesaler')); } catch { return null; }
  });

  function login(token, data) {
    localStorage.setItem('mp_token', token);
    localStorage.setItem('mp_wholesaler', JSON.stringify(data));
    setWholesaler(data);
  }

  function logout() {
    localStorage.removeItem('mp_token');
    localStorage.removeItem('mp_wholesaler');
    setWholesaler(null);
  }

  return (
    <AuthContext.Provider value={{ wholesaler, login, logout, isLoggedIn: !!wholesaler }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
