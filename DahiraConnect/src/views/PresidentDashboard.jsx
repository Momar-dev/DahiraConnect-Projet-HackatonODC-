import React, { useState } from 'react';
import { useDahira } from '../context/DahiraContext';
import Sidebar from '../components/Sidebar';
import { Users, CreditCard, Calendar, CheckCircle, Clock, Plus, Trash2 } from 'lucide-react';

const StatCard = ({ label, value, sub, color }) => (
  <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm">
    <p className="text-xs font-bold text-gray-400 uppercase tracking-wider">{label}</p>
    <p className={`text-3xl font-black mt-1 ${color || 'text-gray-900'}`}>{value}</p>
    {sub && <p className="text-xs text-gray-400 mt-1">{sub}</p>}
  </div>
);

export default function PresidentDashboard() {
  const { members, events, metrics, approveMember, addEvent, deleteEvent } = useDahira();
  const [activeTab, setActiveTab] = useState('dashboard');

  // Announcement form
  const [evTitle, setEvTitle] = useState('');
  const [evContent, setEvContent] = useState('');
  const [evType, setEvType] = useState('announcement');
  const [evDate, setEvDate] = useState('');
  const [evTime, setEvTime] = useState('');
  const [evLocation, setEvLocation] = useState('');
  const [evSuccess, setEvSuccess] = useState(false);

  const pendingMembers = members.filter(m => m.status === 'pending');
  const activeMembers = members.filter(m => m.status === 'active');

  const handlePublish = async (e) => {
    e.preventDefault();
    await addEvent(evTitle, evContent, evType, evDate, evTime, evLocation);
    setEvTitle(''); setEvContent(''); setEvDate(''); setEvTime(''); setEvLocation('');
    setEvSuccess(true);
    setTimeout(() => setEvSuccess(false), 3000);
  };

  return (
    <div className="flex min-h-screen bg-gray-50">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      <main className="flex-1 overflow-auto">
        <div className="bg-white border-b border-gray-100 px-8 py-5">
          <h1 className="text-xl font-black text-gray-900">
            {activeTab === 'dashboard' && 'Tableau de bord'}
            {activeTab === 'members' && 'Membres'}
            {activeTab === 'communication' && 'Annonces et Événements'}
          </h1>
          <p className="text-gray-400 text-sm mt-0.5">Espace Président</p>
        </div>

        <div className="p-8 space-y-8">

          {/* ── DASHBOARD ─────────────────────────────────────────────────── */}
          {activeTab === 'dashboard' && (
            <div className="space-y-8">
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
                <StatCard label="Membres actifs" value={metrics.totalMembers} color="text-dahira-primary" />
                <StatCard label="En attente" value={metrics.pendingMembers} color={metrics.pendingMembers > 0 ? 'text-amber-600' : 'text-gray-900'} />
                <StatCard label="Caisse totale" value={`${metrics.total.toLocaleString('fr-FR')} F`} color="text-dahira-primary" />
                <StatCard label="Annonces publiées" value={events.length} />
              </div>

              {pendingMembers.length > 0 && (
                <div className="bg-white rounded-2xl border border-amber-100 shadow-sm overflow-hidden">
                  <div className="px-6 py-4 border-b border-gray-100 bg-amber-50/50 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-amber-600" />
                      <span className="font-bold text-gray-800 text-sm">Demandes d'adhésion</span>
                    </div>
                    <span className="bg-amber-500 text-white text-xs font-bold px-2.5 py-0.5 rounded-full">{pendingMembers.length}</span>
                  </div>
                  <div className="divide-y">
                    {pendingMembers.map(m => (
                      <div key={m.id} className="px-6 py-4 flex items-center justify-between">
                        <div>
                          <p className="font-bold text-gray-800 text-sm">{m.name}</p>
                          <p className="text-xs text-gray-400 mt-0.5">+221 {m.phone}</p>
                        </div>
                        <button onClick={() => approveMember(m.id)}
                          className="flex items-center gap-1.5 bg-dahira-primary hover:bg-dahira-dark text-white text-xs font-bold px-4 py-2 rounded-lg transition">
                          <CheckCircle className="h-3.5 w-3.5" /> Approuver
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Recent events */}
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                  <span className="font-bold text-gray-800 text-sm">Publications récentes</span>
                  <button onClick={() => setActiveTab('communication')} className="text-xs text-dahira-primary font-semibold hover:underline">Voir tout</button>
                </div>
                {events.slice(0, 3).map(e => (
                  <div key={e.id} className="px-6 py-4 border-b border-gray-50 last:border-0">
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <span className={`text-xs font-bold px-2 py-0.5 rounded mr-2 ${e.type === 'event' ? 'bg-dahira-light text-dahira-dark' : 'bg-gray-100 text-gray-600'}`}>
                          {e.type === 'event' ? 'Événement' : 'Annonce'}
                        </span>
                        <span className="font-semibold text-gray-800 text-sm">{e.title}</span>
                        <p className="text-xs text-gray-400 mt-1 line-clamp-1">{e.content}</p>
                      </div>
                      <span className="text-xs text-gray-400 whitespace-nowrap">{e.date}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* ── MEMBERS ───────────────────────────────────────────────────── */}
          {activeTab === 'members' && (
            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 flex items-center justify-between">
                <span className="font-bold text-gray-800 text-sm">Tous les adhérents ({members.length})</span>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="bg-gray-50 text-gray-400 font-bold uppercase tracking-wider border-b">
                      <th className="px-6 py-3">Nom</th>
                      <th className="px-6 py-3">Téléphone</th>
                      <th className="px-6 py-3">Cotisé (F)</th>
                      <th className="px-6 py-3">Statut</th>
                      <th className="px-6 py-3">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {members.map(m => (
                      <tr key={m.id} className="hover:bg-gray-50/50 text-gray-700">
                        <td className="px-6 py-3.5 font-bold">{m.name}</td>
                        <td className="px-6 py-3.5 font-mono">+221 {m.phone}</td>
                        <td className="px-6 py-3.5 font-bold text-dahira-primary">{m.contributions.toLocaleString('fr-FR')}</td>
                        <td className="px-6 py-3.5">
                          {m.status === 'active'
                            ? <span className="bg-dahira-light text-dahira-dark font-bold px-2 py-0.5 rounded text-xs">Actif</span>
                            : <span className="bg-amber-100 text-amber-700 font-bold px-2 py-0.5 rounded text-xs">En attente</span>}
                        </td>
                        <td className="px-6 py-3.5">
                          {m.status === 'pending' && (
                            <button onClick={() => approveMember(m.id)} className="text-dahira-primary hover:underline font-bold text-xs">Approuver</button>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* ── COMMUNICATION ─────────────────────────────────────────────── */}
          {activeTab === 'communication' && (
            <div className="space-y-6">
              <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
                <div className="px-6 py-4 border-b border-gray-100">
                  <h3 className="font-bold text-gray-800 text-sm">Nouvelle publication</h3>
                </div>
                <form onSubmit={handlePublish} className="p-6 space-y-4">
                  {evSuccess && <div className="bg-dahira-primary/5 border border-dahira-primary/20 rounded-xl p-3 text-sm font-semibold text-dahira-primary">Publication envoyée aux adhérents.</div>}
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Titre *</label>
                      <input required value={evTitle} onChange={e => setEvTitle(e.target.value)} placeholder="Titre de l'annonce" className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary" />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Type</label>
                      <select value={evType} onChange={e => setEvType(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary">
                        <option value="announcement">Annonce</option>
                        <option value="event">Événement</option>
                      </select>
                    </div>
                  </div>
                  {evType === 'event' && (
                    <div className="grid grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Date</label>
                        <input type="date" value={evDate} onChange={e => setEvDate(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-dahira-primary/30" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Heure</label>
                        <input type="time" value={evTime} onChange={e => setEvTime(e.target.value)} className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-dahira-primary/30" />
                      </div>
                      <div>
                        <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Lieu</label>
                        <input value={evLocation} onChange={e => setEvLocation(e.target.value)} placeholder="Siège Dahira" className="w-full border border-gray-200 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-dahira-primary/30" />
                      </div>
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Contenu *</label>
                    <textarea required value={evContent} onChange={e => setEvContent(e.target.value)} rows={3} placeholder="Détails de l'annonce..." className="w-full border border-gray-200 rounded-xl px-3.5 py-2.5 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary" />
                  </div>
                  <div className="flex justify-end">
                    <button type="submit" className="bg-dahira-primary hover:bg-dahira-dark text-white font-bold text-sm px-6 py-2.5 rounded-xl transition">Publier</button>
                  </div>
                </form>
              </div>

              <div className="space-y-3">
                {events.map(e => (
                  <div key={e.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className={`text-xs font-bold px-2 py-0.5 rounded ${e.type === 'event' ? 'bg-dahira-light text-dahira-dark' : 'bg-gray-100 text-gray-600'}`}>
                            {e.type === 'event' ? 'Événement' : 'Annonce'}
                          </span>
                          {e.date && <span className="text-xs text-gray-400">{e.date} {e.time && `à ${e.time}`}</span>}
                        </div>
                        <h4 className="font-bold text-gray-800">{e.title}</h4>
                        <p className="text-sm text-gray-500 mt-1">{e.content}</p>
                        {e.location && <p className="text-xs text-gray-400 mt-1.5">Lieu : {e.location}</p>}
                      </div>
                      <button onClick={() => deleteEvent(e.id)} className="text-gray-300 hover:text-red-500 transition flex-shrink-0">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
