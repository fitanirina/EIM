import { useEffect, useState } from 'react';
import { Bell, Droplet } from 'lucide-react';
import api from '../services/api';

export default function ManagerAlertsView() {
  const [alertes, setAlertes] = useState([]);
  const [niveau, setNiveau] = useState('');
  const [type, setType] = useState('');

  const load = () => api.getAlertes().then(setAlertes);

  useEffect(() => { load(); }, []);

  const filtered = alertes
    .filter((a) => (niveau ? a.niveau === niveau : true))
    .filter((a) => (type ? a.type === type : true));

  const graviteClass = (n) =>
    n === 'critique' ? 'bg-red-100 text-eim-danger' : n === 'moyen' ? 'bg-amber-100 text-eim-warning' : 'bg-blue-100 text-eim-primary';

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold flex items-center gap-2"><Bell className="text-eim-warning" /> Alertes (préventif)</h2>
      <p className="text-sm text-eim-muted">Signaux faibles — accusé de lecture, pas d&apos;affectation obligatoire.</p>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={`btn-secondary text-xs ${!niveau && '!bg-eim-primary !text-white'}`} onClick={() => setNiveau('')}>Toutes</button>
        <button type="button" className="btn-secondary text-xs" onClick={() => setNiveau('faible')}>Info</button>
        <button type="button" className="btn-secondary text-xs" onClick={() => setNiveau('moyen')}>Attention</button>
        <button type="button" className="btn-secondary text-xs" onClick={() => setNiveau('critique')}>Critique</button>
        <button type="button" className={`btn-secondary text-xs ${!type && '!bg-eim-primary !text-white'}`} onClick={() => setType('')}>Tous</button>
        <button type="button" className="btn-secondary text-xs" onClick={() => setType('electricite')}>Électricité</button>
        <button type="button" className="btn-secondary text-xs" onClick={() => setType('eau')}>Eau</button>
      </div>
      {filtered.map((a) => (
        <div key={a.id} className="card-eim">
          <div className="flex items-center gap-2 text-sm">
            {a.type === 'eau' ? <Droplet className="h-4 w-4 text-eim-success" /> : <Bell className="h-4 w-4 text-eim-warning" />}
            <span className="uppercase tracking-wide text-xs text-eim-muted">{a.type || 'énergie'}</span>
          </div>
          <span className={`rounded px-2 py-0.5 text-xs font-medium ${graviteClass(a.niveau)}`}>{a.niveau}</span>
          <p className="mt-2 font-medium">{a.type_alerte}</p>
          <p className="text-sm text-eim-muted">{a.message}</p>
          <p className="text-xs text-eim-muted mt-1">{a.equipement} — {a.localite}</p>
          <div className="mt-3 flex flex-wrap gap-2">
            <button type="button" className="btn-secondary text-xs" onClick={load}>Accuser réception</button>
            <button type="button" className="btn-primary text-xs" onClick={() => alert('Alerte transformée en panne')}>Transformer en panne</button>
          </div>
        </div>
      ))}
      {filtered.length === 0 && <p className="text-eim-muted">Aucune alerte.</p>}
    </div>
  );
}
