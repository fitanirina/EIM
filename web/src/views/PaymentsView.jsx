import { useState } from 'react';
import { Wallet } from 'lucide-react';
import { useApp } from '../context/AppContext';
import api from '../services/api';

const amounts = [2000, 5000, 10000, 20000, 50000, 100000];
const methods = [
  { key: 'mvola', label: 'Mvola' },
  { key: 'orange_money', label: 'Orange Money' },
  { key: 'airtel_money', label: 'Airtel Money' },
  { key: 'carte_bancaire', label: 'Carte bancaire' },
  { key: 'credit_pre_enregistre', label: 'Crédit pré-enregistré' }
];

export default function PaymentsView() {
  const { profileKey, dashboard, showToast } = useApp();
  const [service, setService] = useState('energie');
  const [amount, setAmount] = useState(10000);
  const [custom, setCustom] = useState('');
  const [method, setMethod] = useState('mvola');
  const [autoRecharge, setAutoRecharge] = useState(false);
  const [autoThreshold, setAutoThreshold] = useState(1000);
  const [loading, setLoading] = useState(false);
  const abId = dashboard?.abonnementId || 1;
  const selected = custom ? Number(custom) : amount;

  const serviceLabel = service === 'eau' ? 'facture d’eau' : 'crédit énergie';
  const actionKey = service === 'eau' ? 'payer_eau' : 'payer';

  const pay = async () => {
    setLoading(true);
    try {
      const r = await api.postAction(profileKey, actionKey, {
        abonnementId: abId,
        utilisateurId: profileKey === 'pme' ? 2 : 1,
        montant: selected,
        method,
        service,
        autoRecharge,
        autoThreshold
      });
      showToast(r.message || 'Paiement effectué.', 'success');
    } catch {
      showToast('Erreur paiement.', 'error');
    }
    setLoading(false);
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h2 className="text-2xl font-bold flex items-center gap-2"><Wallet className="text-eim-primary" /> Paiements</h2>
      <div className="card-eim space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <button
            type="button"
            className={`rounded-lg border px-4 py-2 text-sm font-medium ${service === 'energie' ? 'border-eim-primary bg-eim-primary text-white' : 'border-eim-border'}`}
            onClick={() => setService('energie')}
          >
            Énergie
          </button>
          <button
            type="button"
            className={`rounded-lg border px-4 py-2 text-sm font-medium ${service === 'eau' ? 'border-eim-primary bg-eim-primary text-white' : 'border-eim-border'}`}
            onClick={() => setService('eau')}
          >
            Eau
          </button>
        </div>
        <p className="text-sm text-eim-muted">Payer le {serviceLabel} ou recharger votre compteur {service === 'eau' ? 'eau' : 'énergie'}.</p>
        <div className="flex flex-wrap gap-2">
          {amounts.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => { setAmount(a); setCustom(''); }}
              className={`rounded-lg border px-4 py-2 text-sm font-medium ${
                selected === a && !custom ? 'border-eim-primary bg-eim-primary text-white' : 'border-eim-border'
              }`}
            >
              {a.toLocaleString('fr-FR')} Ar
            </button>
          ))}
        </div>
        <input
          type="number"
          placeholder="Montant personnalisé"
          className="w-full rounded-lg border border-eim-border px-4 py-2"
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
        />
        <div className="grid gap-3 sm:grid-cols-2">
          <select className="rounded-lg border border-eim-border px-4 py-2" value={method} onChange={(e) => setMethod(e.target.value)}>
            {methods.map((m) => <option key={m.key} value={m.key}>{m.label}</option>)}
          </select>
          <label className="flex items-center gap-2 rounded-lg border border-eim-border px-4 py-2">
            <input type="checkbox" checked={autoRecharge} onChange={(e) => setAutoRecharge(e.target.checked)} /> Rechargement auto
          </label>
        </div>
        {autoRecharge && (
          <div className="grid gap-3 sm:grid-cols-2">
            <input
              type="number"
              className="rounded-lg border border-eim-border px-4 py-2"
              value={autoThreshold}
              onChange={(e) => setAutoThreshold(Number(e.target.value))}
              placeholder={service === 'eau' ? 'Seuil eau (m³)' : 'Seuil énergie (kWh)'}
            />
            <div className="rounded-lg border border-eim-border px-4 py-2 text-sm text-eim-muted">Rechargement automatique activé sous {autoThreshold} {service === 'eau' ? 'm³' : 'kWh'}.</div>
          </div>
        )}
        {profileKey === 'pme' && (
          <div className="rounded-lg border border-eim-border bg-slate-50 p-4 text-sm">
            <p className="font-medium">Facture détaillée PME</p>
            <p>TVA incluse, export PDF possible après paiement.</p>
          </div>
        )}
        <button type="button" className="btn-primary w-full" disabled={loading} onClick={pay}>
          {loading ? 'Envoi...' : `Payer ${service === 'eau' ? 'l’eau' : 'l’énergie'}`}
        </button>
      </div>
    </div>
  );
}
