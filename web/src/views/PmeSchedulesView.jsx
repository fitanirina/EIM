import { useState } from 'react';
import { Clock, Droplet } from 'lucide-react';

export default function PmeSchedulesView() {
  const [night, setNight] = useState(true);
  const [weekend, setWeekend] = useState(true);
  const [maxNight, setMaxNight] = useState(0.3);
  const [maxNightWater, setMaxNightWater] = useState(0.8);
  const [waterNight, setWaterNight] = useState(false);
  const [code, setCode] = useState('1234');
  const { showToast } = useApp();
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('eim_pme_schedules_history') || '[]');
    } catch (e) { return []; }
  });
  const [showHistory, setShowHistory] = useState(false);

  return (
    <div className="space-y-6 max-w-xl">
      <h2 className="text-2xl font-bold flex items-center gap-2"><Clock className="text-eim-primary" /> Plages horaires</h2>
      <div className="card-eim space-y-4">
        <label className="flex items-center justify-between">
          <span>Limite nuit (22h — 6h) énergie</span>
          <input type="checkbox" checked={night} onChange={(e) => setNight(e.target.checked)} className="h-5 w-5" />
        </label>
        {night && (
          <div>
            <label className="text-sm text-eim-muted">Puissance max (kW)</label>
            <input type="number" step="0.1" className="w-full rounded-lg border border-eim-border px-3 py-2" value={maxNight} onChange={(e) => setMaxNight(Number(e.target.value))} />
          </div>
        )}
        <label className="flex items-center justify-between">
          <span>Limite nuit eau</span>
          <input type="checkbox" checked={waterNight} onChange={(e) => setWaterNight(e.target.checked)} className="h-5 w-5" />
        </label>
        {waterNight && (
          <div>
            <label className="text-sm text-eim-muted">Volume max (m³)</label>
            <input type="number" step="0.1" className="w-full rounded-lg border border-eim-border px-3 py-2" value={maxNightWater} onChange={(e) => setMaxNightWater(Number(e.target.value))} />
          </div>
        )}
        <label className="flex items-center justify-between">
          <span>Limite week-end</span>
          <input type="checkbox" checked={weekend} onChange={(e) => setWeekend(e.target.checked)} className="h-5 w-5" />
        </label>
        <div>
          <label className="text-sm text-eim-muted">Code urgence déblocage</label>
          <input className="w-full rounded-lg border border-eim-border px-3 py-2" value={code} onChange={(e) => setCode(e.target.value)} />
        </div>
        <button type="button" className="btn-primary" onClick={() => {
          localStorage.setItem('eim_pme_schedules', JSON.stringify({ night, weekend, maxNight, maxNightWater, waterNight, code }));
          try {
            const key = 'eim_pme_schedules_history';
            const hist = JSON.parse(localStorage.getItem(key) || '[]');
            hist.unshift({ ts: new Date().toISOString(), night, weekend, maxNight, maxNightWater, waterNight, code });
            localStorage.setItem(key, JSON.stringify(hist));
            setHistory(hist);
          } catch (e) {}
          showToast('Enregistré avec succès.', 'success');
        }}>Enregistrer</button>
        <button type="button" className="btn-secondary ml-2" onClick={() => setShowHistory((s) => !s)}>{showHistory ? 'Fermer historique' : 'Voir historique'}</button>
      </div>
      {showHistory && (
        <div className="card-eim mt-4">
          <h3 className="font-semibold mb-2">Historique des enregistrements</h3>
          {history.length === 0 && <p className="text-eim-muted">Aucun historique.</p>}
          {history.map((h, i) => (
            <div key={i} className="rounded border p-3 mb-2">
              <div className="text-xs text-eim-muted">{new Date(h.ts).toLocaleString()}</div>
              <div className="text-sm mt-1">Nuit: {h.night ? `${h.maxNight} kW` : 'Désactivée'} — Week-end: {h.weekend ? 'Activé' : 'Désactivé'}</div>
            </div>
          ))}
          <div className="flex justify-end">
            <button type="button" className="btn-secondary text-xs" onClick={() => { localStorage.removeItem('eim_pme_schedules_history'); setHistory([]); }}>Effacer historique</button>
          </div>
        </div>
      )}
      <div className="rounded-lg border border-eim-border bg-slate-50 p-4 text-sm">
        <div className="flex items-center gap-2"><Droplet className="h-4 w-4 text-eim-success" />
          <span>Arrêt eau planifié disponible pour réduire les consommations hors production.</span>
        </div>
      </div>
    </div>
  );
}
