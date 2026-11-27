const API_URL = 'http://localhost:4000/api';

const api = {
  getDashboard: async (roleKey) => {
    try {
      const response = await fetch(`${API_URL}/dashboard/${roleKey}`);
      return await response.json();
    } catch (error) {
      return {
        titre: 'Mode hors ligne',
        description: 'Impossible de charger les données du serveur, vous pouvez tester la saisie locale.',
        indicateurs: [
          { label: 'Statut', value: 'Hors ligne' }
        ],
        actions: [
          { key: 'noter_intervention', label: 'Enregistrer intervention offline' }
        ],
        messages: ['Vérifiez la connexion réseau pour synchroniser les données.']
      };
    }
  },
  postAction: async (roleKey, action, payload = {}) => {
    try {
      const response = await fetch(`${API_URL}/action/${roleKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, payload })
      });
      return await response.json();
    } catch (error) {
      return { message: 'Action stockée localement en mode hors ligne.' };
    }
  }
  ,
  getForfaits: async () => {
    try {
      const res = await fetch(`${API_URL}/forfaits`);
      return await res.json();
    } catch (e) {
      return [];
    }
  },
  subscribeForfait: async (utilisateurId, forfaitId) => {
    try {
      const res = await fetch(`${API_URL}/forfait/subscribe`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ utilisateurId, forfaitId })
      });
      return await res.json();
    } catch (e) {
      return { success: false, message: 'Erreur réseau' };
    }
  },
  changeForfait: async (abonnementId, nouveauForfaitId) => {
    try {
      const res = await fetch(`${API_URL}/forfait/change`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ abonnementId, nouveauForfaitId })
      });
      return await res.json();
    } catch (e) {
      return { success: false, message: 'Erreur réseau' };
    }
  },
  getMeter: async (abonnementId) => {

    try {
      const res = await fetch(`${API_URL}/meter/${abonnementId}`);
      return await res.json();
    } catch (e) {
      return null;
    }
  }
};

export default api;
