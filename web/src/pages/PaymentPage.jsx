import React, { useState } from 'react';
import api from '../services/api';
import { useApp } from '../context/AppContext';

const amounts = [5, 10, 20];
const methods = [
  { key: 'mobile_money', label: 'Mobile Money' },
  { key: 'carte_bancaire', label: 'Carte bancaire' },
  { key: 'credit_enregistre', label: 'Crédit pré-enregistré' }
];

export default function PaymentPage({ roleKey, abonnementId, onBack }) {
  const [amount, setAmount] = useState(10);
  const [customAmount, setCustomAmount] = useState('');
  const [method, setMethod] = useState('mobile_money');
  const [autoRecharge, setAutoRecharge] = useState(false);
  const [autoThreshold, setAutoThreshold] = useState(1000);
  const [loading, setLoading] = useState(false);

  const selectedAmount = customAmount ? Number(customAmount) : amount;

  const handlePay = async (type = 'recharge') => {
    if (!abonnementId) {
      showToast('Aucun abonnement sélectionné.', 'error');
      return;
    }
    if (!selectedAmount || selectedAmount <= 0) {
      showToast('Saisissez un montant valide.', 'error');
      return;
    }

    setLoading(true);
    showToast('Traitement du paiement...', 'info');
    try {
      const result = await api.postAction(roleKey, 'payer', {
        abonnementId,
        montant: selectedAmount,
        method,
        autoRecharge,
        autoThreshold,
        type
      });
      showToast(result.message || 'Paiement simulé avec succès.', 'success');
    } catch (error) {
      showToast('Erreur lors du paiement.', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="payment-page">
      <div className="page-actions">
        <button onClick={onBack}>← Retour</button>
      </div>
      <h2>Rechargement rapide</h2>
      <p>Choisissez un montant, un mode de paiement et activez le rechargement automatique si besoin.</p>

      <div className="card payment-card">
        <div className="form-row">
          <label>Montant express</label>
          <div className="button-group">
            {amounts.map((value) => (
              <button
                key={value}
                type="button"
                className={selectedAmount === value && !customAmount ? 'active' : ''}
                onClick={() => {
                  setCustomAmount('');
                  setAmount(value);
                }}
              >
                {value} €
              </button>
            ))}
          </div>
        </div>

        <div className="form-row">
          <label>Montant personnalisé</label>
          <input
            type="number"
            min="1"
            placeholder="Montant en €"
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
          />
        </div>

        <div className="form-row">
          <label>Mode de paiement</label>
          <select value={method} onChange={(e) => setMethod(e.target.value)}>
            {methods.map((option) => (
              <option key={option.key} value={option.key}>{option.label}</option>
            ))}
          </select>
        </div>

        <div className="form-row">
          <label>
            <input type="checkbox" checked={autoRecharge} onChange={(e) => setAutoRecharge(e.target.checked)} />
            Rechargement automatique
          </label>
        </div>

        {autoRecharge && (
          <div className="form-row">
            <label>Seuil de déclenchement (MGA)</label>
            <input
              type="number"
              min="0"
              value={autoThreshold}
              onChange={(e) => setAutoThreshold(Number(e.target.value))}
            />
          </div>
        )}

        <div className="form-row actions-row">
          <button type="button" onClick={() => handlePay('recharge')} disabled={loading}>
            {loading ? 'Envoi...' : 'Payer maintenant'}
          </button>
          <button type="button" onClick={() => handlePay('rappel_consommation')} disabled={loading}>
            {loading ? 'Envoi...' : 'Payer un rappel de consommation'}
          </button>
        </div>
      </div>

      <div className="card info-card">
        <h3>Astuces</h3>
        <ul>
          <li>Évitez les heures de pointe pour les gros appareils.</li>
          <li>Un rechargement automatique sécurise votre service.</li>
          <li>Privilégiez le paiement mobile money pour une validation rapide.</li>
        </ul>
      </div>

    </div>
  );
}
