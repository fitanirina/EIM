const pool = require('../config/database');

const cache = new Map();

const getFromCache = (key) => {
  const entry = cache.get(key);
  if (!entry) return null;
  if (Date.now() > entry.expires) {
    cache.delete(key);
    return null;
  }
  return entry.value;
};

const setCache = (key, value, ttl = 30000) => {
  cache.set(key, { value, expires: Date.now() + ttl });
};

const formatNumber = (value, decimals = 0) => {
  if (value == null) return '0';
  return Number(value).toFixed(decimals).replace(/\.00$/, '').replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
};

// Fonction pour récupérer le tableau de bord selon le rôle
exports.getDashboardFor = async (role) => {
  try {
    const cacheKey = `dashboard:${role}`;
    const cached = getFromCache(cacheKey);
    if (cached) {
      return cached;
    }

    let dashboard;
    switch (role) {
      case 'usager':
      case 'pme':
        dashboard = await getUserDashboard(role);
        break;
      case 'technicien':
        dashboard = await getTechnicianDashboard();
        break;
      case 'gestionnaire':
        dashboard = await getManagerDashboard();
        break;
      case 'autorite':
        dashboard = await getAuthorityDashboard();
        break;
      default:
        dashboard = null;
    }

    if (dashboard) {
      setCache(cacheKey, dashboard, 30000);
    }

    return dashboard;
  } catch (error) {
    console.error('Erreur getDashboardFor:', error);
    return getDefaultDashboard(role);
  }
};

