import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';

const DahiraContext = createContext();
// Plusieurs adresses essayées dans l'ordre :
// 1. '/api' → passe par le proxy Vite
// 2/3. Appel direct de l'API Express (contourne un proxy/VPN qui bloquerait localhost)
// CORS étant activé côté serveur, l'appel direct fonctionne aussi.
const API_BASES = ['/api', 'http://127.0.0.1:3001/api', 'http://localhost:3001/api'];
let workingBase = null;

const fetcher = async (url, options = {}) => {
  const attempt = async (base) => {
    const res = await fetch(base + url, {
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store', // Force le navigateur à ne pas garder l'ancien état en mémoire
      ...options,
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ error: 'Erreur réseau' }));
      const e = new Error(err.error || 'Erreur serveur');
      e.httpError = true; // Le serveur a répondu : cette adresse fonctionne
      throw e;
    }
    return res.json();
  };

  const bases = workingBase ? [workingBase] : API_BASES;
  let lastErr;
  for (const base of bases) {
    try {
      const data = await attempt(base);
      workingBase = base;
      return data;
    } catch (e) {
      if (e.httpError) { workingBase = base; throw e; }
      lastErr = e;
    }
  }
  throw lastErr;
};

export const DahiraProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem('dc_user')) || null; } catch { return null; }
  });
  const [dahira, setDahira] = useState(null);
  const [members, setMembers] = useState([]);
  const [contributions, setContributions] = useState([]);
  const [campaigns, setCampaigns] = useState([]);
  const [events, setEvents] = useState([]);
  const [metrics, setMetrics] = useState({ total: 0, cotisations: 0, dons: 0, monthlyTotal: 0, totalMembers: 0, pendingMembers: 0 });
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState(null);

  const refreshMetrics = useCallback(async () => {
    try { setMetrics(await fetcher('/metrics')); } catch {}
  }, []);

  const loadAll = useCallback(async () => {
    setLoading(true);
    setLoadError(null);
    // Le serveur Express peut démarrer après Vite : on réessaie automatiquement
    const MAX_ATTEMPTS = 6;
    let lastErr = null;
    for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
      try {
        const [d, m, c, cp, ev, met] = await Promise.all([
          fetcher('/dahira'), fetcher('/members'), fetcher('/contributions'),
          fetcher('/campaigns'), fetcher('/events'), fetcher('/metrics'),
        ]);
        setDahira(d); setMembers(m); setContributions(c);
        setCampaigns(cp); setEvents(ev); setMetrics(met);
        lastErr = null;
        break;
      } catch (e) {
        console.error(`Tentative ${attempt}/${MAX_ATTEMPTS} échouée:`, e.message);
        lastErr = e;
        if (attempt < MAX_ATTEMPTS) await new Promise((r) => setTimeout(r, 1200));
      }
    }
    if (lastErr) {
      console.error('Erreur de chargement:', lastErr);
      setLoadError('Impossible de joindre le serveur API (port 3001). Fermez tout VPN/proxy, vérifiez que le serveur est démarré (npm run dev), puis réessayez.');
    }
    setLoading(false);
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  // ─── Auth ─────────────────────────────────────────────────────────────────────

  const login = async (email, password) => {
    try {
      const data = await fetcher('/auth/login', { method: 'POST', body: { email, password } });
      setUser(data.user);
      localStorage.setItem('dc_user', JSON.stringify(data.user));
      return { success: true };
    } catch (e) { return { success: false, message: e.message }; }
  };

  const quickLogin = async (role) => {
    const data = await fetcher('/auth/quick', { method: 'POST', body: { role } });
    setUser(data.user);
    localStorage.setItem('dc_user', JSON.stringify(data.user));
  };

  // Connexion adhérent (même principe que l'appli mobile : téléphone + code)
  const loginMobile = async (phone, code) => {
    try {
      const cleanPhone = phone.replace(/^\+?221/, '').replace(/\s/g, '');
      const data = await fetcher('/auth/mobile', { method: 'POST', body: { phone: cleanPhone, code } });
      const member = { ...data.member, role: 'member' };
      setUser(member);
      localStorage.setItem('dc_user', JSON.stringify(member));
      return { success: true };
    } catch (e) { return { success: false, message: e.message }; }
  };

  const logout = () => {
    setUser(null);
    localStorage.removeItem('dc_user');
  };

  // ─── Dahira ───────────────────────────────────────────────────────────────────

  const updateDahira = async (updates) => {
    const d = await fetcher('/dahira', { method: 'PUT', body: updates });
    setDahira(d);
  };

  // ─── Members ──────────────────────────────────────────────────────────────────

  const createMember = async (name, phone, email, code) => {
    try {
      const data = await fetcher('/members', { method: 'POST', body: { name, phone, email, code } });
      setMembers(prev => [data.member, ...prev]);
      await refreshMetrics();
      return { success: true, member: data.member, code: data.code };
    } catch (e) { return { success: false, message: e.message }; }
  };

  const approveMember = async (id) => {
    await fetcher(`/members/${id}/approve`, { method: 'PUT' });
    setMembers(prev => prev.map(m => m.id === id ? { ...m, status: 'active', mobile_access: 1 } : m));
    await refreshMetrics();
  };

  const deleteMember = async (id) => {
    await fetcher(`/members/${id}`, { method: 'DELETE' });
    setMembers(prev => prev.filter(m => m.id !== id));
    await refreshMetrics();
  };

  // ─── Contributions ────────────────────────────────────────────────────────────

  const addContribution = async (memberId, memberName, type, amount, paymentMethod) => {
    const c = await fetcher('/contributions', { method: 'POST', body: { memberId, memberName, type, amount, paymentMethod } });
    setContributions(prev => [c, ...prev]);
    setMembers(prev => prev.map(m => m.id === memberId ? { ...m, contributions: m.contributions + Number(amount) } : m));
    await refreshMetrics();
  };

  // ─── Campaigns ────────────────────────────────────────────────────────────────

  const addCampaign = async (title, description, targetAmount) => {
    const c = await fetcher('/campaigns', { method: 'POST', body: { title, description, targetAmount } });
    setCampaigns(prev => [c, ...prev]);
  };

  const makeDonation = async (campaignId, amount, paymentMethod, memberName) => {
    await fetcher(`/campaigns/${campaignId}/donate`, { method: 'POST', body: { amount, paymentMethod, memberName } });
    setCampaigns(prev => prev.map(c => c.id === campaignId ? { ...c, current_amount: c.current_amount + Number(amount) } : c));
    setContributions(prev => [{
      id: 'c_' + Date.now(), member_id: 'external', member_name: memberName || 'Adhérent',
      type: 'Don - Cagnotte', amount: Number(amount),
      date: new Date().toISOString().split('T')[0], payment_method: paymentMethod, status: 'paid'
    }, ...prev]);
    await refreshMetrics();
  };

  // ─── Events ───────────────────────────────────────────────────────────────────

  const addEvent = async (title, content, type, date, time, location) => {
    const e = await fetcher('/events', { method: 'POST', body: { title, content, type, date, time, location } });
    setEvents(prev => [e, ...prev]);
  };

  const deleteEvent = async (id) => {
    await fetcher(`/events/${id}`, { method: 'DELETE' });
    setEvents(prev => prev.filter(e => e.id !== id));
  };

  // ─── System ───────────────────────────────────────────────────────────────────

  const resetAllData = async () => {
    await fetcher('/reset', { method: 'POST' });
    logout();
    window.location.reload();
  };

  return (
    <DahiraContext.Provider value={{
      user, dahira, members, contributions, campaigns, events, metrics, loading, loadError,
      login, quickLogin, loginMobile, logout,
      updateDahira,
      createMember, approveMember, deleteMember,
      addContribution, addCampaign, makeDonation,
      addEvent, deleteEvent,
      resetAllData, loadAll,
    }}>
      {children}
    </DahiraContext.Provider>
  );
};

export const useDahira = () => useContext(DahiraContext);
