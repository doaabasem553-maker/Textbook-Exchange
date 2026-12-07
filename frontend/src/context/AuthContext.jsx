import { createContext, useContext, useEffect, useState } from 'react';
import { request } from '../services/api.js';

const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    if (localStorage.getItem('voltstack-token')) request('/auth/me').then((data) => setUser(data.user)).catch(() => localStorage.removeItem('voltstack-token')).finally(() => setReady(true));
    else setReady(true);
  }, []);
  async function login(email, password) { const data = await request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) }); localStorage.setItem('voltstack-token', data.token); setUser(data.user); }
  async function register(name, email, password, campus) { const data = await request('/auth/register', { method: 'POST', body: JSON.stringify({ name, email, password, campus }) }); localStorage.setItem('voltstack-token', data.token); setUser(data.user); }
  async function updateProfile(profile) { const data = await request('/auth/me', { method: 'PATCH', body: JSON.stringify(profile) }); setUser(data.user); return data.user; }
  function logout() { localStorage.removeItem('voltstack-token'); setUser(null); }
  return <AuthContext.Provider value={{ user, ready, login, register, updateProfile, logout }}>{children}</AuthContext.Provider>;
}
export function useAuth() { return useContext(AuthContext); }
