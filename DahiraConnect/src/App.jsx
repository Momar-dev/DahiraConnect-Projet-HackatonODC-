import React, { useEffect } from 'react';
import { useDahira } from './context/DahiraContext';
import LoginView from './views/LoginView';
import AdminDashboard from './views/AdminDashboard';
import PresidentDashboard from './views/PresidentDashboard';
import TreasurerDashboard from './views/TreasurerDashboard';
import MemberMobileView from './views/MemberMobileView';
import { ServerCrash, RefreshCw } from 'lucide-react';

export default function App() {
  const { user, loading, loadError, loadAll } = useDahira();

  // Tant que le serveur API n'est pas joignable, on réessaie automatiquement
  useEffect(() => {
    if (!loadError) return;
    const t = setInterval(loadAll, 4000);
    return () => clearInterval(t);
  }, [loadError, loadAll]);

  if (loading) {
    return (
      <div className="min-h-screen bg-dahira-primary flex flex-col items-center justify-center gap-6">
        <img src="/src/assets/logo.png" alt="DahiraConnect" className="h-28 w-28 rounded-full object-cover shadow-2xl ring-4 ring-white/30" />
        <p className="text-white font-black text-2xl tracking-wide">DahiraConnect</p>
        <div className="h-8 w-8 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
      </div>
    );
  }

  if (loadError) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center gap-5 p-6 text-center">
        <span className="h-20 w-20 rounded-full bg-red-50 flex items-center justify-center">
          <ServerCrash className="h-10 w-10 text-red-500" />
        </span>
        <h1 className="text-2xl font-black text-slate-900">Connexion au serveur impossible</h1>
        <p className="text-sm text-slate-500 max-w-md leading-relaxed">{loadError}</p>
        <p className="text-xs text-slate-400 flex items-center gap-1.5">
          <RefreshCw className="h-3 w-3 animate-spin" />
          Nouvelle tentative automatique toutes les 4 secondes...
        </p>
        <button
          onClick={loadAll}
          className="mt-2 inline-flex items-center gap-2 bg-dahira-primary hover:bg-dahira-dark text-white font-bold px-6 py-3.5 rounded-2xl shadow-lg shadow-dahira-primary/25 transition"
        >
          <RefreshCw className="h-4 w-4" />
          Réessayer
        </button>
      </div>
    );
  }

  if (!user) {
    return <LoginView />;
  }

  if (user.role === 'admin') {
    return <AdminDashboard />;
  }

  if (user.role === 'president') {
    return <PresidentDashboard />;
  }

  if (user.role === 'treasurer') {
    return <TreasurerDashboard />;
  }

  // Adhérents : interface mobile (identique à l'appli mobile DahiraConnect)
  return <MemberMobileView />;
}
