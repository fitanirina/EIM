const dashboards = {
  usager: {
    titre: 'Tableau de bord usager',
    description: 'Suivi de consommation, crédit et forfaits.',
    indicateurs: [
      { label: 'Solde crédit', value: '25 000 MGA' },
      { label: 'Consommation aujourd’hui', value: '3.4 kWh' },
      { label: 'Forfait actif', value: 'Eclairage + prise USB' }
    ],
    actions: [
      { key: 'payer', label: 'Simuler paiement mobile money' },
      { key: 'changer_forfait', label: 'Changer de forfait' }
    ],
    messages: ['Vos lampes fonctionnent normalement.', 'Paiement mobile money disponible pour rechargement.']
  },
  pme: {
    titre: 'Tableau de bord PME',
    description: 'Suivi des consommations et des tarifs pour petite entreprise.',
    indicateurs: [
      { label: 'Consommation journalière', value: '12.8 kWh' },
      { label: 'Facture estimée', value: '78 000 MGA' },
      { label: 'Nombre de compteurs', value: '3' }
    ],
    actions: [
      { key: 'demande_assistance', label: 'Demander assistance technique' },
      { key: 'changer_tarif', label: 'Changer le forfait' }
    ],
    messages: ['Contrôlez vos appareils critiques pendant les heures de pointe.', 'Passez au profil PME pour optimiser le coût.']
  },
  technicien: {
    titre: 'Tableau de bord technicien',
    description: 'Gestion des interventions terrain et historique des équipements.',
    indicateurs: [
      { label: 'Interventions en cours', value: '4' },
      { label: 'Équipements critiques', value: '2' },
      { label: 'Dernière synchronisation', value: 'Il y a 10 min' }
    ],
    actions: [
      { key: 'noter_intervention', label: 'Enregistrer intervention offline' },
      { key: 'scan_qr', label: 'Scanner QR code équipement' }
    ],
    messages: ['Vous pouvez saisir vos interventions hors ligne et synchroniser ensuite.', 'Vérifiez l’état des batteries et des onduleurs.']
  },
  gestionnaire: {
    titre: 'Tableau de bord gestionnaire',
    description: 'Supervision des mini-réseaux et gestion des abonnés.',
    indicateurs: [
      { label: 'Production totale', value: '540 kWh' },
      { label: 'État des batteries', value: '72 %' },
      { label: 'Abonnés actifs', value: '214' }
    ],
    actions: [
      { key: 'voir_alertes', label: 'Voir les alertes' },
      { key: 'gerer_abonnes', label: 'Gérer les abonnés' }
    ],
    messages: ['Réseau stable, mais il existe des zones à surveiller.', 'Optimisation charge/décharge activée.']
  },
  autorite: {
    titre: 'Tableau de bord autorité',
    description: 'Indicateurs nationaux et tableaux de bord régionaux.',
    indicateurs: [
      { label: 'Taux d’accès', value: '38 %' },
      { label: 'Objectif 2035', value: '80 %' },
      { label: 'Mini-réseaux déployés', value: '12' }
    ],
    actions: [
      { key: 'exporter', label: 'Exporter données' },
      { key: 'voir_plan', label: 'Voir plan régional' }
    ],
    messages: ['Préparez les rapports de performance énergétique.', 'Suivi de l’intégration mobile money et identité nationale.']
  }
};

exports.getDashboardFor = (role) => {
  return dashboards[role] || null;
};

exports.handleAction = (role, action, payload) => {
  const table = dashboards[role];
  if (!table) return null;

  switch (action) {
    case 'payer':
      return { message: 'Paiement mobile money simulé. Crédit rechargé.' };
    case 'changer_forfait':
      return { message: 'Demande de changement de forfait enregistrée.' };
    case 'demande_assistance':
      return { message: 'Assistance technique demandée pour la PME.' };
    case 'changer_tarif':
      return { message: 'Changement de tarif proposé.' };
    case 'noter_intervention':
      return { message: 'Intervention enregistrée localement pour synchronisation.' };
    case 'scan_qr':
      return { message: 'QR code simulé scanné, historique chargé.' };
    case 'voir_alertes':
      return { message: 'Affichage des alertes en cours.' };
    case 'gerer_abonnes':
      return { message: 'Gestion des abonnés ouverte.' };
    case 'exporter':
      return { message: 'Données exportées pour rapport.' };
    case 'voir_plan':
      return { message: 'Plan régional consulté.' };
    default:
      return null;
  }
};
