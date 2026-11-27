import axios from 'axios';

const axiosInstance = axios.create({ baseURL: '/api' });
axiosInstance.interceptors.request.use((config) => {
  const token = localStorage.getItem('eim_token');
  if (token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`
    };
  }
  return config;
});

// Simple data simulation helpers for offline/demo mode
const random = (min, max) => Math.round(min + Math.random() * (max - min));

const simulateForfaits = () => [
  { id: 1, nom: 'Éclairage Basic', description: 'Forfait de base 10 kWh', prix: 10000, quantite: 10, unite: 'kWh' },
  { id: 2, nom: 'Éclairage Plus', description: 'Forfait 50 kWh', prix: 45000, quantite: 50, unite: 'kWh' },
  { id: 3, nom: 'PME Standard', description: 'Forfait PME 200 kWh', prix: 150000, quantite: 200, unite: 'kWh' }
];

const simulateAbonnes = () => Array.from({ length: 8 }).map((_, i) => ({
  id: i + 1,
  nom: `Client ${i + 1}`,
  abonnement: ['Éclairage Basic', 'Éclairage Plus', 'PME Standard'][i % 3],
  statut: i % 2 === 0 ? 'actif' : 'suspendu'
}));

const simulateMeterHistory = (id, period) => {
  const points = 24;
  return Array.from({ length: points }).map((_, i) => ({ ts: Date.now() - (points - i) * 3600 * 1000, value: +(Math.random() * 2 + 1).toFixed(2) }));
};

const simulateDashboard = (role) => {
  const base = {
    titre: `Tableau de bord - ${role}`,
    description: `Vue synthétique pour le profil ${role}`,
    abonnementId: random(1, 10),
    indicateurs: [
      { label: 'Consommation jour', value: `${random(1, 15)} kWh` },
      { label: 'Dernière facture', value: `${random(10000, 200000)} Ar` },
      { label: 'Alertes', value: `${random(0, 5)}` }
    ],
    sections: [
      { title: 'Résumé', content: 'Résumé automatique de la situation', items: ['Pas d’incident critique', 'Suivi OK'] }
    ],
    eau_jour: +(Math.random() * 3).toFixed(1),
    eau_comparaison: `${random(-10, 10)} %`,
    forfait_prix: 1000,
    forfait_nom: 'Éclairage Basic',
    forfait_progress: random(20, 90),
    kwh_consomme: +(Math.random() * 10 + 1).toFixed(1),
    jours_restants: random(1, 30)
  };

  if (role === 'gestionnaire') {
    base.indicateurs.push({ label: 'Pannes estimées', value: `${random(1, 10)}` });
    base.sections.push({ title: 'Opérations', content: '', items: ['Voir alertes', 'Assigner techniciens'] });
  }
  if (role === 'technicien') {
    base.sections.push({ title: 'Interventions', content: '', items: ['2 interventions en cours', '3 en attente'] });
  }
  if (role === 'pme') {
    base.sections.push({ title: 'Zones', content: '', items: ['Atelier: OK', 'Bureau: faible'] });
  }

  // include profile key to help caching
  return { ...base, __profileKey: role };
};

const api = {
  login: (email, password) => axiosInstance.post('/auth/connecter', { email, password }).then((r) => r.data),
  register: (data) => axiosInstance.post('/auth/inscrire', data).then((r) => r.data),
  getProfile: () => axiosInstance.get('/auth/profil').then((r) => r.data),
  getRoles: () => axiosInstance.get('/roles').then((r) => r.data),
  getDashboard: async (role) => {
    try {
      const r = await axiosInstance.get(`/dashboard/${role}`);
      return r.data;
    } catch (e) {
      return simulateDashboard(role);
    }
  },
  getMeter: async (id) => {
    try {
      const r = await axiosInstance.get(`/meter/${id}`);
      return r.data;
    } catch {
      return { id, name: `Compteur ${id}`, value: random(1, 10) };
    }
  },
  getMeterHistory: async (id, period) => {
    try {
      return (await axiosInstance.get(`/meter/${id}/history`, { params: { period } })).data;
    } catch {
      return simulateMeterHistory(id, period);
    }
  },
  getForfaits: async () => {
    try { return (await axiosInstance.get('/forfaits')).data; } catch { return simulateForfaits(); }
  },
  getTransactions: async (id, month) => {
    try { return (await axiosInstance.get(`/transactions/${id}`, { params: { month } })).data; } catch {
      return [{ id: 1, montant: 10000, service: 'energie', date: new Date().toISOString() }];
    }
  },
  postAction: async (role, action, payload) => {
    try { return (await axiosInstance.post(`/action/${role}`, { action, payload })).data; } catch {
      return { ok: true, message: 'Action simulée (mode démo)' };
    }
  },
  subscribeForfait: async (uid, fid) => {
    try { return (await axiosInstance.post('/forfait/subscribe', { utilisateurId: uid, forfaitId: fid })).data; } catch {
      return { ok: true, message: 'Abonnement simulé' };
    }
  },
  changeForfait: async (aid, fid) => {
    try { return (await axiosInstance.post('/forfait/change', { abonnementId: aid, nouveauForfaitId: fid })).data; } catch {
      return { ok: true, message: 'Changement simulé' };
    }
  },
  getAlertes: async () => {
    try { return (await axiosInstance.get('/alertes')).data; } catch { return [{ id: 1, titre: 'Test alerte', niveau: 'info' }]; }
  },
  getPannes: async () => {
    try { return (await axiosInstance.get('/pannes')).data; } catch {
      return [
        { id: 1, numero: 'PAN-001', description: 'Coupure secteur A', statut: 'ouverte', priorite: 'haute', sla_heures: 8, heures_ecoulees: 3, type: 'electricite' },
        { id: 2, numero: 'PAN-002', description: 'Fuite sur canalisation', statut: 'en_cours', priorite: 'moyenne', sla_heures: 24, heures_ecoulees: 5, type: 'eau' }
      ];
    }
  },
  getAbonnes: async () => {
    try { return (await axiosInstance.get('/abonnes')).data; } catch { return simulateAbonnes(); }
  }
};

export default api;
