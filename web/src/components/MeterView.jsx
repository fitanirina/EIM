import React, { useEffect, useState } from 'react';
import api from '../services/api';

const thresholdAlert = 0.8;

export default function MeterView({ abonnementId }) {
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const fetchData = async () => {
    try {
      if (!abonnementId) return;
      const res = await api.getMeter(abonnementId);
      setData(res);
    } catch (e) {
      setError('Erreur récupération compteur');
    }
  };

  useEffect(() => {
    fetchData();
    const t = setInterval(fetchData, 5000);
    return () => clearInterval(t);
  }, [abonnementId]);

  if (!abonnementId) return <p>Aucun abonnement spécifié.</p>;
  if (error) return <p>{error}</p>;
  if (!data) return <p>Chargement données compteur...</p>;

  const instant = Number(data.instant_power_kw || 0);
  const todayTotal = Number(data.total_kwh_today || 0);
  const yesterdayAvg = Number(data.yesterday_average_kwh || 0);
  const remaining = Number(data.remaining_kwh || 0);
  const ecoScore = data.eco_score || 'orange';
  const ecoTip = data.eco_tip || 'Réduisez les appareils lourds.';

  return (
    <div className="meter-view">
      <div className="card">
        <strong>Puissance instantanée</strong>
        <div className={`big ${instant > thresholdAlert ? 'alert' : ''}`}>{instant.toFixed(2)} kW</div>
        {instant > thresholdAlert && <small className="alert-text">Dépassement du seuil recommandé ({thresholdAlert} kW)</small>}
      </div>

      <div className="card">
        <strong>Énergie du jour</strong>
        <div className="big">{todayTotal.toFixed(2)} kWh</div>
        <small>Hier moyenne : {yesterdayAvg.toFixed(2)} kWh/h</small>
      </div>

      <div className="card small-card">
        <strong>Tendance</strong>
        <div>{data.trend_message || 'Consommation stable.'}</div>
      </div>

      <div className="meter-extra">
        <div className="card">
          <strong>Forfait restant estimé</strong>
          <div>{remaining.toFixed(2)} kWh</div>
          <small>{data.estimated_hours_remaining ? `≈ ${data.estimated_hours_remaining.toFixed(1)} heures restantes` : 'Estimation non disponible'}</small>
        </div>

        <div className={`card eco-score ${ecoScore}`}>
          <strong>Score éco-instant</strong>
          <div className={`eco-badge ${ecoScore}`}>{ecoScore.toUpperCase()}</div>
          <small>{ecoTip}</small>
        </div>
      </div>

      {data.usage_breakdown && (
        <div className="card breakdown-card">
          <strong>Répartition estimée</strong>
          <ul>
            {data.usage_breakdown.map((item) => (
              <li key={item.label}>{item.label} : {item.value}%</li>
            ))}
          </ul>
        </div>
      )}

      <div className="card small-card">
        <strong>Dernière mise à jour</strong>
        <div>{new Date(data.timestamp).toLocaleTimeString()}</div>
      </div>
    </div>
  );
}
