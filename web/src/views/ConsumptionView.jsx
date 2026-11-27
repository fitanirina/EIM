import { useEffect, useMemo, useState } from 'react';
import { Activity, Leaf, Droplet, AlertTriangle, HelpCircle } from 'lucide-react';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import LiveChart from '../components/charts/LiveChart';
import HelpTip from '../components/HelpTip';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

export default function ConsumptionView() {
  const { profileKey, dashboard } = useApp();
  const [meter, setMeter] = useState(null);
  const [period, setPeriod] = useState('jour');
  const [selectedZone, setSelectedZone] = useState('atelier');
  const [hist, setHist] = useState({ labels: [], values: [] });
  const [threshold, setThreshold] = useState(0.8);
  const [showThresholdPopup, setShowThresholdPopup] = useState(false);
  const [compared, setCompared] = useState(false);
  const [liveRunning, setLiveRunning] = useState(true);
  const abId = dashboard?.abonnementId || 1;

  useEffect(() => {
    api.getMeter(abId).then(setMeter);
    api.getMeterHistory(abId, period).then((h) => h && setHist(h));
    if (!liveRunning) return undefined;
    const timer = setInterval(() => api.getMeter(abId).then(setMeter), 5000);
    return () => clearInterval(timer);
  }, [abId, period, liveRunning]);

  const barData = useMemo(() => {
    const labels = hist.labels.length ? hist.labels : period === 'jour'
      ? ['00', '10', '20', '30', '40', '50']
      : period === 'semaine'
        ? ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim']
        : ['S1', 'S2', 'S3', 'S4'];
    const values = hist.values.length ? hist.values : period === 'jour'
      ? [2.2, 2.5, 2.8, 2.4, 2.9, 2.7]
      : period === 'semaine'
        ? [14, 15, 13, 16, 15, 14, 13]
        : [58, 60, 55, 62];

    return {
      labels,
      datasets: [{ label: 'kWh', data: values, backgroundColor: '#3B82F6' }]
    };
  }, [hist, period]);

  const eco = meter?.eco_score || 'orange';
  const waterScore = meter?.water_score || 'B';

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <h2 className="text-2xl font-bold flex items-center gap-2"><Activity className="text-eim-primary" /> Consommation temps réel</h2>
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-xs text-eim-muted dark:bg-slate-800">En minutes <HelpTip text="Affichage en pas de 1 minute pour le profil consommateur." /></span>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <div className="card-eim">
          <p className="text-sm text-eim-muted">Puissance instantanée</p>
          <p className="text-3xl font-bold text-eim-primary">{meter?.instant_power_kw?.toFixed(2) ?? '—'} kW</p>
          <p className="text-xs text-eim-muted">Valeur mise à jour toutes les 5 minutes</p>
        </div>
        <div className="card-eim">
          <p className="text-sm text-eim-muted">Aujourd&apos;hui</p>
          <p className="text-3xl font-bold">{meter?.total_kwh_today?.toFixed(2) ?? '—'} kWh</p>
        </div>
        <div className="card-eim">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-eim-muted">Eau aujourd&apos;hui</p>
              <p className="text-3xl font-bold text-eim-success">{meter?.water_today?.toFixed(2) ?? '1.8'} m³</p>
            </div>
            <span className="rounded-full bg-eim-success/10 px-3 py-1 text-xs text-eim-success">Score {waterScore}</span>
          </div>
          <p className="text-xs text-eim-muted mt-2">{meter?.water_previous ? `${((meter.water_today - meter.water_previous) / meter.water_previous * 100).toFixed(0)} % vs hier` : 'Comparaison jour précédent'}</p>
        </div>
        <div className={`card-eim border-l-4 ${eco === 'vert' ? 'border-eim-success' : eco === 'rouge' ? 'border-eim-danger' : 'border-eim-warning'}`}>
          <div className="flex items-center justify-between">
            <p className="text-sm text-eim-muted flex items-center gap-1"><Leaf className="h-4 w-4" /> Score éco</p>
            <HelpTip text="Indique l&apos;efficacité globale de votre consommation d&apos;énergie." />
          </div>
          <p className="text-2xl font-bold uppercase">{eco}</p>
          <p className="text-xs text-eim-muted">{meter?.trend_message || 'Tendance stable'}</p>
        </div>
      </div>

      <div className="card-eim">
        <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {['jour', 'semaine', 'mois'].map((p) => (
              <button
                key={p}
                type="button"
                className={`rounded-lg px-3 py-1.5 text-sm ${period === p ? 'bg-eim-primary text-white' : 'bg-slate-100 dark:bg-slate-700'}`}
                onClick={() => setPeriod(p)}
              >
                {p === 'jour' ? 'Jour' : p === 'semaine' ? 'Semaine' : 'Mois'}
              </button>
            ))}
          </div>
          <div className="flex flex-wrap gap-2">
            <button type="button" className="rounded-lg border border-eim-border px-4 py-2 text-sm" onClick={() => setLiveRunning((prev) => !prev)}>
              {liveRunning ? 'Arrêter' : 'Démarrer'} temps réel
            </button>
            <button type="button" className="rounded-lg border border-eim-border px-4 py-2 text-sm" onClick={() => setCompared((prev) => !prev)}>
              {compared ? 'Comparaison arrêtée' : 'Comparer avec jour précédent'}
            </button>
            <button type="button" className="rounded-lg border border-eim-border px-4 py-2 text-sm" onClick={() => setShowThresholdPopup(true)}>
              Définir seuil d'alerte
            </button>
          </div>
        </div>

        {showThresholdPopup && (
          <div className="rounded-lg border border-eim-border bg-slate-50 p-4 mb-4 dark:bg-slate-900">
            <div className="flex items-center justify-between gap-4">
              <p className="font-medium">Seuil d&apos;alerte consommation</p>
              <button type="button" className="text-sm text-eim-muted" onClick={() => setShowThresholdPopup(false)}>Fermer</button>
            </div>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              <input
                type="number"
                className="rounded-lg border border-eim-border px-4 py-2"
                value={threshold}
                onChange={(e) => setThreshold(Number(e.target.value))}
                placeholder="Seuil (kWh)"
              />
              <div className="rounded-lg border border-eim-border px-4 py-2 text-sm text-eim-muted">Alerte lorsque la consommation dépasse {threshold} kWh.</div>
            </div>
          </div>
        )}

        {profileKey === 'pme' && (
          <div className="mb-4 grid gap-3 sm:grid-cols-3">
            <div className="rounded-lg border border-eim-border p-3">
              <label className="text-sm text-eim-muted">Zone</label>
              <select className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={selectedZone} onChange={(e) => setSelectedZone(e.target.value)}>
                <option value="atelier">Atelier</option>
                <option value="bureau">Bureau</option>
                <option value="stock">Stock</option>
              </select>
            </div>
            <button type="button" className="rounded-lg border border-eim-border px-4 py-2 text-sm">Basculer Électricité / Eau</button>
            <div className="rounded-lg border border-eim-border px-4 py-2 text-sm text-eim-muted">Zone sélectionnée : {selectedZone}</div>
          </div>
        )}

        <div className="h-64">
          <Bar data={barData} options={{ responsive: true, maintainAspectRatio: false }} />
        </div>
      </div>

      <div className="card-eim">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-semibold">Répartition estimée</h3>
            <p className="text-sm text-eim-muted">Éclairage, prises, plomberie.</p>
          </div>
          <div className="flex items-center gap-2 text-xs text-eim-muted">
            Score eau <HelpTip text="Plus le score est élevé, plus l&apos;usage de l&apos;eau est efficace." />
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          <div className="rounded-lg border border-eim-border p-3">
            <p className="text-sm text-eim-muted">Éclairage</p>
            <p className="font-semibold">35 %</p>
            <p className="text-xs text-eim-muted">Score A</p>
          </div>
          <div className="rounded-lg border border-eim-border p-3">
            <p className="text-sm text-eim-muted">Prises</p>
            <p className="font-semibold">28 %</p>
            <p className="text-xs text-eim-muted">Score B</p>
          </div>
          <div className="rounded-lg border border-eim-border p-3">
            <p className="text-sm text-eim-muted">Eau</p>
            <p className="font-semibold">37 %</p>
            <p className="text-xs text-eim-muted">Score {waterScore}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
