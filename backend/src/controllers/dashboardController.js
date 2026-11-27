const dashboardModel = require('../models/dashboardModel_new');

exports.getDashboardByRole = async (req, res) => {
  try {
    const role = req.params.role;
    const data = await dashboardModel.getDashboardFor(role);
    if (!data) {
      return res.status(404).json({ error: 'Rôle introuvable' });
    }
    res.json(data);
  } catch (error) {
    console.error('Erreur getDashboardByRole:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.postAction = async (req, res) => {
  try {
    const role = req.params.role;
    const action = req.body.action;
    const payload = req.body.payload || {};

    const result = await dashboardModel.handleAction(role, action, payload);
    if (!result) {
      return res.status(400).json({ error: 'Action invalide ou rôle introuvable' });
    }

    res.json(result);
  } catch (error) {
    console.error('Erreur postAction:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.getMeterData = async (req, res) => {
  try {
    const abonnementId = req.params.abonnementId;
    const data = await dashboardModel.getMeterData(abonnementId);
    res.json(data);
  } catch (error) {
    console.error('Erreur getMeterData:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.getMeterHistory = async (req, res) => {
  try {
    const abonnementId = req.params.abonnementId;
    const period = req.query.period || 'jour';
    const data = await dashboardModel.getMeterHistory(abonnementId, period);
    res.json(data);
  } catch (error) {
    console.error('Erreur getMeterHistory:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.getTransactions = async (req, res) => {
  try {
    const abonnementId = req.params.abonnementId;
    const month = req.query.month;
    const data = await dashboardModel.getTransactions(abonnementId, month);
    res.json(data);
  } catch (error) {
    console.error('Erreur getTransactions:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.paymentWebhook = async (req, res) => {
  try {
    const payload = req.body || {};
    const result = await dashboardModel.processPaymentNotification(payload);
    res.json({ success: true, result });
  } catch (error) {
    console.error('Erreur paymentWebhook:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.getForfaits = async (req, res) => {
  try {
    const data = await dashboardModel.getForfaits();
    res.json(data);
  } catch (error) {
    console.error('Erreur getForfaits:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.subscribeForfait = async (req, res) => {
  try {
    const { utilisateurId, forfaitId } = req.body;
    const result = await dashboardModel.subscribeForfait(utilisateurId, forfaitId);
    res.json(result);
  } catch (error) {
    console.error('Erreur subscribeForfait:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};

exports.changeForfait = async (req, res) => {
  try {
    const { abonnementId, nouveauForfaitId } = req.body;
    const result = await dashboardModel.changeForfait(abonnementId, nouveauForfaitId);
    res.json(result);
  } catch (error) {
    console.error('Erreur changeForfait:', error);
    res.status(500).json({ error: 'Erreur serveur' });
  }
};
