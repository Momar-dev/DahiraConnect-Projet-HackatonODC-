import React from 'react';
import { useDahira } from '../context/DahiraContext';
import {
  LayoutDashboard, Users, CreditCard, FolderOpen, Megaphone, Settings, LogOut, ChevronRight
} from 'lucide-react';

const NAV_ITEMS = {
  admin: [
    { key: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { key: 'members', label: 'Membres', icon: Users },
    { key: 'contributions', label: 'Cotisations', icon: CreditCard },
    { key: 'campaigns', label: 'Cagnottes', icon: FolderOpen },
    { key: 'settings', label: 'Paramètres', icon: Settings },
  ],
  president: [
    { key: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { key: 'members', label: 'Membres', icon: Users },
    { key: 'communication', label: 'Annonces', icon: Megaphone },
  ],
  treasurer: [
    { key: 'dashboard', label: 'Tableau de bord', icon: LayoutDashboard },
    { key: 'transactions', label: 'Transactions', icon: CreditCard },
    { key: 'campaigns', label: 'Cagnottes', icon: FolderOpen },
  ],
};

const ROLE_LABELS = {
  admin: 'Administrateur',
  president: 'Président',
  treasurer: 'Trésorier',
};

const ROLE_COLORS = {
  admin: 'bg-dahira-light text-dahira-dark',
  president: 'bg-dahira-primary/40 text-dahira-light',
  treasurer: 'bg-dahira-dark text-dahira-light ring-1 ring-white/20',
};

export default function Sidebar({ activeTab, setActiveTab }) {
  const { user, dahira, logout } = useDahira();
  const navItems = NAV_ITEMS[user?.role] || [];

  return (
    <aside className="w-64 min-h-screen bg-dahira-dark flex flex-col shadow-xl flex-shrink-0">
      {/* Logo / Dahira name */}
      <div className="p-6 border-b border-white/10">
        <div className="flex items-center gap-3">
          {dahira?.logo ? (
            <img src={dahira.logo} alt="Logo" className="h-10 w-10 rounded-full object-cover ring-2 ring-white/30" />
          ) : (
            <img src="/src/assets/logo.png" alt="DahiraConnect" className="h-10 w-10 rounded-full object-cover ring-2 ring-white/30" onError={e => { e.target.style.display='none'; e.target.nextSibling.style.display='flex'; }} />
          )}
          <div className="h-10 w-10 rounded-full bg-white/15 items-center justify-center hidden">
            <span className="text-white font-black text-lg">D</span>
          </div>
          <div className="min-w-0">
            <p className="text-white font-bold text-sm leading-tight truncate">
              {dahira?.name || 'DahiraConnect'}
            </p>
            <p className="text-white/50 text-xs truncate">{dahira?.number || ''}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ key, label, icon: Icon }) => {
          const isActive = activeTab === key;
          return (
            <button
              key={key}
              onClick={() => setActiveTab(key)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                isActive
                  ? 'bg-white text-dahira-dark shadow-sm'
                  : 'text-white/70 hover:bg-white/10 hover:text-white'
              }`}
            >
              <Icon className="h-4.5 w-4.5 flex-shrink-0" />
              <span>{label}</span>
              {isActive && <ChevronRight className="h-3.5 w-3.5 ml-auto text-dahira-dark" />}
            </button>
          );
        })}
      </nav>

      {/* User info & logout */}
      <div className="p-4 border-t border-white/10">
        <div className="flex items-center gap-3 mb-3">
          <div className="h-9 w-9 rounded-full bg-white/15 flex items-center justify-center flex-shrink-0">
            <span className="text-white font-bold text-sm">
              {user?.name?.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
            </span>
          </div>
          <div className="min-w-0">
            <p className="text-white text-sm font-semibold truncate">{user?.name}</p>
            <span className={`inline-block text-xs font-bold px-2 py-0.5 rounded-full mt-0.5 ${ROLE_COLORS[user?.role]}`}>
              {ROLE_LABELS[user?.role]}
            </span>
          </div>
        </div>
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white/80 hover:text-white text-xs font-semibold transition"
        >
          <LogOut className="h-3.5 w-3.5" />
          Déconnexion
        </button>
      </div>
    </aside>
  );
}