// Tableau de bord usager / PME
const getUserDashboard = async (role) => {
  try {
    const [abonnements, consommations, transactions] = await Promise.all([
      pool.query(
        `SELECT a.id, a.utilisateur_id, f.nom AS forfait_nom, a.solde_credit, a.statut, f.type_service, f.quantite, f.unite, f.prix_mg
         FROM abonnements a
         JOIN forfaits f ON a.forfait_id = f.id
         ORDER BY a.updated_at DESC
         LIMIT 1`
      ),
      pool.query(
        `SELECT SUM(quantite) AS total, SUM(cout) AS total_cost
         FROM consommations
         WHERE date_consommation >= CURDATE()`
      ),
      pool.query(
        `SELECT COUNT(*) AS count, SUM(montant) AS montant
         FROM transactions
         WHERE statut = 'validee'
           AND date_transaction >= DATE_SUB(NOW(), INTERVAL 30 DAY)`
      )
    ]);

    const abonnement = abonnements[0][0] || {};
    const totalConsommation = parseFloat(consommations[0][0]?.total || 0);
    const montantRecent = parseFloat(transactions[0][0]?.montant || 0);
    const transactionCount = parseInt(transactions[0][0]?.count || 0, 10);

    const [yesterday] = await pool.query(
      `SELECT SUM(quantite) AS total
       FROM consommations
       WHERE utilisateur_id = ? AND DATE(date_consommation) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)`,
      [abonnement.utilisateur_id || null]
    );

    const [recentTransactions] = await pool.query(
      `SELECT id, type_service, montant, statut, mode_paiement, reference_transaction, DATE_FORMAT(date_transaction, '%d/%m') AS date_transaction
       FROM transactions
       WHERE abonnement_id = ?
       ORDER BY date_transaction DESC
       LIMIT 4`,
      [abonnement.id || null]
    );

    const forfaitTotal = parseFloat(abonnement.quantite || 0);
    const remaining = Math.max(0, forfaitTotal - totalConsommation);
    const percentUsed = forfaitTotal > 0 ? Math.min(100, (totalConsommation / forfaitTotal) * 100) : 0;
    const avgYesterday = parseFloat(yesterday[0]?.total || 0) / 24 || 0;
    const estimatedHoursRemaining = avgYesterday > 0 ? remaining / avgYesterday : null;
    const suggestion = forfaitTotal > 0 && totalConsommation / forfaitTotal > 0.8
      ? 'Tu dépasses souvent → passe à Éclairage Plus (20 kWh).' 
      : 'Ton forfait est encore adapté, surveille juste les pics de consommation.';
    const ecoScore = forfaitTotal > 0 && totalConsommation / forfaitTotal < 0.5 ? 'vert' : forfaitTotal > 0 && totalConsommation / forfaitTotal < 0.85 ? 'orange' : 'rouge';

    return {
      titre: role === 'usager' ? 'Tableau de bord usager' : 'Tableau de bord PME',
      description: role === 'usager'
        ? 'Consultez votre consommation, votre crédit et vos options de recharge.'
        : 'Supervisez votre consommation entreprise et optimisez vos forfaits.',
      status: {
        label: abonnement.statut === 'actif' ? 'Compte actif' : 'Compte suspendu',
        variant: abonnement.statut === 'actif' ? 'success' : 'warning',
        detail: `Forfait : ${abonnement.forfait_nom || 'Aucun forfait'}`
      },
      indicateurs: [
        { label: 'Solde crédit', value: `${formatNumber(abonnement.solde_credit, 0)} MGA` },
        { label: 'Consommation du jour', value: `${formatNumber(totalConsommation, 1)} kWh` },
        { label: 'Transactions 30j', value: `${formatNumber(transactionCount, 0)} validées` }
      ],
      abonnementId: abonnement.id || null,
      sections: [
        {
          title: 'Forfait en cours',
          content: `Restant : ${formatNumber(remaining, 2)} kWh sur ${formatNumber(forfaitTotal, 1)} kWh`,
          items: [
            { label: `Forfait : ${abonnement.forfait_nom || 'Aucun'}`, action: 'voir_forfait', abonnementId: abonnement.id },
            { label: `Quantité totale : ${formatNumber(forfaitTotal, 1)} ${abonnement.unite || 'kWh'}` },
            { label: `Progression : ${formatNumber(percentUsed, 1)} %`, action: 'voir_meter', abonnementId: abonnement.id }
          ]
        },
        {
          title: 'Alertes & durée restante',
          items: [
            `Estimation durée restante : ${estimatedHoursRemaining ? formatNumber(estimatedHoursRemaining, 1) + ' h' : 'N/A'}`,
            'Alerte seuil personnalisé : 0.8 kW',
            suggestion
          ]
        },
        {
          title: 'Mini historique',
          items: recentTransactions.length > 0 ? recentTransactions.map((tx) => `${tx.date_transaction} • ${tx.type_service || 'Recharge'} ${formatNumber(tx.montant, 0)} MGA (${tx.statut})`) : ['Aucune transaction récente']
        }
      ],
      actions: [
        { key: 'payer', label: 'Effectuer paiement' },
        { key: 'voir_meter', label: 'Voir consommation temps réel' },
        { key: 'voir_historique', label: 'Voir historique' },
        { key: 'changer_forfait', label: 'Changer de forfait' }
      ],
      messages: [
        `Recharge automatique possible si le solde descend sous un seuil choisi.`,
        `Tu peux aussi payer un rappel de consommation si tu dépasses ton quota.`
      ],
      meta: {
        suggestion,
        ecoScore,
        averageYesterday: avgYesterday
      }
    };
  } catch (error) {
    console.error('Erreur getUserDashboard:', error);
    throw error;
  }
};

