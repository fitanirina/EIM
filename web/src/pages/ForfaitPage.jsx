import React, { useEffect, useState } from 'react';
import api from '../services/api';

export default function ForfaitPage({ abonnementId, onBack }) {
  const [forfaits, setForfaits] = useState([]);
  const { showToast } = useApp();
  const [loading, setLoading] = useState(true);
  const utilisateurId = 1; // placeholder; integrate real user id later

  useEffect(() => {
    loadForfaits();
  }, []);

  const loadForfaits = async () => {
    setLoading(true);
    const data = await api.getForfaits();
    setForfaits(data || []);
    setLoading(false);
  };

  const handleSubscribe = async (forfaitId) => {
    const res = await api.subscribeForfait(utilisateurId, forfaitId);
    showToast(res.message || 'Ok', 'success');
    loadForfaits();
  };

  const handleChange = async (forfaitId) => {
    if (!abonnementId) {
      showToast('Aucun abonnement sélectionné.', 'error');
      return;
    }
    const res = await api.changeForfait(abonnementId, forfaitId);
    showToast(res.message || 'Ok', 'success');
  };

  if (loading) return <p>Chargement des forfaits...</p>;

  return (
    <div className="forfait-page">
      <div className="page-actions">
        <button onClick={onBack}>← Retour</button>
      </div>
      <h2>Forfaits disponibles</h2>
      <div className="forfait-list">
        {forfaits.map((f) => (
          <div key={f.id} className="card">
            <h3>{f.nom} — {f.prix} MGA</h3>
            <p>{f.description}</p>
            <p>Service: {f.type_service} • Quantité: {f.quantite} {f.unite}</p>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => handleSubscribe(f.id)}>S'abonner</button>
              <button onClick={() => handleChange(f.id)}>Changer pour ce forfait</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
