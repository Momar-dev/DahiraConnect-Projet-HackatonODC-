import React, { useState } from 'react';
import { X, Users, CreditCard, Megaphone, PiggyBank, Smartphone, Shield, ChevronRight, CheckCircle } from 'lucide-react';

const steps = {
  admin: {
    label: 'Administrateur',
    color: 'bg-dahira-primary',
    icon: Shield,
    description: 'Gère tout le Dahira : membres, finances, paramètres.',
    steps: [
      { icon: '1', title: 'Configurer le Dahira', desc: 'Aller dans Paramètres → renseigner le nom, adresse, logo de votre Dahira.' },
      { icon: '2', title: 'Ajouter des membres', desc: 'Onglet Membres → "Nouveau membre" → saisir nom, téléphone, email. Un code mobile est généré automatiquement.' },
      { icon: '3', title: 'Approuver les membres', desc: 'Les nouveaux inscrits apparaissent en "En attente". Cliquez Approuver pour leur donner accès.' },
      { icon: '4', title: 'Partager le code mobile', desc: 'Communiquer le code à chaque membre → ils se connectent sur l\'appli mobile avec leur téléphone + code.' },
      { icon: '5', title: 'Suivre les cotisations', desc: 'Onglet Cotisations → voir toutes les transactions en temps réel.' },
    ]
  },
  president: {
    label: 'Président',
    color: 'bg-emerald-600',
    icon: Megaphone,
    description: 'Supervise, approuve les membres et communique avec la communauté.',
    steps: [
      { icon: '1', title: 'Voir le tableau de bord', desc: 'Accéder aux statistiques globales : nombre de membres, cotisations collectées, cagnottes actives.' },
      { icon: '2', title: 'Approuver les membres', desc: 'Onglet Membres → voir les demandes en attente → valider ou refuser.' },
      { icon: '3', title: 'Créer une annonce', desc: 'Onglet Communication → "Nouvelle annonce" → visible par tous les membres sur l\'appli mobile.' },
      { icon: '4', title: 'Créer un événement', desc: 'Communication → "Nouvel événement" → date, heure, lieu → notifié à tous les membres.' },
    ]
  },
  treasurer: {
    label: 'Trésorier',
    color: 'bg-teal-600',
    icon: CreditCard,
    description: 'Gère toutes les finances, les transactions et les cagnottes.',
    steps: [
      { icon: '1', title: 'Saisir une cotisation', desc: 'Onglet Transactions → "Nouvelle transaction" → choisir le membre, le type (Cotisation / Hadiya), le montant et le mode de paiement.' },
      { icon: '2', title: 'Suivre les transactions', desc: 'Historique complet avec filtre par membre, date, mode de paiement (Wave, Orange Money, Espèces).' },
      { icon: '3', title: 'Créer une cagnotte', desc: 'Onglet Cagnottes → "Nouvelle cagnotte" → titre, description, objectif financier.' },
      { icon: '4', title: 'Suivre la progression', desc: 'Les barres de progression des cagnottes se mettent à jour en temps réel au fil des dons.' },
    ]
  },
  member: {
    label: 'Membre (Mobile)',
    color: 'bg-blue-600',
    icon: Smartphone,
    description: 'Accès via l\'application mobile avec numéro de téléphone + code.',
    steps: [
      { icon: '1', title: 'Se connecter sur l\'appli', desc: 'Entrer votre numéro de téléphone et le code reçu de l\'administrateur.' },
      { icon: '2', title: 'Voir son profil', desc: 'Consulter son solde de cotisations, statut, et historique de paiements.' },
      { icon: '3', title: 'Payer une cotisation', desc: 'Bouton "Payer maintenant" → choisir Wave ou Orange Money → transaction enregistrée instantanément.' },
      { icon: '4', title: 'Suivre les cagnottes', desc: 'Voir les cagnottes actives, contribuer directement depuis l\'appli mobile.' },
      { icon: '5', title: 'Recevoir les actualités', desc: 'Onglet Actualités → voir toutes les annonces et événements créés par le Président.' },
    ]
  }
};

