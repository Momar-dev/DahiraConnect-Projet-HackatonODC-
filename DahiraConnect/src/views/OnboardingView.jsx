import React, { useState } from 'react';
import { useDahira } from '../context/DahiraContext';
import { Building, User, Lock, Upload, ArrowRight, ArrowLeft } from 'lucide-react';

export default function OnboardingView({ onBack }) {
  const { registerDahira } = useDahira();
  const [step, setStep] = useState(1);
  const [loading, setLoading] = useState(false);

  // Dahira state
  const [dahira, setDahira] = useState({
    name: '', number: '', address: '', phone: '', email: '', logo: null
  });

  // Admin state
  const [admin, setAdmin] = useState({
    adminName: '', adminPhone: '', adminEmail: '', adminPassword: '', adminConfirm: ''
  });

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => setDahira(d => ({ ...d, logo: ev.target.result }));
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (admin.adminPassword !== admin.adminConfirm) {
      alert("Les mots de passe ne correspondent pas");
      return;
    }
    setLoading(true);
    // Overwrite the existing dahira via API (simulation for SaaS onboarding on single DB)
    try {
      await fetch('http://localhost:3001/api/reset', { method: 'POST' }); // clear old demo
      // In a real multi-tenant SaaS we would create a new Dahira record. Here we just update the seeded one or create the first.
      await fetch('http://localhost:3001/api/dahira', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...dahira, id: 'dahira_001' })
      });
      // Replace the admin user
      await fetch('http://localhost:3001/api/system-users/admin', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: admin.adminName, phone: admin.adminPhone, email: admin.adminEmail, password: admin.adminPassword })
      });
      window.location.reload();
    } catch (e) {
      console.error(e);
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      <div className="hidden lg:flex w-1/3 bg-dahira-primary flex-col p-12 text-white justify-between relative overflow-hidden">
        <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle at 20% 80%, white 0%, transparent 50%)' }} />
        <div className="relative z-10">
          <div className="h-10 w-10 bg-white/20 rounded-xl flex items-center justify-center mb-6">
            <span className="font-black text-xl">D</span>
          </div>
          <h1 className="text-3xl font-black mb-4">Créer votre espace Dahira</h1>
          <p className="text-white/70 text-sm leading-relaxed">
            Rejoignez DahiraConnect pour simplifier la gestion de vos membres, cotisations et cagnottes en un seul endroit.
          </p>
        </div>
        <div className="relative z-10 text-white/40 text-xs">
          DahiraConnect © 2026
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-center px-8 lg:px-24 py-12 overflow-y-auto">
        <div className="w-full max-w-xl mx-auto space-y-8">
          <div className="flex items-center gap-4 mb-8">
            <button onClick={onBack} className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center text-gray-500 hover:bg-gray-200 transition">
              <ArrowLeft className="h-5 w-5" />
            </button>
            <div>
              <p className="text-xs font-bold text-dahira-primary uppercase tracking-wider mb-1">Étape {step} sur 2</p>
              <h2 className="text-2xl font-black text-gray-900">
                {step === 1 ? 'Informations du Dahira' : 'Compte Administrateur'}
              </h2>
            </div>
          </div>

          <form onSubmit={step === 1 ? (e) => { e.preventDefault(); setStep(2); } : handleSubmit} className="space-y-6">
            {step === 1 && (
              <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="flex items-center gap-5 mb-6">
                  <div className="h-20 w-20 rounded-2xl border-2 border-dashed border-gray-300 flex items-center justify-center overflow-hidden bg-white">
                    {dahira.logo ? (
                      <img src={dahira.logo} alt="Logo" className="h-full w-full object-cover" />
                    ) : (
                      <Upload className="h-6 w-6 text-gray-400" />
                    )}
                  </div>
                  <div>
                    <label className="cursor-pointer bg-white border border-gray-200 hover:bg-gray-50 text-gray-700 text-xs font-bold px-4 py-2.5 rounded-lg transition inline-block">
                      Importer le logo
                      <input type="file" accept="image/*" className="hidden" onChange={handleLogoUpload} />
                    </label>
                    <p className="text-xs text-gray-400 mt-2">Le logo apparaîtra sur les cartes membres.</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Nom du Dahira *</label>
                    <input required value={dahira.name} onChange={e => setDahira({...dahira, name: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary outline-none" placeholder="Ex: Dahira Touba" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Numéro officiel</label>
                    <input value={dahira.number} onChange={e => setDahira({...dahira, number: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary outline-none" placeholder="Récépissé..." />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Téléphone *</label>
                    <input required value={dahira.phone} onChange={e => setDahira({...dahira, phone: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary outline-none" placeholder="77 000 00 00" />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Adresse</label>
                    <input value={dahira.address} onChange={e => setDahira({...dahira, address: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-dahira-primary/30 focus:border-dahira-primary outline-none" placeholder="Quartier, Ville" />
                  </div>
                </div>
                <button type="submit" className="w-full bg-dahira-primary text-white font-bold py-3.5 rounded-xl text-sm mt-4 flex items-center justify-center gap-2 hover:bg-dahira-dark transition shadow-lg shadow-dahira-primary/20">
                  Continuer <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5 animate-in fade-in slide-in-from-right-4 duration-500">
                <div className="bg-blue-50 text-blue-800 p-4 rounded-xl text-sm mb-6 flex gap-3 items-start border border-blue-100">
                  <User className="h-5 w-5 flex-shrink-0 text-blue-600 mt-0.5" />
                  <p>Ce compte sera le super-administrateur de votre Dahira. Il pourra configurer la plateforme et inviter le président et le trésorier.</p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Nom complet *</label>
                    <input required value={admin.adminName} onChange={e => setAdmin({...admin, adminName: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-dahira-primary/30 outline-none" placeholder="Nom de l'administrateur" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Téléphone *</label>
                    <input required value={admin.adminPhone} onChange={e => setAdmin({...admin, adminPhone: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-dahira-primary/30 outline-none" placeholder="77 000 00 00" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Email</label>
                    <input type="email" value={admin.adminEmail} onChange={e => setAdmin({...admin, adminEmail: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-dahira-primary/30 outline-none" placeholder="admin@..." />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Mot de passe *</label>
                    <input required type="password" value={admin.adminPassword} onChange={e => setAdmin({...admin, adminPassword: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-dahira-primary/30 outline-none" placeholder="••••••••" />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 uppercase mb-1.5">Confirmer *</label>
                    <input required type="password" value={admin.adminConfirm} onChange={e => setAdmin({...admin, adminConfirm: e.target.value})} className="w-full bg-white border border-gray-200 rounded-xl px-4 py-3 text-sm focus:ring-2 focus:ring-dahira-primary/30 outline-none" placeholder="••••••••" />
                  </div>
                </div>

                <div className="flex gap-4 mt-8">
                  <button type="button" onClick={() => setStep(1)} className="px-6 py-3.5 bg-gray-100 text-gray-600 font-bold text-sm rounded-xl hover:bg-gray-200 transition">
                    Retour
                  </button>
                  <button type="submit" disabled={loading} className="flex-1 bg-dahira-primary text-white font-bold py-3.5 rounded-xl text-sm flex items-center justify-center gap-2 hover:bg-dahira-dark transition shadow-lg shadow-dahira-primary/20 disabled:opacity-70">
                    {loading ? 'Création en cours...' : 'Terminer la configuration'}
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </div>
    </div>
  );
}
