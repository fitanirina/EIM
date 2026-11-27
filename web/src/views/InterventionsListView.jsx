import { useEffect, useState } from 'react';
import { ListChecks } from 'lucide-react';

const demo = [
  { id: 1, equipement: 'Compteur 001', description: 'Inspection', statut: 'en_cours', date: '01/06/2026' },
  { id: 2, equipement: 'Batterie', description: 'Maintenance', statut: 'nouvelle', date: '—' }
];

export default function InterventionsListView() {
  const [rows, setRows] = useState(demo);
  const [editId, setEditId] = useState(null);
  const [editStatus, setEditStatus] = useState('');

  useEffect(() => {
    fetch('http://localhost:4000/api/interventions')
      .then((r) => r.ok ? r.json() : demo)
      .then(setRows)
      .catch(() => setRows(demo));
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold flex items-center gap-2"><ListChecks className="text-eim-primary" /> Interventions en cours</h2>
      <div className="card-eim overflow-x-auto">
        <table className="table-eim">
          <thead><tr><th>Équipement</th><th>Description</th><th>Statut</th><th>Date</th><th>Action</th></tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{r.equipement}</td>
                <td>{r.description}</td>
                <td>
                  {editId === r.id ? (
                    <select className="text-xs rounded px-2 py-1" value={editStatus} onChange={(e) => setEditStatus(e.target.value)}>
                      <option value="nouvelle">Nouvelle</option>
                      <option value="en_cours">En cours</option>
                      <option value="terminee">Terminée</option>
                    </select>
                  ) : (
                    <span className={`rounded px-2 py-0.5 text-xs ${r.statut === 'terminee' ? 'bg-green-100 text-eim-success' : 'bg-amber-100 text-eim-warning'}`}>{r.statut}</span>
                  )}
                </td>
                <td>{r.date_intervention || r.date || '—'}</td>
                <td>
                  {editId === r.id ? (
                    <div className="flex gap-1">
                      <button type="button" className="btn-secondary text-xs" onClick={() => {
                        const updated = rows.map((row) => row.id === r.id ? { ...row, statut: editStatus } : row);
                        setRows(updated);
                        setEditId(null);
                      }}>Valider</button>
                      <button type="button" className="btn-secondary text-xs" onClick={() => setEditId(null)}>Annuler</button>
                    </div>
                  ) : (
                    <button type="button" className="btn-secondary text-xs" onClick={() => { setEditId(r.id); setEditStatus(r.statut); }}>Éditer</button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
