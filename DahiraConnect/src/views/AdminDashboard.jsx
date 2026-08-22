import React, { useState } from 'react';
import { useDahira } from '../context/DahiraContext';
import Sidebar from '../components/Sidebar';
import {
  Users, TrendingUp, CreditCard, FolderOpen,
  CheckCircle, Clock, Plus, Trash2, Eye, EyeOff,
  Search, Download
} from 'lucide-react';

// ─── Shared stat card ────────────────────────────────────────────────────────
const StatCard = ({ label, value, sub, color }) => (
  <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{label}</p>
    <p className={`text-3xl font-black mt-1 ${color || 'text-gray-900'}`}>{value}</p>
    {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
  </div>
);

// ─── Main ─────────────────────────────────────────────────────────────────────
export default function AdminDashboard() {
  const {
    members, contributions, campaigns, events, metrics,
    createMember, approveMember, deleteMember,
    addCampaign, addEvent, deleteEvent,
    resetAllData
  } = useDahira();

  const [activeTab, setActiveTab] = useState('dashboard');

  // Member form
  const [mName, setMName] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mEmail, setMEmail] = useState('');
  const [mCode, setMCode] = useState('');
  const [mResult, setMResult] = useState(null);
  const [mError, setMError] = useState('');
  const [showCode, setShowCode] = useState(false);
  const [mSearch, setMSearch] = useState('');

  // Campaign form
  const [cpTitle, setCpTitle] = useState('');
  const [cpDesc, setCpDesc] = useState('');
  const [cpTarget, setCpTarget] = useState('');
  const [cpSuccess, setCpSuccess] = useState(false);

  const handleCreateMember = async (e) => {
    e.preventDefault();
    setMError('');
    const res = await createMember(mName, mPhone, mEmail, mCode);
    if (res.success) {
      setMResult(res);
      setMName(''); setMPhone(''); setMEmail(''); setMCode('');
      setTimeout(() => setMResult(null), 10000);
    } else {
      setMError(res.message);
    }
  };

  const handleCreateCampaign = async (e) => {
    e.preventDefault();
    await addCampaign(cpTitle, cpDesc, cpTarget);
    setCpTitle(''); setCpDesc(''); setCpTarget('');
    setCpSuccess(true);
    setTimeout(() => setCpSuccess(false), 3000);
  };

  const filteredMembers = members.filter(m =>
    m.name.toLowerCase().includes(mSearch.toLowerCase()) || m.phone.includes(mSearch)
  );
  const pendingMembers = members.filter(m => m.status === 'pending');
  const activeMembers = members.filter(m => m.status === 'active');

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 overflow-auto">
        {/* Page header */}
        <div className="bg-white border-b border-gray-100 px-8 py-5">
          <h1 className="text-xl font-black text-gray-900">
            {activeTab === 'dashboard' && 'Tableau de bord'}
            {activeTab === 'members' && 'Gestion des membres'}
            {activeTab === 'contributions' && 'Cotisations'}
            {activeTab === 'campaigns' && 'Cagnottes et projets'}
            {activeTab === 'settings' && 'Paramètres'}
          </h1>
          <p className="text-gray-400 text-sm mt-0.5">Espace Administrateur Dahira</p>
        </div>

        <div className="p-8 space-y-8">

          {/* ── DASHBOARD ─────────────────────────────────────────────────── */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              {/* Stats row */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard label="Membres actifs" value={metrics.totalMembers} sub="adhérents vérifiés" color="text-dahira-primary" />
                <StatCard label="En attente" value={metrics.pendingMembers} sub="à valider" color={metrics.pendingMembers > 0 ? 'text-amber-600' : 'text-gray-900'} />
                <StatCard label="Caisse totale" value={`${metrics.total.toLocaleString('fr-FR')} F`} sub="FCFA collectés" color="text-dahira-primary" />
                <StatCard label="Ce mois-ci" value={`${metrics.monthlyTotal.toLocaleString('fr-FR')} F`} sub="entrées du mois" />
              </div>

              {/* Pending members quick action */}
              {pendingMembers.length > 0 && (
                <div className="bg-white rounded-2xl border border-amber-100 shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-100 bg-amber-50/50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-amber-600" />
                      <span className="font-bold text-gray-800 text-sm">Demandes d'adhésion en attente</span>
                    </div>
                    <span className="bg-amber-500 text-white text-xs font-bold px-2.5 py-0.5 rounded-full">
                      {pendingMembers.length}
                    </span>
                  </div>
                  <div className="divide-y">
                    {pendingMembers.map(m => (
                      <div key={m.id} className="px-6 py-4 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-gray-800 text-sm">{m.name}</p>
                          <p className="text-xs text-gray-400 mt-0.5">+221 {m.phone} — Inscrit le {m.join_date}</p>
                        </div>
                        <button
                          onClick={() => approveMember(m.id)}
                          className="flex items-center gap-1.5 bg-dahira-primary hover:bg-dahira-dark text-white text-xs font-bold px-4 py-2 rounded-lg transition"
                        >
                          <CheckCircle className="h-3.5 w-3.5" /> Approuver
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent transactions */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                  <span className="font-bold text-gray-800 text-sm">Dernières transactions</span>
                  <button onClick={() => setActiveTab('contributions')} className="text-xs text-dahira-primary font-semibold hover:underline">
                    Voir tout
                  </button>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50 text-gray-400 font-bold uppercase tracking-wider border-b">
                        <th className="px-6 py-3">Membre</th>
                        <th className="px-6 py-3">Type</th>
                        <th className="px-6 py-3">Montant</th>
                        <th className="px-6 py-3">Date</th>
                        <th className="px-6 py-3">Méthode</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {contributions.slice(0, 5).map(c => (
                        <tr key={c.id} className="hover:bg-gray-50/50 text-gray-700">
                          <td className="px-6 py-3.5 font-semibold">{c.member_name}</td>
                          <td className="px-6 py-3.5">{c.type}</td>
                          <td className="px-6 py-3.5 font-bold text-dahira-primary">{c.amount.toLocaleString('fr-FR')} F</td>
                          <td className="px-6 py-3.5 text-gray-400">{c.date}</td>
                          <td className="px-6 py-3.5">
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                              c.payment_method === 'Wave' ? 'bg-blue-100 text-blue-700' :
                              c.payment_method === 'Orange Money' ? 'bg-orange-100 text-orange-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>{c.payment_method}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ── MEMBERS ───────────────────────────────────────────────────── */}
          {activeTab === 'members' && (
            <div className="space-y-6">
              {/* Create member */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h3 className="font-bold text-gray-800 flex items-center gap-2 text-sm">
                    <Plus className="h-4 w-4 text-dahira-primary" /> Créer un nouvel adhérent
                  </h3>
                </div>
                <form onSubmit={handleCreateMember} className="p-6 space-y-4">
                  {mResult && (
                    <div className="bg-dahira-primary/5 border border-dahira-primary/20 rounded-xl p-4">
                      <p className="font-bold text-dahira-primary text-sm mb-2">Adhérent créé avec succès</p>
                      <div className="bg-white border border-gray-100 rounded-lg p-3 font-mono text-sm">
                        <p className="text-gray-500 text-xs mb-1">Identifiants à transmettre par WhatsApp :</p>
                        <p className="font-bold text-gray-800">Téléphone : <span className="text-dahira-primary">+221 {mResult.member.phone}</span></p>
                        <p className="font-bold text-gray-800">Code d'accès : <span className="text-2xl text-dahira-primary tracking-widest">{mResult.code}</span></p>
                      </div>
                    </div>
                  )}
                  {mError && (
                    <div className="bg-red-50 border border-red-200 text-red-700 rounded-xl p-3 text-sm">{mError}</div>
                  )}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Nom complet *</label>
                      <input required value={mName} onChange={e => setMName(e.target.value)} placeholder="Ex: Modou Lo" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Numéro de téléphone *</label>
                      <div className="flex">
                        <span className="flex items-center px-3 border border-r-0 border-gray-200 rounded-l-xl text-gray-400 text-sm bg-gray-50 font-semibold">+221</span>
                        <input required value={mPhone} onChange={e => setMPhone(e.target.value.replace(/\D/g, ''))} placeholder="77 000 00 00" className="flex-1 border border-gray-200 rounded-r-xl px-3 py-2.5 text-sm font-semibold text-gray-800 focus:outline-none focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary" />
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Email (optionnel)</label>
                      <input value={mEmail} onChange={e => setMEmail(e.target.value)} type="email" placeholder="email@exemple.com" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Code d'accès (laisser vide = auto)</label>
                      <div className="relative">
                        <input
                          value={mCode}
                          onChange={e => setMCode(e.target.value.replace(/\D/g, '').substring(0, 6))}
                          type={showCode ? 'text' : 'password'}
                          placeholder="Auto-généré si vide"
                          maxLength={6}
                          className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm font-bold tracking-widest text-gray-800 focus:outline-none focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary pr-10"
                        />
                        <button type="button" onClick={() => setShowCode(!showCode)} className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400">
                          {showCode ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                        </button>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <button type="submit" className="bg-dahira-primary hover:bg-dahira-dark text-white font-bold text-sm px-6 py-2.5 rounded-xl transition shadow-sm">
                      Créer l'adhérent
                    </button>
                  </div>
                </form>
              </div>

              {/* Members list */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between gap-4">
                  <h3 className="font-bold text-gray-800 text-sm whitespace-nowrap">Liste des adhérents ({members.length})</h3>
                  <div className="relative flex-1 max-w-xs">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-400" />
                    <input value={mSearch} onChange={e => setMSearch(e.target.value)} placeholder="Rechercher..." className="w-full border border-gray-200 rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none focus:ring-1 focus:ring-dahira-primary/30" />
                  </div>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50 text-gray-400 font-bold uppercase tracking-wider border-b">
                        <th className="px-6 py-3">Nom</th>
                        <th className="px-6 py-3">Téléphone</th>
                        <th className="px-6 py-3">Code accès</th>
                        <th className="px-6 py-3">Cotisé (F)</th>
                        <th className="px-6 py-3">Statut</th>
                        <th className="px-6 py-3">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {filteredMembers.map(m => (
                        <tr key={m.id} className="hover:bg-gray-50/50 text-gray-700">
                          <td className="px-6 py-3.5 font-bold">{m.name}</td>
                          <td className="px-6 py-3.5 font-mono">+221 {m.phone}</td>
                          <td className="px-6 py-3.5">
                            <span className="font-mono font-black text-dahira-primary bg-dahira-primary/5 px-2 py-0.5 rounded">{m.code}</span>
                          </td>
                          <td className="px-6 py-3.5 font-bold">{m.contributions.toLocaleString('fr-FR')}</td>
                          <td className="px-6 py-3.5">
                            {m.status === 'active' ? (
                              <span className="bg-dahira-light text-dahira-dark font-bold px-2 py-0.5 rounded">Actif</span>
                            ) : (
                              <span className="bg-amber-100 text-amber-700 font-bold px-2 py-0.5 rounded">En attente</span>
                            )}
                          </td>
                          <td className="px-6 py-3.5">
                            <div className="flex items-center gap-2">
                              {m.status === 'pending' && (
                                <button onClick={() => approveMember(m.id)} className="text-dahira-primary hover:underline font-bold text-xs">Approuver</button>
                              )}
                              <button onClick={() => { if(window.confirm('Supprimer cet adhérent ?')) deleteMember(m.id); }} className="text-gray-300 hover:text-red-500 transition">
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ── CONTRIBUTIONS ─────────────────────────────────────────────── */}
          {activeTab === 'contributions' && (
            <div className="space-y-4">
              <div className="grid grid-cols-3 gap-5">
                <StatCard label="Total collecté" value={`${metrics.total.toLocaleString('fr-FR')} F`} color="text-dahira-primary" />
                <StatCard label="Cotisations" value={`${metrics.cotisations.toLocaleString('fr-FR')} F`} />
                <StatCard label="Dons / Hadiya" value={`${metrics.dons.toLocaleString('fr-FR')} F`} />
              </div>
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                  <span className="font-bold text-gray-800 text-sm">Historique complet des transactions</span>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="bg-gray-50 text-gray-400 font-bold uppercase tracking-wider border-b">
                        <th className="px-6 py-3">Adhérent</th>
                        <th className="px-6 py-3">Type</th>
                        <th className="px-6 py-3">Montant</th>
                        <th className="px-6 py-3">Date</th>
                        <th className="px-6 py-3">Méthode</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y">
                      {contributions.map(c => (
                        <tr key={c.id} className="hover:bg-gray-50/50 text-gray-700">
                          <td className="px-6 py-3.5 font-semibold">{c.member_name}</td>
                          <td className="px-6 py-3.5">{c.type}</td>
                          <td className="px-6 py-3.5 font-bold text-dahira-primary">{c.amount.toLocaleString('fr-FR')} F</td>
                          <td className="px-6 py-3.5 text-gray-400">{c.date}</td>
                          <td className="px-6 py-3.5">
                            <span className={`px-2 py-0.5 rounded text-xs font-bold ${
                              c.payment_method === 'Wave' ? 'bg-blue-100 text-blue-700' :
                              c.payment_method === 'Orange Money' ? 'bg-orange-100 text-orange-700' :
                              'bg-gray-100 text-gray-700'
                            }`}>{c.payment_method}</span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ── CAMPAIGNS ─────────────────────────────────────────────────── */}
          {activeTab === 'campaigns' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h3 className="font-bold text-gray-800 text-sm">Créer une nouvelle cagnotte</h3>
                </div>
                <form onSubmit={handleCreateCampaign} className="p-6 space-y-4">
                  {cpSuccess && <div className="bg-dahira-primary/5 border border-dahira-primary/20 rounded-xl p-3 text-sm font-semibold text-dahira-primary">Cagnotte créée avec succès.</div>}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Titre *</label>
                      <input required value={cpTitle} onChange={e => setCpTitle(e.target.value)} placeholder="Ex: Rénovation de la salle" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Objectif (FCFA) *</label>
                      <input required type="number" value={cpTarget} onChange={e => setCpTarget(e.target.value)} placeholder="Ex: 500000" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Description</label>
                    <textarea value={cpDesc} onChange={e => setCpDesc(e.target.value)} rows={2} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary" />
                  </div>
                  <div className="flex justify-end">
                    <button type="submit" className="bg-dahira-primary hover:bg-dahira-dark text-white font-bold text-sm px-6 py-2.5 rounded-xl transition">Créer la cagnotte</button>
                  </div>
                </form>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {campaigns.map(c => {
                  const pct = Math.min(100, Math.round((c.current_amount / c.target_amount) * 100));
                  return (
                    <div key={c.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
                      <h4 className="font-bold text-gray-800">{c.title}</h4>
                      <p className="text-xs text-gray-500">{c.description}</p>
                      <div className="space-y-1">
                        <div className="flex justify-between text-xs font-semibold">
                          <span className="text-dahira-primary">{pct}% atteint</span>
                          <span className="text-gray-500">{c.current_amount.toLocaleString()} / {c.target_amount.toLocaleString()} F</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2 overflow-hidden">
                          <div className="bg-dahira-primary h-full rounded-full transition-all" style={{ width: `${pct}%` }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* ── SETTINGS ──────────────────────────────────────────────────── */}
          {activeTab === 'settings' && <SettingsPanel />}
        </div>
      </main>
    </div>
  );
}

// ─── Settings Panel (embedded in Admin) ──────────────────────────────────────
function SettingsPanel() {
  const { dahira, updateDahira, resetAllData } = useDahira();
  const [form, setForm] = useState({
    name: dahira?.name || '',
    number: dahira?.number || '',
    address: dahira?.address || '',
    phone: dahira?.phone || '',
    email: dahira?.email || '',
    logo: dahira?.logo || null,
  });
  const [saved, setSaved] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    await updateDahira({ ...dahira, ...form });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setForm(f => ({ ...f, logo: ev.target.result }));
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-100">
          <h3 className="font-bold text-gray-800">Informations du Dahira</h3>
        </div>
        <form onSubmit={handleSave} className="p-6 space-y-4">
          {saved && <div className="bg-dahira-primary/5 border border-dahira-primary/20 rounded-xl p-3 text-sm font-semibold text-dahira-primary">Modifications enregistrées.</div>}

          {/* Logo */}
          <div className="flex items-center gap-5">
            <div className="h-20 w-20 rounded-2xl border-2 border-dashed border-gray-200 flex items-center justify-center overflow-hidden flex-shrink-0 bg-gray-50">
              {form.logo ? (
                <img src={form.logo} alt="Logo" className="h-full w-full object-cover" />
              ) : (
                <span className="text-3xl font-black text-gray-300">D</span>
              )}
            </div>
            <div>
              <label className="cursor-pointer bg-white border border-gray-200 text-gray-700 hover:bg-gray-50 text-xs font-bold px-4 py-2 rounded-lg transition inline-block">
                Choisir un logo
                <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
              </label>
              <p className="text-xs text-gray-400 mt-1">PNG, JPG ou SVG. Max 2 Mo.</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {[
              { key: 'name', label: 'Nom du Dahira', placeholder: 'Ex: Hizbut Tarqiyyah' },
              { key: 'number', label: 'Numéro officiel', placeholder: 'Ex: HT-DKR-2019-001' },
              { key: 'address', label: 'Adresse', placeholder: 'Quartier, Ville' },
              { key: 'phone', label: 'Téléphone', placeholder: '338421567' },
              { key: 'email', label: 'Email officiel', placeholder: 'contact@dahira.sn' },
            ].map(({ key, label, placeholder }) => (
              <div key={key} className={key === 'address' || key === 'email' ? 'col-span-2' : ''}>
                <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">{label}</label>
                <input
                  value={form[key] || ''}
                  onChange={e => setForm(f => ({ ...f, [key]: e.target.value }))}
                  placeholder={placeholder}
                  className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm text-gray-800 focus:outline-none focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary"
                />
              </div>
            ))}
          </div>

          <div className="flex justify-end">
            <button type="submit" className="bg-dahira-primary hover:bg-dahira-dark text-white font-bold text-sm px-6 py-2.5 rounded-xl transition">
              Enregistrer les modifications
            </button>
          </div>
        </form>
      </div>

      {/* Danger zone */}
      <div className="bg-white rounded-2xl border border-red-100 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-red-100">
          <h3 className="font-bold text-red-700 text-sm">Zone de danger</h3>
        </div>
        <div className="p-6 flex items-center justify-between">
          <div>
            <p className="font-semibold text-gray-800 text-sm">Réinitialiser toutes les données</p>
            <p className="text-xs text-gray-400 mt-0.5">Remet l'application à son état initial de démonstration.</p>
          </div>
          <button
            onClick={() => { if (window.confirm('Réinitialiser toutes les données ?')) resetAllData(); }}
            className="bg-red-50 hover:bg-red-100 border border-red-200 text-red-700 font-bold text-xs px-5 py-2.5 rounded-xl transition"
          >
            Réinitialiser
          </button>
        </div>
      </div>
    </div>
  );
}
