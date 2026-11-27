import { useEffect, useState } from 'react';
import { Receipt } from 'lucide-react';
import { useApp } from '../context/AppContext';
import api from '../services/api';

export default function HistoryView() {
  const { dashboard, showToast } = useApp();
  const [rows, setRows] = useState([]);
  const [month, setMonth] = useState('');
  const abId = dashboard?.abonnementId || 1;

  useEffect(() => {
    api.getTransactions(abId, month || undefined).then(setRows);
  }, [abId, month]);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <h2 className="text-2xl font-bold flex items-center gap-2"><Receipt className="text-eim-primary" /> Transactions</h2>
        </div>
        <input type="month" className="rounded-lg border border-eim-border px-3 py-2" value={month} onChange={(e) => setMonth(e.target.value)} />
      </div>
      <div className="card-eim overflow-x-auto">
        <table className="table-eim">
          <thead>
            <tr><th>Date</th><th>Service</th><th>Montant</th><th>Mode</th><th>Statut</th><th>Exporter</th></tr>
          </thead>
          <tbody>
            {rows.length === 0 && (
              <tr><td colSpan={6} className="text-center text-eim-muted">Aucune transaction</td></tr>
            )}
            {rows.map((r) => (
              <tr key={r.id}>
                <td>{new Date(r.date_transaction).toLocaleDateString('fr-FR')}</td>
                <td>{r.type_service}</td>
                <td>{r.montant} MGA</td>
                <td>{r.mode_paiement}</td>
                <td><span className={r.statut === 'validee' ? 'text-eim-success' : 'text-eim-warning'}>{r.statut}</span></td>
                <td>
                  <button type="button" className="btn-secondary text-xs" onClick={() => {
                    const invoice = `FACTURE DE SIMULATION\n\nDate: ${new Date(r.date_transaction).toLocaleDateString('fr-FR')}\nService: ${r.type_service}\nMontant: ${r.montant} MGA\nMode: ${r.mode_paiement}\nStatut: ${r.statut}\n\nMerci d'avoir utilisé nos services.`;
                    const blob = new Blob([invoice], { type: 'text/plain' });
                    const url = URL.createObjectURL(blob);
                    const a = document.createElement('a');
                    a.href = url;
                    a.download = `facture_${r.id}.txt`;
                    a.click();
                    showToast('Facture téléchargée avec succès.', 'success');
                  }}>Exporter</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
