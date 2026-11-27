const express = require('express');
const router = express.Router();
const authentificationController = require('../controllers/authentificationController');
const { verifierTokenJWT } = require('../middleware/authJWT');

router.post('/inscrire', authentificationController.inscrire);
router.post('/connecter', authentificationController.connecter);
router.get('/profil', verifierTokenJWT, authentificationController.obtenirProfil);

module.exports = router;