// Tableau de bord technicien
const getTechnicianDashboard = async () => {
  try {
    const [interventionsCount, equipementsCount, interventions, alertes] = await Promise.all([
      pool.query(`SELECT COUNT(*) AS count FROM interventions WHERE statut IN ('nouvelle', 'en_cours')`),
      pool.query(`SELECT COUNT(*) AS count FROM equipements WHERE statut IN ('en_panne', 'maintenance')`),
      pool.query(
        `SELECT i.id, e.nom AS equipement, i.type_intervention, i.statut, DATE_FORMAT(i.date_intervention, '%d/%m/%Y') AS date_intervention
         FROM interventions i
         LEFT JOIN equipements e ON i.equipement_id = e.id
         WHERE i.statut IN ('nouvelle', 'en_cours')
         ORDER BY i.date_creation DESC
         LIMIT 4`
      ),
      pool.query(
        `SELECT a.id, a.type_alerte, a.message, a.niveau, DATE_FORMAT(a.date_alerte, '%d/%m %H:%i') AS date_alerte
         FROM alertes a
         WHERE a.statut = 'non_lue'
         ORDER BY a.date_alerte DESC
         LIMIT 3`
      )
    ]);

    return {
      titre: 'Tableau de bord technicien',
      description: 'Consultez les tâches à réaliser, les ordres de mission et les alertes.',
      status: {
        label: `${interventionsCount[0]?.count || 0} missions actives`,
        variant: 'warning',
        detail: `${equipementsCount[0]?.count || 0} équipements critiques`
      },
      indicateurs: [
        { label: 'Interventions ouvertes', value: interventionsCount[0]?.count || 0 },
        { label: 'Équipements en alerte', value: equipementsCount[0]?.count || 0 },
        { label: 'Dernière synchro', value: '10 min' }
      ],
      sections: [
        {
          title: 'Ordres de mission',
          items: interventions.length > 0 ? interventions.map((item) => `${item.equipement} — ${item.type_intervention} (${item.statut})`) : ['Aucune mission active']
        },
        {
          title: 'Alertes récentes',
          items: alertes.length > 0 ? alertes.map((alerte) => `${alerte.niveau.toUpperCase()} • ${alerte.message}`) : ['Aucune alerte non lue']
        }
      ],
      actions: [
        { key: 'consulter_missions', label: 'Consulter missions' },
        { key: 'scan_qr', label: 'Scanner QR code équipement' },
        { key: 'noter_intervention', label: 'Expliquer intervention' }
      ],
      messages: [
        'Consultez les ordres de mission et réalisez vos interventions.',
        'Notez les pièces changées et observations terrain.'
      ]
    };
  } catch (error) {
    console.error('Erreur getTechnicianDashboard:', error);
    throw error;
  }
};

// Tableau de bord gestionnaire
const getManagerDashboard = async () => {
  try {
    const [supervision, abonnes, pannes] = await Promise.all([
      pool.query(
        `SELECT production_electricite, consommation_electricite, charge_batterie, niveau_reservoirs, nombre_abonnes_actifs, statut_global, DATE_FORMAT(date_supervision, '%d/%m/%Y') AS date_supervision
         FROM supervisions
         ORDER BY date_supervision DESC
         LIMIT 1`
      ),
      pool.query(`SELECT COUNT(*) AS count FROM abonnements WHERE statut = 'actif'`),
      pool.query(`SELECT COUNT(*) AS count FROM equipements WHERE statut = 'en_panne'`)
    ]);

    const row = supervision[0][0] || {};

    return {
      titre: 'Tableau de bord gestionnaire',
      description: 'Supervisez production, stockage, consommation et gestion abonnés.',
      status: {
        label: row.statut_global ? `Réseau ${row.statut_global}` : 'Réseau normal',
        variant: row.statut_global === 'critique' ? 'danger' : row.statut_global === 'alerte' ? 'warning' : 'success',
        detail: `Dernière mise à jour : ${row.date_supervision || 'N/A'}`
      },
      indicateurs: [
        { label: 'Production électrique', value: `${formatNumber(row.production_electricite, 1)} kWh` },
        { label: 'Charge batterie', value: `${formatNumber(row.charge_batterie, 0)} %` },
        { label: 'Abonnés actifs', value: abonnes[0]?.count || 0 }
      ],
      sections: [
        {
          title: 'Production & stockage',
          items: [
            `Consommation : ${formatNumber(row.consommation_electricite, 1)} kWh`,
            `Niveau batteries : ${formatNumber(row.niveau_reservoirs, 0)} %`,
            `Pannes ouvertes : ${pannes[0]?.count || 0}`
          ]
        },
        {
          title: 'Abonnés & PAYG',
          items: [
            `Abonnés actifs : ${abonnes[0]?.count || 0}`,
            'Inscription par identité numérique possible',
            'Activation / désactivation PAYG à distance'
          ]
        }
      ],
      actions: [
        { key: 'gerer_abonnes', label: 'Gérer abonnés' },
        { key: 'voir_alertes', label: 'Voir alertes' },
        { key: 'recevoir_pannes', label: 'Recevoir / gérer pannes' },
        { key: 'activer_payg_gmr', label: 'Activer / désactiver PAYG' }
      ],
      messages: [
        'Surveillez production, stockage et consommation.',
        'Gérez les pannes et les abonnés depuis votre mini-réseau.'
      ]
    };
  } catch (error) {
    console.error('Erreur getManagerDashboard:', error);
    throw error;
  }
};

