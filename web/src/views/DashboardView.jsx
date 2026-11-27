import { useEffect, useState } from 'react';
import { Wallet, Activity, Package, TrendingUp, AlertTriangle, Users, FileText, Droplet, MapPin, Bell } from 'lucide-react';
import { useApp } from '../context/AppContext';
import api from '../services/api';
import { useNavigate } from 'react-router-dom';

function StatCard({ label, value, color = 'primary', icon: Icon }) {
  const colors = {
    primary: 'bg-blue-50 text-eim-primary',
    success: 'bg-green-50 text-eim-success',
    warning: 'bg-amber-50 text-eim-warning',
    danger: 'bg-red-50 text-eim-danger'
  };
  return (
    <div className="card-eim flex items-start gap-4">
      {Icon && (
        <div className={`rounded-lg p-3 ${colors[color]}`}>
          <Icon className="h-6 w-6" />
        </div>
      )}
      <div>
        <p className="text-sm text-eim-muted">{label}</p>
        <p className="text-xl font-bold text-eim-text dark:text-white">{value}</p>
      </div>
    </div>
  );
}

export default function DashboardView() {
  const { profileKey, dashboard, setDashboard, setLoading, showToast } = useApp();
  const navigate = useNavigate();
  const [showReportForm, setShowReportForm] = useState(false);
  const [incident, setIncident] = useState({ type_panne: 'electricite', description: '', photo: null });

  useEffect(() => {
    let active = true;
    const isCurrentProfileDashboard = dashboard?.__profileKey === profileKey;

    if (isCurrentProfileDashboard) {
      return () => { active = false; };
    }

    setLoading(true);

    api.getDashboard(profileKey)
      .then((data) => {
        if (!active) return;
        setDashboard({ ...data, __profileKey: profileKey });
      })
      .finally(() => {
        if (!active) return;
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [profileKey, dashboard, setDashboard, setLoading, showToast]);

  if (!dashboard || dashboard.__profileKey !== profileKey) {
    return <p className="text-eim-muted">Chargement du tableau de bord...</p>;
  }

  const abId = dashboard.abonnementId || 1;
  const isConsumer = profileKey === 'usager' || profileKey === 'pme';

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-eim-text dark:text-white">{dashboard.titre}</h2>
        <p className="text-eim-muted">{dashboard.description}</p>
        {dashboard.status && (
          <span className={`mt-2 inline-block rounded-full px-3 py-1 text-xs font-medium ${
            dashboard.status.variant === 'success' ? 'bg-green-100 text-eim-success' :
            dashboard.status.variant === 'warning' ? 'bg-amber-100 text-eim-warning' : 'bg-red-100 text-eim-danger'
          }`}>
            {dashboard.status.label}
          </span>
        )}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {dashboard.indicateurs?.map((ind) => (
          <StatCard key={ind.label} label={ind.label} value={ind.value} color="primary" icon={Activity} />
        ))}
      </div>

      {isConsumer && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card-eim cursor-pointer hover:border-eim-primary" onClick={() => navigate('/forfaits')}>
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold flex items-center gap-2"><Package className="h-5 w-5 text-eim-primary" /> Forfait en cours</h3>
              <button type="button" className="btn-primary text-xs" onClick={(e) => { e.stopPropagation(); navigate('/payments'); }}>Recharger</button>
            </div>
            {dashboard.sections?.[0]?.content && <p className="text-sm text-eim-muted mb-2">{dashboard.sections[0].content}</p>}
            <div className="h-3 w-full overflow-hidden rounded-full bg-slate-200">
              <div className="h-full w-2/3 rounded-full bg-eim-primary" />
            </div>
            <p className="mt-2 text-xs text-eim-muted">{dashboard.forfait_detail || 'Estimation durée — voir consommation'}</p>
          </div>

          <div className="card-eim cursor-pointer hover:border-eim-primary" onClick={() => navigate('/payments')}>
            <h3 className="mb-2 font-semibold flex items-center gap-2"><Wallet className="h-5 w-5 text-eim-success" /> Paiement & facture</h3>
            <p className="text-sm text-eim-muted">Recharger et télécharger votre facture électronique en quelques secondes.</p>
            <button type="button" className="btn-secondary mt-4 text-xs">Voir maintenant</button>
          </div>

          <div className="card-eim cursor-pointer hover:border-eim-primary" onClick={() => navigate('/consumption')}>
            <h3 className="mb-2 font-semibold flex items-center gap-2"><TrendingUp className="h-5 w-5 text-eim-warning" /> Consommation temps réel</h3>
            <p className="text-sm text-eim-muted">Graphique dynamique, comparaison et alertes de seuil.</p>
          </div>

          <div className="card-eim border-l-4 border-eim-success">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="font-semibold flex items-center gap-2"><Droplet className="h-5 w-5 text-eim-success" /> Consommation eau</h3>
              <span className="text-xs text-eim-muted">m³ / jour</span>
            </div>
            <p className="text-3xl font-bold text-eim-success">{dashboard.eau_jour || '1.8'} m³</p>
            <p className="text-sm text-eim-muted">{dashboard.eau_comparaison || '-4 %'} vs mois précédent</p>
          </div>

          <div className="card-eim cursor-pointer hover:border-eim-primary" onClick={() => setShowReportForm(true)}>
            <h3 className="mb-2 font-semibold flex items-center gap-2"><AlertTriangle className="h-5 w-5 text-eim-danger" /> Signaler une panne / fuite</h3>
            <p className="text-sm text-eim-muted">Formulaire rapide pour coupures, fuites ou anomalies.</p>
            <button type="button" className="btn-secondary mt-4 text-xs">Signaler</button>
          </div>
        </div>
      )}

      {showReportForm && (
        <div className="card-eim space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Formulaire de signalement</h3>
            <button type="button" className="text-sm text-eim-muted" onClick={() => setShowReportForm(false)}>Fermer</button>
          </div>
          <form onSubmit={async (e) => {
            e.preventDefault();
            await api.postAction(profileKey, 'signalement', {
              abonnementId: abId,
              ...incident,
              type_service: 'eau_energie'
            });
            showToast('Signalement envoyé.', 'success');
            setShowReportForm(false);
            setIncident({ type_panne: 'coupure', description: '', photo: null });
          }} className="space-y-4">
            <div>
              <label className="text-sm font-medium">Type de signalement</label>
              <select className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={incident.type_panne} onChange={(e) => setIncident({ ...incident, type_panne: e.target.value })}>
                <option value="electricite">Électricité</option>
                <option value="eau">Eau</option>
                <option value="autre">Autre</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Description</label>
              <textarea className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" rows={3} value={incident.description} onChange={(e) => setIncident({ ...incident, description: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Photo (facultatif)</label>
              <input type="file" accept="image/*" className="mt-1 w-full" onChange={(e) => setIncident({ ...incident, photo: e.target.files?.[0] || null })} />
            </div>
            <button type="submit" className="btn-primary">Envoyer le signalement</button>
          </form>
        </div>
      )}

      {profileKey === 'pme' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="card-eim cursor-pointer border-l-4 border-eim-warning" onClick={() => navigate('/pme-zones')}>
            <h3 className="font-semibold">Alertes multi-zones</h3>
            <p className="text-sm text-eim-muted">Atelier, bureau, stock — seuils différenciés.</p>
          </div>
          <div className="card-eim cursor-pointer border-l-4 border-eim-primary" onClick={() => navigate('/pme-schedules')}>
            <h3 className="font-semibold">Plages horaires</h3>
            <p className="text-sm text-eim-muted">Limitation puissance nuit / week-end.</p>
          </div>
        </div>
      )}

      {profileKey === 'technicien' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="card-eim cursor-pointer" onClick={() => navigate('/intervention')}>
            <h3 className="font-semibold">Expliquer intervention</h3>
            <p className="text-sm text-eim-muted">Formulaire complet terrain.</p>
          </div>
          <div className="card-eim cursor-pointer" onClick={() => navigate('/interventions-list')}>
            <h3 className="font-semibold">Interventions en cours</h3>
          </div>
        </div>
      )}

      {profileKey === 'gestionnaire' && (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            <StatCard label="Taux de panne estimé" value="4.2 %" color="danger" icon={AlertTriangle} />
            <StatCard label="Temps moyen intervention" value="6.5 h" color="warning" icon={Users} />
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            <button type="button" className="card-eim text-left hover:border-eim-warning" onClick={() => navigate('/alerts')}>
              <h3 className="font-semibold">Voir alertes</h3>
              <p className="text-sm text-eim-muted">Regarder et prioriser les incidents.</p>
            </button>
            <button type="button" className="card-eim text-left hover:border-eim-danger" onClick={() => navigate('/outages')}>
              <h3 className="font-semibold">Gérer pannes</h3>
              <p className="text-sm text-eim-muted">Suivre SLA et assigner les techniciens.</p>
            </button>
            <button type="button" className="card-eim text-left hover:border-eim-primary" onClick={() => navigate('/subscribers')}>
              <h3 className="font-semibold">Abonnés</h3>
              <p className="text-sm text-eim-muted">Consulter l'état des clients et des contrats.</p>
            </button>
          </div>
        </>
      )}

      {profileKey === 'autorite' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <button type="button" className="card-eim text-left" onClick={() => navigate('/impact-report')}>
            <h3 className="font-semibold flex items-center gap-2"><FileText className="h-5 w-5" /> Rapport d&apos;impact</h3>
            <p className="text-sm text-eim-muted">Générer un document stratégique PDF avec recommandations.</p>
          </button>
          <button type="button" className="card-eim text-left" onClick={() => navigate('/export-data')}>
            <h3 className="font-semibold">Exporter données brutes</h3>
            <p className="text-sm text-eim-muted">CSV, JSON, PDF ou DOCX selon besoin d’audit.</p>
          </button>
          <button type="button" className="card-eim text-left" onClick={() => navigate('/map')}>
            <h3 className="font-semibold">Carte</h3>
            <p className="text-sm text-eim-muted">Explorer l&apos;état des réseaux et zones critiques.</p>
          </button>
        </div>
      )}

      {dashboard.sections?.map((sec) => (
        <div key={sec.title} className="card-eim">
          <h3 className="mb-2 font-semibold">{sec.title}</h3>
          {sec.content && <p className="text-sm text-eim-muted mb-2">{sec.content}</p>}
          <ul className="list-inside list-disc text-sm text-eim-text space-y-1">
            {sec.items?.map((item, i) => (
              <li key={i}>{typeof item === 'string' ? item : item.label}</li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}
