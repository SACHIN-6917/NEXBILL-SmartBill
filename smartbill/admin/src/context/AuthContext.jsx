import { createContext, useContext, useEffect, useState } from 'react';
import { getCurrentUser, loginAdmin } from '../services/userService';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('smartbill_admin_token');
    if (!token) {
      setLoading(false);
      return;
    }

    getCurrentUser()
      .then((res) => {
        if (res.user?.role === 'Admin') {
          setUser(res.user);
        } else {
          localStorage.removeItem('smartbill_admin_token');
        }
      })
      .catch(() => {
        localStorage.removeItem('smartbill_admin_token');
      })
      .finally(() => setLoading(false));
  }, []);

  const login = async (email, password) => {
    const res = await loginAdmin(email, password);
    if (res.user?.role !== 'Admin') {
      throw new Error('Access denied: Admin role required');
    }
    localStorage.setItem('smartbill_admin_token', res.token);
    setUser(res.user);
    return res.user;
  };

  const logout = () => {
    localStorage.removeItem('smartbill_admin_token');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
