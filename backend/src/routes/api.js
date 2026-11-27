const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const usersController = require('../controllers/usersController');
const authRoutes = require('./authentificationRoutes');

router.use('/auth', authRoutes);
router.get('/roles', usersController.getRoles);
router.get('/dashboard/:role', dashboardController.getDashboardByRole);
router.post('/action/:role', dashboardController.postAction);
// Realtime meter data for an abonnement (used by UI polling)
router.get('/meter/:abonnementId', dashboardController.getMeterData);
router.get('/meter/:abonnementId/history', dashboardController.getMeterHistory);
router.get('/transactions/:abonnementId', dashboardController.getTransactions);
// Payment webhook endpoint for mobile-money notifications
router.post('/webhook/payment', dashboardController.paymentWebhook);
// Forfaits: list and actions (subscribe / change)
router.get('/forfaits', dashboardController.getForfaits);
router.post('/forfait/subscribe', dashboardController.subscribeForfait);
router.post('/forfait/change', dashboardController.changeForfait);

module.exports = router;