// Tableau de bord autorité
const getAuthorityDashboard = async () => {
  try {
    const [rapport, reseauxActifs] = await Promise.all([
      pool.query(
        `SELECT region, taux_acces, population_desservie, population_cible, mini_reseaux_actifs, production_mensuelle, consommation_mensuelle, fiabilite, satisfaction_usagers, cost_moyen_kwh, mois_annee
         FROM rapports_nationaux
         ORDER BY date_rapport DESC
         LIMIT 1`
      ),
      pool.query(`SELECT COUNT(*) AS total_reseaux FROM mini_reseaux WHERE statut = 'actif'`)
    ]);

    const row = rapport[0] || {};

    return {
      titre: 'Tableau de bord autorité',
      description: 'Consultez bilans, rapports d’impact et données périodiques.',
      status: {
        label: `Accès ${formatNumber(row.taux_acces, 1)} %`,
        variant: 'success',
        detail: `Mini-réseaux actifs : ${reseauxActifs[0]?.total_reseaux || 0}`
      },
      indicateurs: [
        { label: 'Taux d’accès', value: `${formatNumber(row.taux_acces, 1)} %` },
        { label: 'Réseaux actifs', value: reseauxActifs[0]?.total_reseaux || 0 },
        { label: 'Satisfaction', value: `${formatNumber(row.satisfaction_usagers, 1)} %` }
      ],
      sections: [
        {
          title: 'Rapports d’impact',
          items: [
            `Population desservie : ${formatNumber(row.population_desservie, 0)}`,
            `Production mensuelle : ${formatNumber(row.production_mensuelle, 1)} kWh`,
            `Fiabilité : ${formatNumber(row.fiabilite, 1)} %`
          ]
        },
        {
          title: 'Données périodiques',
          items: [
            `Coût moyen kWh : ${formatNumber(row.cost_moyen_kwh, 0)} MGA`,
            `Consommation mensuelle : ${formatNumber(row.consommation_mensuelle, 1)} kWh`,
            `Région : ${row.region || 'Nationale'}`
          ]
        }
      ],
      actions: [
        { key: 'generer_rapport', label: 'Établir rapport d’impact' },
        { key: 'exporter', label: 'Exporter données' },
        { key: 'voir_plan', label: 'Voir plan régional' }
      ],
      messages: [
        'Préparez des rapports d’impact et des données périodiques.',
        'Suivez les indicateurs clés pour piloter la politique énergétique.'
      ]
    };
  } catch (error) {
    console.error('Erreur getAuthorityDashboard:', error);
    throw error;
  }
};

