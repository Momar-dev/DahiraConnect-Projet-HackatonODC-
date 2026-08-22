import React, { useState } from 'react';
import { useDahira } from '../context/DahiraContext';
import PaymentModal from '../components/PaymentModal';
import { QRCodeSVG } from 'qrcode.react';
import {
  Home, Clock, Heart, Megaphone, User, LogOut,
  QrCode, ScanLine, Wallet, Receipt, Phone, Calendar,
  MapPin, ShieldCheck, Volume2, X,
} from 'lucide-react';

const TABS = [
  { key: 'home', label: 'Accueil', Icon: Home },
  { key: 'history', label: 'Historique', Icon: Clock },
  { key: 'campaigns', label: 'Dons', Icon: Heart },
  { key: 'news', label: 'Infos', Icon: Megaphone },
  { key: 'profile', label: 'Profil', Icon: User },
];

const fmtDate = (d) => (d ? d.split('-').reverse().join('/') : '-');
const fmtMoney = (n) => (Number(n) || 0).toLocaleString('fr-FR');

export default function MemberMobileView() {
  const { user } = useDahira();
  const [activeTab, setActiveTab] = useState('home');
  const currentTab = TABS.find((t) => t.key === activeTab);
  const initials = user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="min-h-screen bg-slate-800 flex items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-md bg-slate-50 min-h-screen sm:min-h-[820px] sm:max-h-[92vh] sm:rounded-[40px] sm:border-[10px] sm:border-slate-900 shadow-2xl flex flex-col overflow-hidden relative">

        <div className="bg-dahira-primary">
          <div className="px-5 pt-5 pb-6 flex items-center gap-3 sm:rounded-b-[24px]">
            <img
              src="/src/assets/logo.png"
              alt="logo"
              className="h-11 w-11 rounded-full object-cover border-2 border-white/35"
              onError={(e) => { e.target.style.display = 'none'; }}
            />
            <div className="flex-1 min-w-0">
              <p className="text-[#D4AF37] text-[10px] font-extrabold uppercase tracking-[1.5px]">DahiraConnect</p>
              <h1 className="text-white text-xl font-black leading-tight">{currentTab.label}</h1>
            </div>
            <div className="h-10 w-10 rounded-full bg-[#D4AF37] flex items-center justify-center border-2 border-white/40">
              <span className="text-[#15572E] text-sm font-black">{initials}</span>
            </div>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {activeTab === 'home' && <HomeTab />}
          {activeTab === 'history' && <HistoryTab />}
          {activeTab === 'campaigns' && <CampaignsTab />}
          {activeTab === 'news' && <NewsTab />}
          {activeTab === 'profile' && <ProfileTab />}
        </div>

        <div className="bg-white border-t border-slate-200 pt-2 pb-3 px-2 flex select-none">
          {TABS.map(({ key, label, Icon }) => {
            const isActive = activeTab === key;
            return (
              <button
                key={key}
                onClick={() => setActiveTab(key)}
                className="flex-1 flex flex-col items-center gap-1 transition"
              >
                <span className={`min-w-[40px] h-[26px] px-2 rounded-full flex items-center justify-center transition ${isActive ? 'bg-dahira-primary' : ''}`}>
                  <Icon className="h-[18px] w-[18px]" color={isActive ? '#FFFFFF' : '#64748B'} />
                </span>
                <span className={`text-[10px] ${isActive ? 'text-dahira-primary font-extrabold' : 'text-slate-500 font-semibold'}`}>{label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}

function HomeTab() {
  const { user, dahira, addContribution } = useDahira();
  const [showQR, setShowQR] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [payKey, setPayKey] = useState(0);

  const qrData = JSON.stringify({ id: user.id, phone: user.phone, name: user.name });
  const isActive = user.status === 'active';

  return (
    <div className="p-5 pb-10 space-y-6 animate-fadeIn">
      <div>
        <p className="text-sm text-slate-500">As-salamu alaykum,</p>
        <h2 className="text-2xl font-black text-slate-900">{user.name}</h2>
      </div>

      <button
        onClick={() => setShowQR(true)}
        className="w-full text-left bg-gradient-to-br from-dahira-primary to-[#15572E] rounded-[20px] p-6 shadow-lg shadow-dahira-primary/30 relative overflow-hidden"
      >
        <div className="absolute -right-8 -bottom-8 h-32 w-32 bg-white/10 rounded-full blur-2xl" />
        <div className="flex justify-between items-start mb-6">
          <div>
            <p className="text-white/80 text-xs font-bold">{dahira?.name || 'Dahira Tivaouane Dakar'}</p>
            <span className="inline-block mt-1 text-[10px] font-extrabold text-white bg-white/20 px-2 py-1 rounded">
              {isActive ? '✓ ACTIF' : 'EN ATTENTE'}
            </span>
          </div>
          <div className="flex flex-col items-center bg-white/10 p-1.5 rounded-[10px]">
            <QRCodeSVG value={qrData} size={40} bgColor="transparent" fgColor="#FFFFFF" />
            <span className="text-white text-[8px] font-bold mt-1">Mon QR</span>
          </div>
        </div>
        <p className="text-white text-2xl font-extralight tracking-[4px] mb-6">CARTE ADHÉRENT</p>
        <div className="flex justify-between">
          <div>
            <p className="text-white/60 text-[10px] mb-1">Téléphone</p>
            <p className="text-white text-sm font-semibold">+221 {user.phone}</p>
          </div>
          <div className="text-right">
            <p className="text-white/60 text-[10px] mb-1">Adhésion</p>
            <p className="text-white text-sm font-semibold">{fmtDate(user.join_date)}</p>
          </div>
        </div>
      </button>

      <button
        onClick={() => setShowQR(true)}
        className="mx-auto -mt-3 flex items-center gap-1.5 bg-[#E8F5EE] hover:bg-[#dcefe4] text-dahira-primary text-[11px] font-bold px-3 py-1.5 rounded-full transition"
      >
        <QrCode className="h-3.5 w-3.5" />
        Touchez la carte pour afficher votre QR de présence
      </button>

      <div className="bg-white border border-slate-200 rounded-[20px] p-5">
        <h3 className="text-base font-extrabold text-slate-900">Cotisation Mensuelle</h3>
        <p className="text-[13px] text-slate-500 mt-1 mb-4 leading-5">
          Régularisez votre situation financière avec le Dahira.
        </p>
        <button
          onClick={() => { setPayKey((k) => k + 1); setPayOpen(true); }}
          className="w-full bg-dahira-primary hover:bg-dahira-dark text-white text-[15px] font-bold py-4 rounded-xl shadow-md transition"
        >
          Payer ma cotisation (10 000 F)
        </button>
      </div>

      <PaymentModal
        key={payKey}
        isOpen={payOpen}
        onClose={() => setPayOpen(false)}
        amount={10000}
        purpose="Cotisation Mensuelle"
        onSuccess={(method) => addContribution(user.id, user.name, 'Cotisation Mensuelle', 10000, method)}
      />

      {showQR && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center sm:p-6">
          <div className="w-full sm:max-w-md bg-white sm:rounded-3xl rounded-t-3xl p-7 flex flex-col items-center">
            <div className="flex items-center gap-1.5 bg-[#E8F5EE] text-dahira-primary text-[11px] font-extrabold tracking-wider px-3 py-1.5 rounded-full mb-4">
              <ScanLine className="h-3.5 w-3.5" />
              SCAN DE PRÉSENCE
            </div>
            <h3 className="text-xl font-black text-slate-900 mb-2 self-start">Mon QR Code</h3>
            <p className="text-sm text-slate-500 text-center leading-relaxed mb-5">
              Présentez ce code au secrétaire pour pointer votre présence lors des rassemblements.
            </p>
            <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xl mb-5">
              <QRCodeSVG value={qrData} size={230} fgColor="#0F172A" />
            </div>
            <p className="text-xl font-black text-slate-900">{user.name}</p>
            <p className="text-slate-500 mt-1">Membre N° {user.id}</p>
            <button
              onClick={() => setShowQR(false)}
              className="w-full bg-dahira-primary hover:bg-dahira-dark text-white font-bold py-4 rounded-xl mt-6 transition"
            >
              Fermer
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function HistoryTab() {
  const { user, contributions } = useDahira();
  const myContributions = contributions.filter((c) => c.member_id === user.id);

  if (myContributions.length === 0) {
    return <p className="text-center text-slate-400 mt-16 px-6">Aucune transaction trouvée.</p>;
  }

  return (
    <div className="p-5 pb-10 space-y-3 animate-fadeIn">
      {myContributions.map((c) => (
        <div key={c.id} className="bg-white border border-slate-200 rounded-2xl p-4">
          <div className="flex justify-between items-center mb-1">
            <p className="text-[15px] font-bold text-slate-900">{c.type}</p>
            <p className="text-[15px] font-extrabold text-dahira-primary">{fmtMoney(c.amount)} F</p>
          </div>
          <div className="flex justify-between items-center">
            <p className="text-xs text-slate-400">{c.date}</p>
            <span className="text-[11px] font-bold text-slate-500 bg-slate-50 px-1.5 py-0.5 rounded">{c.payment_method}</span>
          </div>
        </div>
      ))}
    </div>
  );
}

function CampaignsTab() {
  const { user, campaigns, makeDonation } = useDahira();
  const [selected, setSelected] = useState(null);
  const [amount, setAmount] = useState('');
  const [payOpen, setPayOpen] = useState(false);
  const [payKey, setPayKey] = useState(0);

  const openDonation = (campaign) => {
    setSelected(campaign);
    setAmount('');
  };

  return (
    <div className="p-5 pb-10 space-y-4 animate-fadeIn">
      {campaigns.length === 0 && (
        <p className="text-center text-slate-400 mt-16">Aucune cagnotte pour le moment.</p>
      )}
      {campaigns.map((c) => {
        const pct = Math.min(100, Math.round((c.current_amount / c.target_amount) * 100));
        return (
          <div key={c.id} className="bg-white border border-slate-200 rounded-[20px] p-5">
            <h3 className="text-base font-extrabold text-slate-900 mb-2">{c.title}</h3>
            <p className="text-sm text-slate-500 leading-[22px] mb-4 whitespace-pre-line">{c.description}</p>
            <div className="mb-4">
              <div className="flex justify-between mb-2">
                <p className="text-xs font-semibold text-slate-700">{fmtMoney(c.current_amount)} F / {fmtMoney(c.target_amount)} F</p>
                <p className="text-xs font-extrabold text-dahira-primary">{pct}%</p>
              </div>
              <div className="h-2 bg-slate-100 rounded-full overflow-hidden">
                <div className="h-full bg-dahira-primary rounded-full transition-all" style={{ width: `${pct}%` }} />
              </div>
            </div>
            <button
              onClick={() => openDonation(c)}
              className="w-full bg-slate-50 hover:bg-[#E8F5EE] border border-slate-200 hover:border-dahira-primary/30 text-slate-800 text-sm font-bold py-3.5 rounded-xl transition"
            >
              Faire un don
            </button>
          </div>
        );
      })}

      <PaymentModal
        key={payKey}
        isOpen={payOpen}
        onClose={() => setPayOpen(false)}
        amount={Number(amount) || 0}
        purpose={selected ? `Don : ${selected.title}` : ''}
        onSuccess={(method) => {
          if (selected && Number(amount) > 0) {
            makeDonation(selected.id, Number(amount), method, user.name);
          }
        }}
      />

      {selected && !payOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 flex items-end sm:items-center justify-center sm:p-6">
          <div className="w-full sm:max-w-md bg-white sm:rounded-3xl rounded-t-3xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-black text-slate-900">Faire un don</h3>
              <button onClick={() => setSelected(null)} className="p-1.5 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-500 transition">
                <X className="h-4 w-4" />
              </button>
            </div>
            <p className="text-sm text-slate-500 mb-1">{selected.title}</p>
            <label className="block text-xs font-bold text-slate-400 uppercase tracking-wider mt-4 mb-2">Montant (FCFA)</label>
            <input
              type="number"
              inputMode="numeric"
              placeholder="ex: 5000"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3.5 text-sm font-semibold text-slate-800 focus:outline-none focus:border-dahira-primary focus:ring-2 focus:ring-dahira-light transition"
            />
            <button
              onClick={() => { if (Number(amount) > 0) { setPayKey((k) => k + 1); setPayOpen(true); } }}
              disabled={!Number(amount) || Number(amount) <= 0}
              className="w-full mt-4 bg-dahira-primary hover:bg-dahira-dark disabled:opacity-50 text-white font-bold py-4 rounded-xl transition"
            >
              Continuer vers le paiement
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function NewsTab() {
  const { events } = useDahira();
  const nextEvent = events.find((e) => e.type === 'event');

  const speak = (e) => {
    if (!window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const text = `${e.type === 'event' ? 'Événement' : 'Annonce'} : ${e.title}. ${e.content || ''}. ${e.date ? 'Date : ' + e.date : ''}. ${e.location ? 'Lieu : ' + e.location : ''}`;
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'fr-FR';
    u.rate = 0.85;
    window.speechSynthesis.speak(u);
  };

  const openMaps = (location) => {
    if (!location) return;
    const query = encodeURIComponent(location + ', Sénégal');
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_blank');
  };

  return (
    <div className="pb-10 animate-fadeIn">
      {nextEvent && (
        <div className="px-5 pt-5">
          <div className="bg-dahira-primary rounded-[20px] p-5 mb-5">
            <div className="flex justify-between items-center mb-3">
              <span className="bg-white/20 text-white text-[10px] font-extrabold tracking-wider px-2.5 py-1 rounded-full">
                PROCHAIN RASSEMBLEMENT
              </span>
              <button onClick={() => speak(nextEvent)} className="h-9 w-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition">
                <Volume2 className="h-4 w-4 text-white" />
              </button>
            </div>
            <h3 className="text-white text-lg font-black mb-4">{nextEvent.title}</h3>
            <div className="space-y-2 mb-4">
              {nextEvent.date && (
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-white/70" />
                  <p className="text-white/85 text-sm font-semibold">{nextEvent.date} à {nextEvent.time || '–'}</p>
                </div>
              )}
              {nextEvent.location && (
                <div className="flex items-center gap-2">
                  <MapPin className="h-4 w-4 text-white/70" />
                  <p className="text-white/85 text-sm font-semibold">{nextEvent.location}</p>
                </div>
              )}
            </div>
            {nextEvent.location && (
              <button
                onClick={() => openMaps(nextEvent.location)}
                className="w-full bg-white hover:bg-slate-50 text-dahira-primary text-sm font-extrabold py-3.5 rounded-xl transition flex items-center justify-center gap-1.5"
              >
                Y aller <MapPin className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>
      )}

      <div className="px-5 space-y-4">
        {events.length === 0 && !nextEvent && (
          <p className="text-center text-slate-400 mt-12">Aucune annonce pour le moment.</p>
        )}
        {events.map((e) => (
          <div key={e.id} className="bg-white border border-slate-200 rounded-[20px] p-5">
            <div className="flex justify-between items-center mb-3">
              <span className={`text-[10px] font-extrabold px-2 py-1 rounded-md ${e.type === 'event' ? 'bg-[#D1FAE5] text-[#065F46]' : 'bg-[#FEF3C7] text-[#92400E]'}`}>
                {e.type === 'event' ? 'ÉVÉNEMENT' : 'ANNONCE'}
              </span>
              <div className="flex items-center gap-2">
                {e.date && <span className="text-xs font-semibold text-slate-400">{e.date}</span>}
                <button onClick={() => speak(e)} className="text-slate-400 hover:text-dahira-primary transition">
                  <Volume2 className="h-4 w-4" />
                </button>
              </div>
            </div>
            <h3 className="text-base font-extrabold text-slate-900 mb-2">{e.title}</h3>
            <p className="text-sm text-slate-500 leading-[22px] whitespace-pre-line">{e.content}</p>
            {e.location && (
              <div className="flex justify-between items-center mt-3">
                <p className="text-xs italic text-slate-400 flex items-center gap-1">
                  <MapPin className="h-3 w-3" /> {e.location}
                </p>
                {e.type === 'event' && (
                  <button
                    onClick={() => openMaps(e.location)}
                    className="bg-dahira-primary hover:bg-dahira-dark text-white text-xs font-bold px-3.5 py-2 rounded-[10px] transition"
                  >
                    Y aller
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

function ProfileTab() {
  const { user, logout, contributions } = useDahira();
  const myContributions = contributions.filter((c) => c.member_id === user.id);
  const total = myContributions.reduce((sum, c) => sum + (Number(c.amount) || 0), 0);
  const isActive = user.status === 'active';
  const initials = user.name.split(' ').map((w) => w[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="p-5 pb-10 space-y-4 animate-fadeIn">
      <div className="bg-gradient-to-br from-dahira-primary to-[#15572E] rounded-[20px] p-5 shadow-lg shadow-dahira-primary/25">
        <div className="flex items-center gap-3.5">
          <div className="h-14 w-14 rounded-full bg-[#D4AF37] flex items-center justify-center border-2 border-white/40 shrink-0">
            <span className="text-[#15572E] text-xl font-black">{initials}</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-white text-lg font-black truncate">{user.name}</p>
            <p className="text-white/70 text-[13px] font-semibold mt-0.5">+221 {user.phone}</p>
          </div>
          <span className={`text-[10px] font-extrabold tracking-wide px-2 py-1 rounded-md ${isActive ? 'bg-white/20 text-white' : 'bg-[#FEF3C7] text-[#92400E]'}`}>
            {isActive ? 'ACTIF' : 'EN ATTENTE'}
          </span>
        </div>
        <div className="flex justify-between mt-4 pt-3.5 border-t border-white/15">
          <div>
            <p className="text-white/55 text-[11px] font-semibold mb-0.5">N° Membre</p>
            <p className="text-white text-sm font-bold">#{user.id}</p>
          </div>
          <div className="text-right">
            <p className="text-white/55 text-[11px] font-semibold mb-0.5">Adhésion</p>
            <p className="text-white text-sm font-bold">{fmtDate(user.join_date)}</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col items-center">
          <span className="h-9 w-9 rounded-full bg-[#E8F5EE] flex items-center justify-center mb-2">
            <Wallet className="h-[18px] w-[18px] text-dahira-primary" />
          </span>
          <p className="text-[17px] font-black text-slate-900">{fmtMoney(total)} F</p>
          <p className="text-[11px] font-semibold text-slate-400 mt-0.5">Total contribué</p>
        </div>
        <div className="bg-white border border-slate-200 rounded-2xl p-4 flex flex-col items-center">
          <span className="h-9 w-9 rounded-full bg-[#E8F5EE] flex items-center justify-center mb-2">
            <Receipt className="h-[18px] w-[18px] text-dahira-primary" />
          </span>
          <p className="text-[17px] font-black text-slate-900">{myContributions.length}</p>
          <p className="text-[11px] font-semibold text-slate-400 mt-0.5">Transactions</p>
        </div>
      </div>

      <p className="text-[13px] font-extrabold text-slate-400 uppercase tracking-wide mt-2">Informations</p>
      <div className="bg-white border border-slate-200 rounded-2xl px-4 divide-y divide-slate-100">
        <InfoRow Icon={Receipt} label="Numéro membre" value={`#${user.id}`} />
        <InfoRow Icon={Phone} label="Téléphone" value={`+221 ${user.phone}`} />
        <InfoRow Icon={Calendar} label="Date d'adhésion" value={fmtDate(user.join_date)} />
        <InfoRow
          Icon={ShieldCheck}
          label="Statut"
          value={isActive ? 'Actif' : 'En attente'}
          valueClass={isActive ? 'text-dahira-primary' : ''}
          last
        />
      </div>

      <button
        onClick={logout}
        className="mt-4 w-full bg-red-50 hover:bg-red-100 border border-red-100 text-red-600 text-[15px] font-bold py-4 rounded-2xl flex items-center justify-center gap-2 transition"
      >
        <LogOut className="h-[18px] w-[18px]" />
        Se déconnecter
      </button>

      <p className="text-center text-xs font-semibold text-slate-400 opacity-70 mt-2">DahiraConnect v1.0.0</p>
    </div>
  );
}

function InfoRow({ Icon, label, value, valueClass = 'text-slate-900', last = false }) {
  return (
    <div className={`flex items-center gap-3 py-3.5 ${last ? '' : 'border-b border-slate-100'}`}>
      <span className="h-[30px] w-[30px] rounded-[10px] bg-[#E8F5EE] flex items-center justify-center shrink-0">
        <Icon className="h-4 w-4 text-dahira-primary" />
      </span>
      <p className="flex-1 text-[13px] font-medium text-slate-400">{label}</p>
      <p className={`text-[13px] font-bold ${valueClass}`}>{value}</p>
    </div>
  );
}
