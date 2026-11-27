import { useEffect, useState } from 'react';
import { Package } from 'lucide-react';
import { useApp } from '../context/AppContext';
import api from '../services/api';

export default function ForfaitsView() {
  const { profileKey, dashboard, showToast } = useApp();
  const [forfaits, setForfaits] = useState([]);
  const [showRechargeModal, setShowRechargeModal] = useState(false);
  const [rechargeKwh, setRechargeKwh] = useState(1);
  const [rechargeMode, setRechargeMode] = useState('kwh'); // 'kwh' or 'ariary'
  const [customValue, setCustomValue] = useState('');
  const [rechargeMethod, setRechargeMethod] = useState('mvola');
  const [pmeZonesState, setPmeZonesState] = useState(() => {
    try {
      const s = localStorage.getItem('eim_pme_zones_forfaits');
      return s ? JSON.parse(s) : [
        { zone: 'Atelier', kwh_remaining: 12 },
        { zone: 'Bureau', kwh_remaining: 8 },
        { zone: 'Stock', kwh_remaining: 5 }
      ];
    } catch (e) {
      return [
        { zone: 'Atelier', kwh_remaining: 12 },
        { zone: 'Bureau', kwh_remaining: 8 },
        { zone: 'Stock', kwh_remaining: 5 }
      ];
    }
  });
  const [modalZone, setModalZone] = useState(null);
  const [showUpgradeMenu, setShowUpgradeMenu] = useState(false);

  useEffect(() => {
    api.getForfaits().then(setForfaits);
  }, []);

  const subscribe = async (fid) => {
    const r = await api.subscribeForfait(profileKey, fid);
    showToast(r.message || 'Forfait activé.', 'success');
    try {
      // prévenir le gestionnaire pour suivi commercial / technique
      await api.postAction('gestionnaire', 'alerte_forfait', { abonnementId: dashboard?.abonnementId, forfaitId: fid, source: profileKey });
    } catch (e) {
      // silent
    }
  };

  const pricePerKwh = (() => {
    const p = Number(dashboard?.forfait_prix);
    if (p) return p;
    if (forfaits[0] && forfaits[0].prix && forfaits[0].quantite) return Number(forfaits[0].prix) / Number(forfaits[0].quantite);
    return 1000;
  })();

  const computeAriary = (kwh) => Math.round(kwh * pricePerKwh);

  const openRecharge = () => {
    setCustomValue('');
    setRechargeKwh(1);
    setRechargeMode('kwh');
    setShowRechargeModal(true);
  };

  const openRechargeForZone = (zoneName) => {
    setModalZone(zoneName);
    setCustomValue('');
    setRechargeKwh(5);
    setRechargeMode('kwh');
    setShowRechargeModal(true);
  };

  const confirmRecharge = async () => {
    const kwh = rechargeMode === 'kwh' ? Number(customValue || rechargeKwh) : (Number(customValue) / pricePerKwh);
    const montant = computeAriary(kwh);
    try {
      // pour PME, si modalZone est défini, on applique localement au zone state
      if (profileKey === 'pme' && modalZone) {
        const updated = pmeZonesState.map((z) => (z.zone === modalZone ? { ...z, kwh_remaining: Number(z.kwh_remaining) + Number(kwh) } : z));
        setPmeZonesState(updated);
        localStorage.setItem('eim_pme_zones_forfaits', JSON.stringify(updated));
        // stocker historique
        try {
          const histKey = 'eim_pme_zones_history';
          const hist = JSON.parse(localStorage.getItem(histKey) || '[]');
          hist.unshift({ ts: new Date().toISOString(), zone: modalZone, kwh: Number(kwh), montant, method: rechargeMethod });
          localStorage.setItem(histKey, JSON.stringify(hist));
        } catch (e) {
          // ignore
        }
        showToast('Rechargement de zone effectué.', 'success');
      } else {
        const r = await api.postAction(profileKey, 'payer', { abonnementId: dashboard?.abonnementId || 1, montant, method: rechargeMethod, service: 'energie' });
        showToast(r.message || 'Rechargement effectué.', 'success');
      }
    } catch (e) {
      showToast('Erreur lors du rechargement.', 'error');
    }
    setShowRechargeModal(false);
    setModalZone(null);
  };

  return (
    <>
    <div className="space-y-6">
      <h2 className="text-2xl font-bold flex items-center gap-2"><Package className="text-eim-primary" /> Forfaits</h2>

      <div className="card-eim">
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h3 className="font-semibold">Forfait actuel</h3>
            <p className="text-sm text-eim-muted">{dashboard?.forfait_nom || 'Éclairage Basic'} – Électricité – 10.0 kWh</p>
          </div>
          {profileKey === 'usager' ? (
            <button type="button" className="btn-primary text-xs" onClick={openRecharge}>Recharger ce forfait</button>
          ) : null}
        </div>
        <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
          <div className="h-full rounded-full bg-eim-primary" style={{ width: `${dashboard?.forfait_progress ?? 65}%` }} />
        </div>
        <div className="mt-3 flex items-center justify-between text-sm text-eim-muted">
          <span>{dashboard?.kwh_consomme || '6.5'} kWh consommés</span>
          <span>{dashboard?.jours_restants || '12'} jours restants</span>
        </div>
        {profileKey === 'usager' && (
          <button type="button" className="btn-secondary mt-4" onClick={() => setShowUpgradeMenu(true)}>Passer à Éclairage Plus</button>
        )}
        {profileKey === 'pme' && (
          <div className="mt-3 text-sm text-eim-muted">Options d'upgrade disponibles via Forfaits par zone.</div>
        )}
        <p className="mt-3 text-sm text-eim-muted">{profileKey === 'pme' ? 'Suivi par zone pour atelier, bureau et stock.' : 'Offre simple pour domicile et petit commerce.'}</p>
      </div>

      {profileKey === 'pme' && (
        <div className="card-eim">
          <h3 className="font-semibold mb-3">Forfaits par zone</h3>
          <div className="grid gap-4">
            {pmeZonesState.map((z) => (
              <div key={z.zone} className="rounded-lg border border-eim-border p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{z.zone}</p>
                    <p className="text-sm text-eim-muted">Énergie / Eau</p>
                  </div>
                </div>
                <p className="mt-2 text-sm">Forfait actuel : PME Standard</p>
                <p className="text-sm text-eim-muted">kWh restant : {z.kwh_remaining}</p>
                <button type="button" className="btn-secondary mt-3 text-xs" onClick={() => openRechargeForZone(z.zone)}>Recharger le forfait</button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {forfaits.map((f) => (
          <div key={f.id} className="card-eim flex flex-col">
            <h3 className="font-semibold">{f.nom}</h3>
            <p className="text-sm text-eim-muted flex-1">{f.description}</p>
            <p className="my-2 text-lg font-bold text-eim-primary">{f.prix} MGA</p>
            <p className="text-xs text-eim-muted">{f.quantite} {f.unite}</p>
            <button type="button" className="btn-primary mt-4" onClick={() => subscribe(f.id)}>Souscrire</button>
          </div>
        ))}
      </div>
    </div>

      {showRechargeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowRechargeModal(false)} />
          <div className="relative w-full max-w-lg rounded-lg bg-white p-6 dark:bg-slate-800">
            <h3 className="text-lg font-semibold mb-3">Recharger le forfait</h3>
            <p className="text-sm text-eim-muted mb-3">Prix estimé : {pricePerKwh} Ar / kWh</p>
            <div className="grid gap-3 sm:grid-cols-3 mb-3">
              {[1,5,10].map((k) => (
                <button key={k} type="button" className={`rounded-lg border px-3 py-2 text-sm ${rechargeKwh===k && rechargeMode==='kwh' ? 'bg-eim-primary text-white' : 'border-eim-border'}`} onClick={() => { setRechargeMode('kwh'); setRechargeKwh(k); setCustomValue(''); }}>
                  {`Recharger ${k} kWh (${computeAriary(k).toLocaleString('fr-FR')} Ar)`}
                </button>
              ))}
            </div>
            <div className="mb-3">
              <label className="text-sm font-medium">Montant personnalisé</label>
              <div className="mt-2 flex gap-2">
                <input type="number" placeholder="Quantité en kWh" className="flex-1 rounded-lg border border-eim-border px-3 py-2" value={rechargeMode==='kwh' ? customValue : ''} onChange={(e) => { setRechargeMode('kwh'); setCustomValue(e.target.value); }} />
                <span className="px-3 py-2 text-sm text-eim-muted">ou</span>
                <input type="number" placeholder="Montant (Ar)" className="flex-1 rounded-lg border border-eim-border px-3 py-2" value={rechargeMode==='ariary' ? customValue : ''} onChange={(e) => { setRechargeMode('ariary'); setCustomValue(e.target.value); }} />
              </div>
              <p className="text-xs text-eim-muted mt-2">Conversion : {rechargeMode==='kwh' ? `${computeAriary(Number(customValue||rechargeKwh)).toLocaleString('fr-FR')} Ar` : `${(Number(customValue) / pricePerKwh || 0).toFixed(2)} kWh`}</p>
            </div>
            <div className="mb-4">
              <label className="text-sm font-medium">Mode de paiement</label>
              <select className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={rechargeMethod} onChange={(e) => setRechargeMethod(e.target.value)}>
                <option value="mvola">Mvola</option>
                <option value="orange_money">Orange Money</option>
                <option value="airtel_money">Airtel Money</option>
                <option value="carte_bancaire">Carte bancaire</option>
                <option value="credit_pre_enregistre">Crédit pré-enregistré</option>
              </select>
            </div>
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-secondary" onClick={() => setShowRechargeModal(false)}>Annuler</button>
              <button type="button" className="btn-primary" onClick={confirmRecharge}>Confirmer ({computeAriary(rechargeMode==='kwh' ? Number(customValue||rechargeKwh) : (Number(customValue) / pricePerKwh)).toLocaleString('fr-FR')} Ar)</button>
            </div>
          </div>
        </div>
      )}

      {showUpgradeMenu && profileKey === 'usager' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/40" onClick={() => setShowUpgradeMenu(false)} />
          <div className="relative w-full max-w-lg rounded-lg bg-white p-6 dark:bg-slate-800">
            <h3 className="text-lg font-semibold mb-4">Choisir un rechargement</h3>
            <div className="grid gap-3">
              {[5, 10, 20].map((k) => (
                <button key={k} type="button" className="btn-secondary text-left" onClick={() => { setRechargeMode('kwh'); setRechargeKwh(k); confirmRecharge(); }}>
                  <div className="font-semibold">Recharger {k} kWh</div>
                  <div className="text-sm text-eim-muted">{computeAriary(k).toLocaleString('fr-FR')} Ar</div>
                </button>
              ))}
            </div>
            <button type="button" className="btn-secondary mt-4 w-full" onClick={() => setShowUpgradeMenu(false)}>Annuler</button>
          </div>
        </div>
      )}
    </>
  );
}