// Données par défaut en cas d'erreur
const getDefaultDashboard = (role) => {
  const dashboards = {
    usager: {
      titre: 'Tableau de bord usager',
      description: 'Suivi de consommation, crédit et forfaits.',
      status: { label: 'Compte actif', variant: 'success', detail: 'Forfait de base actif' },
      indicateurs: [
        { label: 'Solde crédit', value: '25 000 MGA' },
        { label: 'Consommation aujourd\'hui', value: '3.4 kWh' },
        { label: 'Forfait actif', value: 'Éclairage + prise USB' }
      ],
      sections: [
        { title: 'Forfait en cours', items: ['Éclairage Basic', 'Crédit suffisant', 'Mobile Money disponible'] },
        { title: 'Kit PAYG', items: ['Activation à distance disponible', 'Crédit géré en temps réel'] }
      ],
      actions: [
        { key: 'payer', label: 'Effectuer paiement' },
        { key: 'changer_forfait', label: 'Changer de forfait' },
        { key: 'activer_payg', label: 'Activer/Désactiver PAYG' }
      ],
      messages: ['Consultez votre crédit restant et votre consommation.', 'Rechargement mobile money instantané.']
    },
    pme: {
      titre: 'Tableau de bord PME',
      description: 'Suivi des consommations et des tarifs pour petites entreprises.',
      status: { label: 'Profil PME actif', variant: 'success', detail: 'Optimisation tarifaire activée' },
      indicateurs: [
        { label: 'Consommation journalière', value: '12.8 kWh' },
        { label: 'Facture estimée', value: '78 000 MGA' },
        { label: 'Nombre de compteurs', value: '3' }
      ],
      sections: [
        { title: 'Synthèse PME', items: ['Consommation maîtrisée', 'Facturation à surveiller', 'KIT PAYG disponible'] },
        { title: 'Actions', items: ['Demander assistance technique', 'Changer de forfait'] }
      ],
      actions: [
        { key: 'payer', label: 'Effectuer paiement' },
        { key: 'changer_forfait', label: 'Changer de forfait' },
        { key: 'activer_payg', label: 'Activer/Désactiver PAYG' }
      ],
      messages: ['Contrôlez vos coûts et vos appareils critiques.', 'Passez au profil PME pour optimiser les tarifs.']
    },
    technicien: {
      titre: 'Tableau de bord technicien',
      description: 'Gestion des interventions terrain et des ordres de mission.',
      status: { label: '3 missions actives', variant: 'warning', detail: '2 équipements critiques' },
      indicateurs: [
        { label: 'Interventions en cours', value: '4' },
        { label: 'Équipements critiques', value: '2' },
        { label: 'Dernière synchronisation', value: 'Il y a 10 min' }
      ],
      sections: [
        { title: 'Missions', items: ['Pompe solaire — inspection', 'Onduleur — maintenance'] },
        { title: 'Notes', items: ['Pièces changées', 'Observations terrain'] }
      ],
      actions: [
        { key: 'consulter_missions', label: 'Consulter missions' },
        { key: 'scan_qr', label: 'Scanner QR code' },
        { key: 'noter_intervention', label: 'Expliquer intervention' }
      ],
      messages: ['Consultez les tâches à réaliser et notez vos interventions.', 'Scanner les QR codes accélère le diagnostic.']
    },
    gestionnaire: {
      titre: 'Tableau de bord gestionnaire',
      description: 'Supervision de la production, du stockage et des abonnés.',
      status: { label: 'Réseau stable', variant: 'success', detail: 'Dernière mise à jour : aujourd\'hui' },
      indicateurs: [
        { label: 'Production totale', value: '540 kWh' },
        { label: 'Charge batterie', value: '72 %' },
        { label: 'Abonnés actifs', value: '214' }
      ],
      sections: [
        { title: 'Performance réseau', items: ['Production stable', 'Consommation maîtrisée', 'Pannes traitées'] },
        { title: 'Abonnés', items: ['Inscription par identité numérique', 'Activation PAYG à distance'] }
      ],
      actions: [
        { key: 'gerer_abonnes', label: 'Gérer abonnés' },
        { key: 'voir_alertes', label: 'Voir alertes' },
        { key: 'recevoir_pannes', label: 'Recevoir / gérer pannes' },
        { key: 'activer_payg_gmr', label: 'Activer / désactiver PAYG' }
      ],
      messages: ['Supervisez production, stockage et consommation.', 'Activez les kits PAYG à distance pour vos abonnés.']
    },
    autorite: {
      titre: 'Tableau de bord autorité',
      description: 'Rapports d’impact et suivi périodique des données énergétiques.',
      status: { label: 'Taux d\'accès 38 %', variant: 'success', detail: '12 mini-réseaux actifs' },
      indicateurs: [
        { label: 'Taux d\'accès', value: '38 %' },
        { label: 'Objectif 2035', value: '80 %' },
        { label: 'Mini-réseaux actifs', value: '12' }
      ],
      sections: [
        { title: 'Rapports d’impact', items: ['Population desservie : 24 000', 'Production mensuelle : 12 500 kWh'] },
        { title: 'Données périodiques', items: ['Fiabilité des réseaux', 'Satisfaction usagers'] }
      ],
      actions: [
        { key: 'generer_rapport', label: 'Établir rapport d’impact' },
        { key: 'exporter', label: 'Exporter données' },
        { key: 'voir_plan', label: 'Voir plan régional' }
      ],
      messages: ['Préparez des rapports d’impact et des données périodiques.', 'Suivez la performance nationale des mini-réseaux.']
    }
  };
  return dashboards[role] || null;
};