export default function GuideView({ onClose }) {
  const [active, setActive] = useState('admin');
  const current = steps[active];
  const Icon = current.icon;

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-hidden shadow-2xl flex flex-col">

        {/* Header */}
        <div className="bg-dahira-primary px-6 py-5 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <img src="/src/assets/logo.png" alt="logo"
              className="h-9 w-9 rounded-full object-cover ring-2 ring-white/30"
              onError={e => { e.target.style.display = 'none'; }} />
            <div>
              <h2 className="text-white font-black text-lg leading-tight">Guide rapide</h2>
              <p className="text-white/60 text-xs">Comment utiliser DahiraConnect</p>
            </div>
          </div>
          <button onClick={onClose}
            className="h-8 w-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition">
            <X className="h-4 w-4 text-white" />
          </button>
        </div>

        {/* Role Tabs */}
        <div className="flex border-b border-gray-100 flex-shrink-0 overflow-x-auto">
          {Object.entries(steps).map(([key, val]) => {
            const TabIcon = val.icon;
            return (
              <button
                key={key}
                onClick={() => setActive(key)}
                className={`flex-1 min-w-[110px] flex flex-col items-center gap-1 py-3 px-2 text-xs font-bold transition-all border-b-2 ${
                  active === key
                    ? 'border-dahira-primary text-dahira-primary bg-dahira-light/50'
                    : 'border-transparent text-gray-400 hover:text-gray-600 hover:bg-gray-50'
                }`}
              >
                <TabIcon className="h-4 w-4" />
                {val.label}
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="overflow-y-auto flex-1 p-6">
          {/* Role header */}
          <div className={`${current.color} rounded-2xl p-4 mb-5 flex items-center gap-3`}>
            <div className="h-10 w-10 rounded-xl bg-white/20 flex items-center justify-center">
              <Icon className="h-5 w-5 text-white" />
            </div>
            <div>
              <p className="text-white font-black text-sm">{current.label}</p>
              <p className="text-white/70 text-xs leading-snug">{current.description}</p>
            </div>
          </div>

          {/* Steps */}
          <div className="space-y-3">
            {current.steps.map((step, i) => (
              <div key={i} className="flex gap-3 items-start">
                <div className="h-7 w-7 rounded-full bg-dahira-light flex items-center justify-center flex-shrink-0 mt-0.5">
                  <span className="text-dahira-primary font-black text-xs">{step.icon}</span>
                </div>
                <div className="flex-1 bg-gray-50 rounded-2xl px-4 py-3">
                  <div className="flex items-center gap-2 mb-0.5">
                    <CheckCircle className="h-3.5 w-3.5 text-dahira-primary flex-shrink-0" />
                    <p className="text-gray-800 font-bold text-sm">{step.title}</p>
                  </div>
                  <p className="text-gray-500 text-xs leading-relaxed pl-5">{step.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Navigation hint */}
          {Object.keys(steps).indexOf(active) < Object.keys(steps).length - 1 && (
            <button
              onClick={() => {
                const keys = Object.keys(steps);
                setActive(keys[keys.indexOf(active) + 1]);
              }}
              className="mt-5 w-full flex items-center justify-center gap-2 border-2 border-dashed border-dahira-primary/30 rounded-2xl py-3 text-dahira-primary font-bold text-sm hover:bg-dahira-light transition"
            >
              Suivant <ChevronRight className="h-4 w-4" />
            </button>
          )}

          {active === 'member' && (
            <div className="mt-5 bg-blue-50 border border-blue-100 rounded-2xl p-4 text-center">
              <Smartphone className="h-6 w-6 text-blue-500 mx-auto mb-2" />
              <p className="text-blue-700 font-bold text-sm">Application mobile disponible</p>
              <p className="text-blue-500 text-xs mt-1">Scannez le QR code Expo Go pour accéder à l'appli membre</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-4 border-t border-gray-100 flex-shrink-0">
          <button
            onClick={onClose}
            className="w-full bg-dahira-primary hover:bg-dahira-dark text-white font-bold py-3 rounded-2xl text-sm transition">
            Commencer à utiliser DahiraConnect
          </button>
        </div>
      </div>
    </div>
  );
}
