import React, { useState } from 'react';
import { X, Smartphone, CreditCard, CheckCircle2, Loader2, ArrowRight } from 'lucide-react';

export default function PaymentModal({ isOpen, onClose, onSuccess, amount, purpose }) {
  const [step, setStep] = useState(1); // 1: Select method, 2: Phone Input, 3: Processing, 4: OTP/Approval, 5: Success
  const [method, setMethod] = useState(''); // 'wave' or 'om'
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [error, setError] = useState('');

  if (!isOpen) return null;

  const handleSelectMethod = (selected) => {
    setMethod(selected);
    setStep(2);
  };

  const handlePhoneSubmit = (e) => {
    e.preventDefault();
    if (!phoneNumber || phoneNumber.length < 9) {
      setError('Veuillez entrer un numéro de téléphone valide (9 chiffres).');
      return;
    }
    setError('');
    setStep(3); // Go to processing simulation
    
    setTimeout(() => {
      setStep(4); // Trigger OTP
    }, 2000);
  };

  const handleOtpSubmit = (e) => {
    e.preventDefault();
    if (otp !== '1234' && otp.length > 0) {
      setError('Code de validation incorrect. Pour la démo, utilisez "1234" ou laissez vide.');
      return;
    }
    setError('');
    setStep(3); // Back to processing briefly
    
    setTimeout(() => {
      setStep(5); // Success!
    }, 1500);
  };

  const handleFinalize = () => {
    const paymentMethodLabel = method === 'wave' ? 'Wave' : 'Orange Money';
    onSuccess(paymentMethodLabel, phoneNumber);
    // Reset state
    setStep(1);
    setMethod('');
    setPhoneNumber('');
    setOtp('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="relative w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl transition-all">
        {/* Header */}
        <div className="flex items-center justify-between border-b p-4">
          <div className="flex flex-col">
            <h3 className="font-bold text-gray-900">Cotisation / Don sécurisé</h3>
            <p className="text-xs text-gray-500">DahiraConnect Pay</p>
          </div>
          {step !== 3 && step !== 5 && (
            <button onClick={onClose} className="rounded-full p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600">
              <X className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Content */}
        <div className="p-6">
          {/* Top Amount Banner */}
          {step !== 5 && (
            <div className="mb-6 rounded-xl bg-dahira-light p-4 text-center">
              <span className="text-xs font-semibold text-dahira-dark uppercase tracking-wider">{purpose}</span>
              <div className="mt-1 text-2xl font-black text-dahira-primary">
                {Number(amount).toLocaleString('fr-FR')} <span className="text-sm font-bold">FCFA</span>
              </div>
            </div>
          )}

          {/* STEP 1: Select Method */}
          {step === 1 && (
            <div>
              <p className="mb-4 text-sm text-gray-600 text-center">Choisissez votre moyen de paiement mobile :</p>
              <div className="grid grid-cols-2 gap-4">
                {/* Wave Button */}
                <button
                  onClick={() => handleSelectMethod('wave')}
                  className="group flex flex-col items-center justify-center rounded-2xl border-2 border-slate-100 bg-white p-4 transition hover:border-blue-400 hover:bg-blue-50/50"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-blue-100 text-blue-600 transition group-hover:scale-110">
                    {/* Simulated Wave Logo */}
                    <span className="text-2xl font-black">W</span>
                  </div>
                  <span className="mt-3 font-semibold text-gray-800">Wave</span>
                  <span className="text-xxs text-gray-400 mt-1">Frais 1%</span>
                </button>

                {/* Orange Money Button */}
                <button
                  onClick={() => handleSelectMethod('om')}
                  className="group flex flex-col items-center justify-center rounded-2xl border-2 border-slate-100 bg-white p-4 transition hover:border-orange-400 hover:bg-orange-50/50"
                >
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-orange-100 text-orange-600 transition group-hover:scale-110">
                    <span className="text-2xl font-black">OM</span>
                  </div>
                  <span className="mt-3 font-semibold text-gray-800">Orange Money</span>
                  <span className="text-xxs text-gray-400 mt-1">Frais 0%</span>
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: Phone Input */}
          {step === 2 && (
            <form onSubmit={handlePhoneSubmit} className="space-y-4">
              <div className="flex items-center gap-2 mb-2">
                <span className={`px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider text-white ${method === 'wave' ? 'bg-blue-500' : 'bg-orange-500'}`}>
                  {method === 'wave' ? 'Wave' : 'Orange Money'}
                </span>
                <span className="text-xs text-gray-500">Paiement Mobile</span>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Numéro de téléphone</label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm font-semibold">+221</span>
                  <input
                    type="tel"
                    placeholder="77 123 45 67"
                    required
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value.replace(/\D/g, ''))}
                    className="w-full rounded-xl border border-gray-300 py-3 pl-14 pr-4 text-gray-800 placeholder-gray-400 focus:border-dahira-primary focus:ring focus:ring-dahira-light font-semibold"
                  />
                </div>
                {error && <p className="mt-1.5 text-xs text-red-500 font-medium">{error}</p>}
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="w-1/3 rounded-xl border py-3 text-sm font-semibold text-gray-600 hover:bg-gray-50"
                >
                  Retour
                </button>
                <button
                  type="submit"
                  className={`w-2/3 rounded-xl py-3 text-sm font-semibold text-white shadow-md flex items-center justify-center gap-2 transition ${
                    method === 'wave' ? 'bg-blue-600 hover:bg-blue-700' : 'bg-orange-600 hover:bg-orange-700'
                  }`}
                >
                  Suivant <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}

          {/* STEP 3: Processing Simulation */}
          {step === 3 && (
            <div className="flex flex-col items-center justify-center py-10 space-y-4">
              <Loader2 className={`h-12 w-12 animate-spin ${method === 'wave' ? 'text-blue-500' : 'text-orange-500'}`} />
              <div className="text-center">
                <p className="font-semibold text-gray-800">Opération en cours...</p>
                <p className="text-xs text-gray-400 mt-1">Veuillez ne pas fermer cette fenêtre</p>
              </div>
            </div>
          )}

          {/* STEP 4: OTP/Approval */}
          {step === 4 && (
            <form onSubmit={handleOtpSubmit} className="space-y-4">
              <div className="rounded-xl border border-yellow-100 bg-yellow-50 p-3 text-xs text-yellow-800 font-medium">
                🔑 [SIMULATION] Saisissez le code <span className="font-bold underline">1234</span> pour valider le paiement, ou cliquez directement sur Confirmer.
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-600 uppercase mb-1">Code de confirmation (OTP)</label>
                <input
                  type="text"
                  placeholder="Code de validation à 4 chiffres"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value)}
                  className="w-full rounded-xl border border-gray-300 py-3 text-center text-lg font-bold tracking-widest text-gray-800 focus:border-dahira-primary focus:ring focus:ring-dahira-light"
                />
                {error && <p className="mt-1.5 text-xs text-red-500 font-medium">{error}</p>}
              </div>

              <button
                type="submit"
                className="w-full rounded-xl bg-dahira-primary py-3 text-sm font-semibold text-white shadow-md hover:bg-dahira-dark transition"
              >
                Confirmer le Paiement
              </button>
            </form>
          )}

          {/* STEP 5: Success Screen */}
          {step === 5 && (
            <div className="flex flex-col items-center justify-center py-6 text-center space-y-4">
              <div className="rounded-full bg-dahira-light p-3 text-dahira-primary animate-bounce">
                <CheckCircle2 className="h-12 w-12" />
              </div>
              <div>
                <h4 className="text-lg font-bold text-gray-900">Paiement Réussi !</h4>
                <p className="text-sm text-gray-500 mt-1">Votre transaction a été validée avec succès.</p>
              </div>
              <div className="w-full bg-slate-50 rounded-xl p-4 text-left text-xs space-y-2 mt-2">
                <div className="flex justify-between"><span className="text-gray-400">Opérateur :</span><span className="font-semibold text-gray-700 capitalize">{method}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Numéro débiteur :</span><span className="font-mono font-semibold text-gray-700">+221 {phoneNumber}</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Montant payé :</span><span className="font-bold text-dahira-primary">{Number(amount).toLocaleString('fr-FR')} FCFA</span></div>
                <div className="flex justify-between"><span className="text-gray-400">Référence :</span><span className="font-mono text-gray-700">DC-{Math.floor(100000 + Math.random() * 900000)}</span></div>
              </div>
              <button
                onClick={handleFinalize}
                className="w-full rounded-xl bg-dahira-primary py-3 text-sm font-semibold text-white shadow-md hover:bg-dahira-dark transition"
              >
                Retour au Dahira
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