exports.handleAction = async (role, action, payload) => {
  try {
    switch (action) {
      case 'payer':
        try {
          const montant = payload.montant || 0;
          const utilisateurId = payload.utilisateurId || null;
          const abonnementId = payload.abonnementId || null;
          const method = payload.method || 'mobile_money';
          const type = payload.type || 'recharge';
          const reference = payload.reference || `SIMUL-${Date.now()}`;

          await pool.query(
            `INSERT INTO transactions (utilisateur_id, abonnement_id, type_service, montant, quantite_credit, mode_paiement, reference_transaction, statut)
             VALUES (?, ?, 'electricite', ?, ?, ?, ?, 'validee')`,
             [utilisateurId, abonnementId, montant, montant, method, reference]
          );

          if (abonnementId) {
            await pool.query(`UPDATE abonnements SET solde_credit = solde_credit + ? WHERE id = ?`, [montant, abonnementId]);
          }

          return {
            message: `Paiement ${type === 'rappel_consommation' ? 'de rappel' : 'de recharge'} de ${montant} MGA enregistré via ${method.replace('_', ' ')}.`,
            autoRecharge: payload.autoRecharge ? `seuil ${payload.autoThreshold || 0} MGA` : false
          };
        } catch (e) {
          console.error('Erreur create transaction payer:', e);
          return { message: 'Impossible de traiter le paiement pour le moment.' };
        }
      case 'changer_forfait':
        try {
          await pool.query(
            `INSERT INTO audit_logs (utilisateur_id, action, table_name, record_id, ancien_valeur, nouveau_valeur)
             VALUES (?, 'demande_changement_forfait', 'abonnements', ?, ?, ?)`,
            [payload.utilisateurId || null, payload.abonnementId || null, '', JSON.stringify(payload)]
          );
        } catch (e) {
          console.error('Erreur changer_forfait log:', e);
        }
        return { message: 'Demande de changement de forfait enregistrée. Un gestionnaire la validera.' };
      case 'activer_payg':
        try {
          await pool.query(`UPDATE abonnements SET statut = ? WHERE id = ?`, [payload.statut === 'desactiver' ? 'suspendu' : 'actif', payload.abonnementId]);
        } catch (e) {
          console.error('Erreur activer_payg:', e);
        }
        return { message: 'Commande PAYG appliquée au forfait.' };
      case 'consulter_missions':
        return { message: 'Ordres de mission affichés.' };
      case 'scan_qr':
        return { message: 'QR code scanné. Équipement identifié.' };
      case 'noter_intervention':
        return { message: 'Intervention détaillée enregistrée.' };
      case 'gerer_abonnes':
        return { message: 'Gestion des abonnés ouverte.' };
      case 'voir_alertes':
        {
          const [alertes] = await pool.query(`SELECT COUNT(*) as count FROM alertes WHERE statut = 'non_lue'`);
          return { message: `${alertes[0]?.count || 0} alertes non traitées.` };
        }
      case 'recevoir_pannes':
        return { message: 'Pannes reçues et triées pour intervention.' };
      case 'activer_payg_gmr':
        return { message: 'Commande PAYG à distance envoyée.' };
      case 'generer_rapport':
        return { message: 'Rapport d’impact généré.' };
      case 'exporter':
        return { message: 'Données exportées pour rapport.' };
      case 'voir_plan':
        return { message: 'Plan régional consulté.' };
      case 'demande_assistance':
        return { message: 'Assistance technique demandée.' };
      case 'changer_tarif':
        return { message: 'Demande de tarif enregistrée.' };
      default:
        return null;
    }
  } catch (error) {
    console.error('Erreur handleAction:', error);
    return { message: 'Action effectuée.' };
  }
};

