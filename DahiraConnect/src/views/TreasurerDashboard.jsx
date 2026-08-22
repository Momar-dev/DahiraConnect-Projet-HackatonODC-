import React, { useState } from 'react';
import { useDahira } from '../context/DahiraContext';
import Sidebar from '../components/Sidebar';
import { CreditCard, TrendingUp, TrendingDown, Plus, Download, FileText } from 'lucide-react';

const StatCard = ({ label, value, sub, color }) => (
  <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{label}</p>
    <p className={`text-3xl font-black mt-1 ${color || 'text-gray-900'}`}>{value}</p>
    {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
  </div>
);

export default function TreasurerDashboard() {
  const { members, contributions, campaigns, metrics, addContribution, addCampaign } = useDahira();
  const [activeTab, setActiveTab] = useState('dashboard');

  // Transaction form
  const [trMemberId, setTrMemberId] = useState('');
  const [trType, setTrType] = useState('Cotisation Mensuelle');
  const [trAmount, setTrAmount] = useState('');
  const [trMethod, setTrMethod] = useState('Espèces');
  const [trSuccess, setTrSuccess] = useState(false);

  // Campaign form
  const [cpTitle, setCpTitle] = useState('');
  const [cpDesc, setCpDesc] = useState('');
  const [cpTarget, setCpTarget] = useState('');
  const [cpSuccess, setCpSuccess] = useState(false);

  const handleAddTransaction = async (e) => {
    e.preventDefault();
    if (!trMemberId) return;
    const m = members.find(x => x.id === trMemberId);
    if (!m) return;
    await addContribution(trMemberId, m.name, trType, trAmount, trMethod);
    setTrMemberId(''); setTrAmount('');
    setTrSuccess(true);
    setTimeout(() => setTrSuccess(false), 3000);
  };

  const handleAddCampaign = async (e) => {
    e.preventDefault();
    await addCampaign(cpTitle, cpDesc, cpTarget);
    setCpTitle(''); setCpDesc(''); setCpTarget('');
    setCpSuccess(true);
    setTimeout(() => setCpSuccess(false), 3000);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 overflow-auto">
        <div className="bg-white border-b border-gray-100 px-8 py-5 flex justify-between items-center">
          <div>
            <h1 className="text-xl font-black text-gray-900">
              {activeTab === 'dashboard' && 'Caisse et Trésorerie'}
              {activeTab === 'transactions' && 'Gestion des Transactions'}
              {activeTab === 'campaigns' && 'Cagnottes et Projets'}
            </h1>
            <p className="text-gray-400 text-sm mt-0.5">Espace Trésorier</p>
          </div>
          <button className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-2 rounded-lg text-sm font-bold transition">
            <Download className="h-4 w-4" /> Exporter Excel
          </button>
        </div>

        <div className="p-8 space-y-8">

          {/* ── DASHBOARD ─────────────────────────────────────────────────── */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard label="Caisse Totale" value={`${metrics.total.toLocaleString('fr-FR')} F`} color="text-dahira-primary" />
                <StatCard label="Cotisations" value={`${metrics.cotisations.toLocaleString('fr-FR')} F`} />
                <StatCard label="Dons / Hadiya" value={`${metrics.dons.toLocaleString('fr-FR')} F`} />
                <StatCard label="Entrées du mois" value={`${metrics.monthlyTotal.toLocaleString('fr-FR')} F`} color="text-dahira-primary" />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Main chart area (simulated) */}
                <div className="lg:col-span-2 bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h3 className="font-bold text-gray-800 text-sm mb-4">Évolution de la caisse (2026)</h3>
                  <div className="h-64 flex items-end justify-between gap-2">
                    {[30, 40, 35, 50, 45, 60, 70, 85, 0, 0, 0, 0].map((h, i) => (
                      <div key={i} className="w-full bg-gray-100 rounded-t-sm relative group">
                        <div
                          className="absolute bottom-0 w-full bg-dahira-primary rounded-t-sm transition-all"
                          style={{ height: `${h}%` }}
                        />
                        <span className="absolute -bottom-6 w-full text-center text-xs text-gray-400">
                          {['J','F','M','A','M','J','J','A','S','O','N','D'][i]}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Quick Transaction */}
                <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6">
                  <h3 className="font-bold text-gray-800 text-sm mb-4 flex items-center gap-2">
                    <Plus className="h-4 w-4 text-dahira-primary" /> Encaisser rapide
                  </h3>
                  <form onSubmit={handleAddTransaction} className="space-y-4">
                    {trSuccess && <div className="bg-dahira-primary/5 text-dahira-primary p-2 rounded text-xs font-bold text-center">Enregistré !</div>}
                    <div>
                      <select required value={trMemberId} onChange={e => setTrMemberId(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm">
                        <option value="">Sélectionner un membre...</option>
                        {members.filter(m => m.status === 'active').map(m => (
                          <option key={m.id} value={m.id}>{m.name} (+221 {m.phone})</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <input required type="number" value={trAmount} onChange={e => setTrAmount(e.target.value)} placeholder="Montant (FCFA)" className="w-full border border-gray-200 rounded-xl px-3 py-2 text-sm" />
                    </div>
                    <button type="submit" className="w-full bg-dahira-primary hover:bg-dahira-dark text-white font-bold text-sm py-2 rounded-xl transition">
                      Valider
                    </button>
                  </form>
                </div>
              </div>
            </div>
          )}

          {/* ── TRANSACTIONS ──────────────────────────────────────────────── */}
          {activeTab === 'transactions' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                  <span className="font-bold text-gray-800 text-sm">Saisir une transaction manuelle</span>
                </div>
                <form onSubmit={handleAddTransaction} className="p-6 space-y-4">
                  {trSuccess && <div className="bg-dahira-primary/5 border border-dahira-primary/20 rounded-xl p-3 text-sm font-semibold text-dahira-primary">Transaction enregistrée avec succès.</div>}
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    <div className="col-span-2">
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Membre *</label>
                      <select required value={trMemberId} onChange={e => setTrMemberId(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary">
                        <option value="">Choisir...</option>
                        {members.filter(m => m.status === 'active').map(m => (
                          <option key={m.id} value={m.id}>{m.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Type</label>
                      <select value={trType} onChange={e => setTrType(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary">
                        <option value="Cotisation Mensuelle">Cotisation Mensuelle</option>
                        <option value="Hadiya">Hadiya</option>
                        <option value="Don - Cagnotte">Don - Cagnotte</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Montant *</label>
                      <input required type="number" value={trAmount} onChange={e => setTrAmount(e.target.value)} placeholder="0" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Méthode</label>
                      <select value={trMethod} onChange={e => setTrMethod(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary">
                        <option value="Espèces">Espèces</option>
                        <option value="Wave">Wave</option>
                        <option value="Orange Money">Orange Money</option>
                        <option value="Chèque">Chèque</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex justify-end mt-4">
                    <button type="submit" className="bg-dahira-primary hover:bg-dahira-dark text-white font-bold text-sm px-6 py-2.5 rounded-xl transition">Encaisser</button>
                  </div>
                </form>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <span className="font-bold text-gray-800 text-sm">Historique des transactions</span>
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
                  <h3 className="font-bold text-gray-800 text-sm">Lancer une nouvelle collecte</h3>
                </div>
                <form onSubmit={handleAddCampaign} className="p-6 space-y-4">
                  {cpSuccess && <div className="bg-dahira-primary/5 border border-dahira-primary/20 rounded-xl p-3 text-sm font-semibold text-dahira-primary">Collecte lancée avec succès.</div>}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Titre *</label>
                      <input required value={cpTitle} onChange={e => setCpTitle(e.target.value)} placeholder="Ex: Magal 2026" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Objectif (FCFA) *</label>
                      <input required type="number" value={cpTarget} onChange={e => setCpTarget(e.target.value)} placeholder="0" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary" />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Description</label>
                    <textarea value={cpDesc} onChange={e => setCpDesc(e.target.value)} rows={2} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary" />
                  </div>
                  <div className="flex justify-end">
                    <button type="submit" className="bg-dahira-primary hover:bg-dahira-dark text-white font-bold text-sm px-6 py-2.5 rounded-xl transition">Créer la collecte</button>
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
        </div>
      </main>
    </div>
  );
}
