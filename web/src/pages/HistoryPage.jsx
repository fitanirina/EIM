import React, { useEffect, useState } from 'react';
import api from '../services/api';

const months = ['2026-06', '2026-05', '2026-04', '2026-03'];

export default function HistoryPage({ abonnementId, onBack }) {
  const [month, setMonth] = useState(months[0]);
  const [transactions, setTransactions] = useState([]);
  const { showToast } = useApp();
  const [loading, setLoading] = useState(false);

  const loadTransactions = async () => {
    if (!abonnementId) return;
    setLoading(true);
    try {
      const data = await api.getTransactions(abonnementId, month);
      setTransactions(data || []);
    } catch (error) {
      showToast('Erreur de récupération de l’historique.', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTransactions();
  }, [abonnementId, month]);

  return (
    <div className="history-page">
      <div className="page-actions">
        <button onClick={onBack}>← Retour</button>
      </div>
      <h2>Historique des transactions</h2>
      <p>Filtre par mois pour voir factures et recharges.</p>

      <div className="form-row">
        <label>Mois</label>
        <select value={month} onChange={(e) => setMonth(e.target.value)}>
          {months.map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </div>

      {loading ? (
        <p>Chargement...</p>
      ) : (
        <div className="transaction-list">
          {transactions.length === 0 ? (
            <p>Aucune transaction pour ce mois.</p>
          ) : (
            transactions.map((tx) => (
              <div key={tx.id} className="card transaction-card">
                <div className="transaction-header">
                  <strong>{tx.type_service || 'Recharge'}</strong>
                  <span>{tx.statut}</span>
                </div>
                <div>{new Date(tx.date_transaction).toLocaleDateString()}</div>
                <div>{tx.montant} MGA</div>
                <div>{tx.mode_paiement || 'Mobile Money'}</div>
                <div>{tx.reference_transaction || ''}</div>
              </div>
            ))
          )}
        </div>
      )}

    </div>
  );
}