// Retourne des données de compteur en temps réel (simulées si nécessaire)
exports.getMeterData = async (abonnementId) => {
  try {
    const cached = getFromCache(`meter:${abonnementId}`);
    if (cached) {
      return cached;
    }

    const [ab] = await pool.query(`SELECT utilisateur_id, quantite FROM abonnements WHERE id = ? LIMIT 1`, [abonnementId]);
    const utilisateurId = ab[0]?.utilisateur_id || null;
    const forfaitTotal = parseFloat(ab[0]?.quantite || 0);

    const [today] = await pool.query(
      `SELECT SUM(quantite) as total_kwh FROM consommations WHERE utilisateur_id = ? AND DATE(date_consommation) = CURDATE()`,
      [utilisateurId]
    );
    const [last] = await pool.query(
      `SELECT quantite, date_consommation FROM consommations WHERE utilisateur_id = ? ORDER BY date_consommation DESC LIMIT 1`,
      [utilisateurId]
    );
    const [yesterday] = await pool.query(
      `SELECT SUM(quantite) as total_kwh FROM consommations WHERE utilisateur_id = ? AND DATE(date_consommation) = DATE_SUB(CURDATE(), INTERVAL 1 DAY)`,
      [utilisateurId]
    );

    const total = parseFloat(today[0]?.total_kwh || 0);
    const instant = last[0] ? parseFloat(last[0].quantite) : Number((Math.random() * 0.6 + 0.2).toFixed(2));
    const yesterdayAvg = parseFloat(yesterday[0]?.total_kwh || 0) / 24 || 0;
    const delta = instant - yesterdayAvg;
    const trendMessage = delta > 0.15
      ? `Actuellement, tu consommes ${instant.toFixed(2)} kW → ${delta.toFixed(2)} kW au-dessus de la moyenne d’hier.`
      : `Consommation stable par rapport à hier.`;
    const remaining = Math.max(0, forfaitTotal - total);
    const estimatedHoursRemaining = yesterdayAvg > 0 ? remaining / yesterdayAvg : null;
    const ecoScore = instant > 0.8 ? 'rouge' : instant > 0.5 ? 'orange' : 'vert';
    const ecoTip = ecoScore === 'vert'
      ? 'Continue comme ça, ta consommation est maîtrisée.'
      : ecoScore === 'orange'
        ? 'Réduis les appareils non essentiels pour retrouver du vert.'
        : 'Diminue l’éclairage et les charges lourdes immédiatement.';

    const result = {
      abonnementId,
      utilisateurId,
      instant_power_kw: instant,
      total_kwh_today: total,
      timestamp: new Date(),
      yesterday_average_kwh: yesterdayAvg,
      trend_message: trendMessage,
      remaining_kwh: remaining,
      estimated_hours_remaining: estimatedHoursRemaining,
      eco_score: ecoScore,
      eco_tip: ecoTip,
      usage_breakdown: [
        { label: 'Éclairage', value: 40 },
        { label: 'Prises', value: 30 },
        { label: 'Chauffage', value: 30 }
      ]
    };

    setCache(`meter:${abonnementId}`, result, 3000);
    return result;
  } catch (error) {
    console.error('Erreur getMeterData:', error);
    return { abonnementId, instant_power_kw: 0, total_kwh_today: 0, timestamp: new Date() };
  }
};

exports.getMeterHistory = async (abonnementId, period = 'jour') => {
  try {
    const cacheKey = `meterHistory:${abonnementId}:${period}`;
    const cached = getFromCache(cacheKey);
    if (cached) {
      return cached;
    }

    const [ab] = await pool.query(`SELECT utilisateur_id FROM abonnements WHERE id = ? LIMIT 1`, [abonnementId]);
    const utilisateurId = ab[0]?.utilisateur_id || null;
    if (!utilisateurId) {
      return { labels: [], values: [] };
    }

    let query;
    let params = [utilisateurId];

    if (period === 'semaine') {
      query = `SELECT DATE_FORMAT(date_consommation, '%a') AS label, SUM(quantite) AS total
               FROM consommations
               WHERE utilisateur_id = ?
                 AND DATE(date_consommation) >= DATE_SUB(CURDATE(), INTERVAL 6 DAY)
               GROUP BY DATE(date_consommation)
               ORDER BY DATE(date_consommation)`;
    } else if (period === 'mois') {
      query = `SELECT DATE_FORMAT(date_consommation, '%d/%m') AS label, SUM(quantite) AS total
               FROM consommations
               WHERE utilisateur_id = ?
                 AND DATE_FORMAT(date_consommation, '%Y-%m') = DATE_FORMAT(CURDATE(), '%Y-%m')
               GROUP BY DATE(date_consommation)
               ORDER BY DATE(date_consommation)`;
    } else {
      query = `SELECT DATE_FORMAT(date_consommation, '%Hh') AS label, SUM(quantite) AS total
               FROM consommations
               WHERE utilisateur_id = ?
                 AND DATE(date_consommation) = CURDATE()
               GROUP BY HOUR(date_consommation)
               ORDER BY HOUR(date_consommation)`;
    }

    const [rows] = await pool.query(query, params);
    const history = {
      labels: rows.map((row) => row.label),
      values: rows.map((row) => parseFloat(row.total) || 0)
    };

    setCache(cacheKey, history, 15000);
    return history;
  } catch (error) {
    console.error('Erreur getMeterHistory:', error);
    return {
      labels: ['6h', '9h', '12h', '15h', '18h', '21h'],
      values: [0.2, 0.35, 0.5, 0.45, 0.6, 0.4]
    };
  }
};

