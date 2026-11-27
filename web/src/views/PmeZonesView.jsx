import { useState } from 'react';
import { Layers, Droplet } from 'lucide-react';
import { useApp } from '../context/AppContext';

const defaultZones = [
  { zone: 'atelier', seuilEnergie: 2.5, seuilEau: 1.2 },
  { zone: 'bureau', seuilEnergie: 1.0, seuilEau: 0.8 },
  { zone: 'stock', seuilEnergie: 0.5, seuilEau: 0.4 }
];

export default function PmeZonesView() {
  const { showToast } = useApp();
  const [zones, setZones] = useState(() => {
    const s = localStorage.getItem('eim_pme_zones');
    return s ? JSON.parse(s) : defaultZones;
  });
  const [sector, setSector] = useState('atelier');
  const [history, setHistory] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('eim_pme_zones_history') || '[]');
    } catch (e) { return []; }
  });
  const [showHistory, setShowHistory] = useState(false);

  const save = () => {
    localStorage.setItem('eim_pme_zones', JSON.stringify(zones));
    // ajouter historique
    try {
      const key = 'eim_pme_zones_history';
      const hist = JSON.parse(localStorage.getItem(key) || '[]');
      hist.unshift({ ts: new Date().toISOString(), zones });
      localStorage.setItem(key, JSON.stringify(hist));
      setHistory(hist);
    } catch (e) {}
    showToast('Enregistré avec succès.', 'success');
  };

  const current = zones.find((z) => z.zone === sector);

  return (
    <div className="space-y-6 max-w-xl">
      <h2 className="text-2xl font-bold flex items-center gap-2"><Layers className="text-eim-warning" /> Alertes multi-zones</h2>
      <div className="card-eim">
        <label className="text-sm font-medium">Secteur</label>
        <select className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={sector} onChange={(e) => setSector(e.target.value)}>
          {zones.map((z) => <option key={z.zone} value={z.zone}>{z.zone}</option>)}
        </select>
        <p className="mt-4 text-sm text-eim-muted">Seuil énergie : <strong className="text-eim-danger">{current?.seuilEnergie} kW</strong></p>
        <p className="text-sm text-eim-muted">Seuil eau : <strong className="text-eim-success">{current?.seuilEau} m³</strong></p>
      </div>
      {zones.map((z, i) => (
        <div key={z.zone} className="card-eim grid gap-3 sm:grid-cols-3 items-center">
          <div className="capitalize font-medium">{z.zone}</div>
          <div>
            <label className="text-sm text-eim-muted">Seuil énergie</label>
            <div className="mt-1 flex gap-2">
              <input
                type="number"
                step="0.1"
                className="flex-1 rounded-lg border border-eim-border px-3 py-2"
                value={z.seuilEnergie}
                onChange={(e) => {
                  const c = [...zones];
                  c[i].seuilEnergie = Number(e.target.value);
                  setZones(c);
                }}
              />
              <span className="text-sm text-eim-muted">kW</span>
            </div>
          </div>
          <div>
            <label className="text-sm text-eim-muted">Seuil eau</label>
            <div className="mt-1 flex gap-2">
              <input
                type="number"
                step="0.1"
                className="flex-1 rounded-lg border border-eim-border px-3 py-2"
                value={z.seuilEau}
                onChange={(e) => {
                  const c = [...zones];
                  c[i].seuilEau = Number(e.target.value);
                  setZones(c);
                }}
              />
              <span className="text-sm text-eim-muted">m³</span>
            </div>
          </div>
        </div>
      ))}
      <button type="button" className="btn-primary" onClick={save}>Enregistrer</button>
      <button type="button" className="btn-secondary ml-2" onClick={() => setShowHistory((s) => !s)}>{showHistory ? 'Fermer historique' : 'Voir historique'}</button>
      <div className="rounded-lg border border-eim-border bg-slate-50 p-4 text-sm">
        <p className="font-semibold">Astuce</p>
        <p>Les seuils eau et énergie par zone permettent de détecter rapidement les zones critiques.</p>
      </div>
      {showHistory && (
        <div className="card-eim mt-4">
          <h3 className="font-semibold mb-2">Historique des enregistrements</h3>
          {history.length === 0 && <p className="text-eim-muted">Aucun historique.</p>}
          {history.map((h, i) => (
            <div key={i} className="rounded border p-3 mb-2">
              <div className="text-xs text-eim-muted">{new Date(h.ts).toLocaleString()}</div>
              <div className="text-sm mt-1">{h.zones.map(z => `${z.zone}: ${z.seuilEnergie} kW / ${z.seuilEau} m³`).join(' — ')}</div>
            </div>
          ))}
          <div className="flex justify-end">
            <button type="button" className="btn-secondary text-xs" onClick={() => { localStorage.removeItem('eim_pme_zones_history'); setHistory([]); }}>Effacer historique</button>
          </div>
        </div>
      )}
    </div>
  );
}
