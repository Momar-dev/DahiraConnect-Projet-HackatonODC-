import React, { useState } from 'react';
import { useDahira } from '../context/DahiraContext';
import { Eye, EyeOff, BookOpen, Building } from 'lucide-react';
import OnboardingView from './OnboardingView';
import GuideView from './GuideView';

export default function LoginView() {
  const { login, loginMobile } = useDahira();
  const [mode, setMode] = useState('admin'); // 'admin' | 'member'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [code, setCode] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showGuide, setShowGuide] = useState(false);

  if (showOnboarding) {
    return <OnboardingView onBack={() => setShowOnboarding(false)} />;
  }

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true); setError('');
    if (mode === 'member') {
      if (!phone || !code) { setError('Veuillez remplir tous les champs.'); setLoading(false); return; }
      const res = await loginMobile(phone, code);
      if (!res.success) setError(res.message);
    } else {
      if (!email || !password) { setError('Veuillez remplir tous les champs.'); setLoading(false); return; }
      const res = await login(email, password);
      if (!res.success) setError(res.message);
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex bg-gray-50">
      {showGuide && <GuideView onClose={() => setShowGuide(false)} />}
      {/* Left Panel */}
      <div className="hidden lg:flex w-1/2 bg-dahira-primary flex-col justify-between p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10"
          style={{ backgroundImage: 'radial-gradient(circle at 20% 80%, white 0%, transparent 50%), radial-gradient(circle at 80% 20%, white 0%, transparent 50%)' }}
        />
        <div className="relative z-10">
          <div className="flex items-center gap-3">
            <img
              src="/src/assets/logo.png"
              alt="DahiraConnect"
              className="h-14 w-14 rounded-full object-cover ring-4 ring-white/30 shadow-xl"
              onError={e => { e.target.style.display='none'; }}
            />
            <span className="text-white font-extrabold text-xl tracking-wide">DahiraConnect</span>
          </div>
        </div>

        <div className="relative z-10 space-y-6">
          <div className="space-y-2">
            <h1 className="text-4xl font-black text-white leading-tight">
              La plateforme digitale de votre Dahira
            </h1>
            <p className="text-white/70 text-base leading-relaxed max-w-sm">
              Gérez vos adhérents, suivez la trésorerie et communiquez avec votre communauté depuis un seul espace sécurisé.
            </p>
          </div>

          <div className="grid grid-cols-3 gap-4">
            {[
              { label: 'Membres gérés', value: '100+' },
              { label: 'Transactions', value: '100%' },
              { label: 'Disponibilité', value: '24/7' },
            ].map(({ label, value }) => (
              <div key={label} className="bg-white/10 rounded-xl p-4 text-center">
                <p className="text-white font-black text-2xl">{value}</p>
                <p className="text-white/60 text-xs mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 text-white/40 text-xs flex justify-between items-center">
          <span>DahiraConnect © 2026 Plateforme SaaS de gestion communautaire</span>
        </div>
      </div>

      {/* Right Panel */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-sm space-y-7">

          {/* Logo mobile */}
          <div className="flex items-center gap-3 lg:hidden">
            <img src="/src/assets/logo.png" alt="DahiraConnect"
              className="h-10 w-10 rounded-full object-cover ring-2 ring-dahira-primary/20"
              onError={e => { e.target.style.display='none'; }} />
            <span className="font-black text-gray-900 text-lg">DahiraConnect</span>
          </div>

          {/* Title */}
          <div>
            <div className="flex items-center gap-2 mb-1">
              <div className="h-1 w-8 rounded-full bg-dahira-primary"></div>
              <div className="h-1 w-3 rounded-full bg-dahira-primary/30"></div>
            </div>
            <h2
              className="text-4xl font-black tracking-tight"
              style={{
                background: 'linear-gradient(135deg, #0F172A 0%, var(--color-dahira-primary) 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
              }}
            >
              Connexion
            </h2>
            <p className="text-gray-400 text-sm mt-1.5">Accédez à votre espace de gestion</p>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 rounded-2xl px-4 py-3 text-sm font-semibold">
              {error}
            </div>
          )}

          {/* Toggle Administration / Adhérent */}
          <div className="grid grid-cols-2 gap-1 bg-gray-100 rounded-xl p-1">
            <button
              type="button"
              onClick={() => { setMode('admin'); setError(''); }}
              className={`py-2 rounded-lg text-xs font-bold transition ${mode === 'admin' ? 'bg-white text-dahira-primary shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
            >
              Espace Administration
            </button>
            <button
              type="button"
              onClick={() => { setMode('member'); setError(''); }}
              className={`py-2 rounded-lg text-xs font-bold transition ${mode === 'member' ? 'bg-white text-dahira-primary shadow-sm' : 'text-gray-400 hover:text-gray-600'}`}
            >
              Espace Adhérent
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'member' ? (
              <>
                {/* Téléphone */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                    Téléphone
                  </label>
                  <div className="flex">
                    <span className="inline-flex items-center bg-gray-50 border border-r-0 border-gray-100 rounded-l-2xl px-4 text-sm font-bold text-gray-400">+221</span>
                    <input
                      type="tel"
                      placeholder="77 000 00 00"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full bg-gray-50 border border-gray-100 rounded-r-2xl px-4 py-3.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:bg-white focus:ring-2 focus:ring-dahira-primary/20 focus:border-dahira-primary transition"
                    />
                  </div>
                </div>

                {/* Code */}
                <div>
                  <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                    Code d'accès (6 chiffres)
                  </label>
                  <input
                    type="password"
                    inputMode="numeric"
                    maxLength={6}
                    placeholder="••••••"
                    value={code}
                    onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                    className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3.5 text-sm tracking-widest text-gray-800 placeholder-gray-300 focus:outline-none focus:bg-white focus:ring-2 focus:ring-dahira-primary/20 focus:border-dahira-primary transition"
                  />
                  <p className="text-xxs text-gray-400 mt-2">Votre code vous a été communiqué par l'administrateur du Dahira.</p>
                </div>
              </>
            ) : (
              <>
            {/* Email */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                Email ou Téléphone
              </label>
              <input
                type="text"
                placeholder="ex: admin@dahiraconnect.sn"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:bg-white focus:ring-2 focus:ring-dahira-primary/20 focus:border-dahira-primary transition"
              />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
                Mot de passe
              </label>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3.5 text-sm text-gray-800 placeholder-gray-300 focus:outline-none focus:bg-white focus:ring-2 focus:ring-dahira-primary/20 focus:border-dahira-primary transition pr-12"
                />
                <button type="button" onClick={() => setShowPw(!showPw)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-300 hover:text-gray-500 transition">
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-dahira-primary hover:bg-dahira-dark text-white font-bold py-3.5 rounded-2xl text-sm shadow-lg shadow-dahira-primary/25 transition-all disabled:opacity-60 mt-2"
            >
              {loading ? 'Connexion en cours...' : (mode === 'member' ? "Se connecter en tant qu'adhérent" : 'Se connecter')}
            </button>
          </form>

          {/* Guide rapide */}
          <div className="text-center">
            <button
              type="button"
              onClick={() => setShowGuide(true)}
              className="inline-flex items-center gap-2 text-xs text-gray-400 hover:text-dahira-primary font-semibold transition"
            >
              <BookOpen className="h-3.5 w-3.5" />
              Guide d'utilisation rapide
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