exports.getTransactions = async (abonnementId, month) => {
  try {
    let query = `SELECT id, type_service, montant, statut, mode_paiement, reference_transaction, date_transaction FROM transactions WHERE abonnement_id = ?`;
    const params = [abonnementId];
    if (month) {
      query += ` AND DATE_FORMAT(date_transaction, '%Y-%m') = ?`;
      params.push(month);
    }
    query += ` ORDER BY date_transaction DESC LIMIT 20`;

    const [rows] = await pool.query(query, params);
    return rows;
  } catch (error) {
    console.error('Erreur getTransactions:', error);
    return [];
  }
};

// Traitement des notifications de paiement (webhook)
exports.processPaymentNotification = async (payload) => {
  try {
    const { reference, montant, provider, abonnementId, phone } = payload;
    await pool.query(
      `INSERT INTO transactions (utilisateur_id, abonnement_id, type_service, montant, quantite_credit, mode_paiement, reference_transaction, statut)
       VALUES (?, ?, 'electricite', ?, ?, ?, ?, 'validee')`,
      [payload.utilisateurId || null, abonnementId || null, montant || 0, montant || 0, provider || 'mvola', reference || (`WEB-${Date.now()}`)]
    );
    if (abonnementId) {
      await pool.query(`UPDATE abonnements SET solde_credit = solde_credit + ? , statut = 'actif' WHERE id = ?`, [montant || 0, abonnementId]);
    }
    console.log('Payment processed, activated abonnement:', abonnementId, 'montant:', montant, 'provider:', provider);
    return { abonnementId, montant, provider, status: 'ok' };
  } catch (error) {
    console.error('Erreur processPaymentNotification:', error);
    throw error;
  }
};

// Récupérer la liste des forfaits disponibles
exports.getForfaits = async () => {
  try {
    const [forfaits] = await pool.query(
      `SELECT id, nom, description, prix_mg AS prix, type_service, quantite, unite FROM forfaits ORDER BY prix_mg ASC`
    );
    return forfaits.map((f) => ({ id: f.id, nom: f.nom, description: f.description, prix: f.prix, type_service: f.type_service, quantite: f.quantite, unite: f.unite }));
  } catch (error) {
    console.error('Erreur getForfaits:', error);
    return [];
  }
};

// S'abonner à un forfait (création d'un abonnement)
exports.subscribeForfait = async (utilisateurId, forfaitId) => {
  try {
    const [forfait] = await pool.query(`SELECT id, quantite, unite FROM forfaits WHERE id = ? LIMIT 1`, [forfaitId]);
    const quantite = forfait[0]?.quantite || 0;
    await pool.query(
      `INSERT INTO abonnements (utilisateur_id, forfait_id, solde_credit, statut, quantite, unite, created_at, updated_at)
       VALUES (?, ?, 0, 'actif', ?, ?, NOW(), NOW())`,
      [utilisateurId || null, forfaitId, quantite, forfait[0]?.unite || '']
    );
    return { success: true, message: 'Abonnement créé.' };
  } catch (error) {
    console.error('Erreur subscribeForfait:', error);
    return { success: false, message: 'Erreur création abonnement.' };
  }
};

// Changer le forfait d'un abonnement existant
exports.changeForfait = async (abonnementId, nouveauForfaitId) => {
  try {
    const [forfait] = await pool.query(`SELECT id, quantite, unite FROM forfaits WHERE id = ? LIMIT 1`, [nouveauForfaitId]);
    await pool.query(`UPDATE abonnements SET forfait_id = ?, quantite = ?, unite = ?, updated_at = NOW() WHERE id = ?`, [nouveauForfaitId, forfait[0]?.quantite || 0, forfait[0]?.unite || '', abonnementId]);
    return { success: true, message: 'Forfait changé.' };
  } catch (error) {
    console.error('Erreur changeForfait:', error);
    return { success: false, message: 'Erreur changement forfait.' };
  }
};
