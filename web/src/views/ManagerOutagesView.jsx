import { useEffect, useState } from 'react';
import { AlertTriangle, Droplet } from 'lucide-react';
import api from '../services/api';
import { useApp } from '../context/AppContext';

export default function ManagerOutagesView() {
  const { showToast } = useApp();
  const [pannes, setPannes] = useState([]);
  const [filterType, setFilterType] = useState('');

  useEffect(() => {
    api.getPannes().then(setPannes);
  }, []);

  const filtered = filterType ? pannes.filter((p) => p.type === filterType) : pannes;
  const cols = { ouverte: [], en_cours: [], resolue: [] };
  filtered.forEach((p) => {
    if (cols[p.statut]) cols[p.statut].push(p);
    else cols.ouverte.push(p);
  });

  const Col = ({ title, items, color }) => (
    <div className="flex flex-col gap-3">
      <h3 className={`font-semibold ${color}`}>{title}</h3>
      {items.map((p) => (
        <div key={p.id} className={`card-eim ${p.sla_depasse ? 'ring-2 ring-eim-danger' : ''}`}>
          <p className="font-mono text-xs text-eim-muted">{p.numero}</p>
          <div className="flex items-center gap-2 text-sm">
            <span className="uppercase tracking-wide text-xs text-eim-muted">{p.type}</span>
            {p.type === 'eau' ? <Droplet className="h-4 w-4 text-eim-success" /> : <AlertTriangle className="h-4 w-4 text-eim-danger" />}
          </div>
          <p className="font-medium">{p.description}</p>
          <p className="text-xs text-eim-muted">Priorité {p.priorite} • SLA {p.heures_ecoulees || 0}h / {p.sla_heures || 24}h</p>
          {p.statut !== 'resolue' && (
            <button type="button" className="btn-primary mt-2 text-xs" onClick={() => {
              showToast(`Technicien affecté à la panne ${p.numero}. Mission envoyée au technicien.`, 'success');
            }}>Affecter technicien</button>
          )}
        </div>
      ))}
    </div>
  );

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold flex items-center gap-2"><AlertTriangle className="text-eim-danger" /> Gérer pannes</h2>
      <div className="flex flex-wrap gap-2">
        {['', 'electricite', 'eau'].map((type) => (
          <button
            key={type}
            type="button"
            className={`btn-secondary text-xs ${filterType === type ? '!bg-eim-primary !text-white' : ''}`}
            onClick={() => setFilterType(type)}
          >
            {type === '' ? 'Tous' : type === 'electricite' ? 'Électricité' : 'Eau'}
          </button>
        ))}
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Col title="À traiter" items={cols.ouverte} color="text-eim-danger" />
        <Col title="En cours" items={cols.en_cours} color="text-eim-warning" />
        <Col title="Résolu" items={cols.resolue} color="text-eim-success" />
      </div>
    </div>
  );
}
