/** Configuration des profils EIM */
export const PROFILES = [
  { key: 'usager', label: 'Simple', short: 'Simple', utilisateurId: 1 },
  { key: 'pme', label: 'PME', short: 'PME', utilisateurId: 2 },
  { key: 'technicien', label: 'Technicien', short: 'Tech', utilisateurId: 3 },
  { key: 'gestionnaire', label: 'Gestionnaire', short: 'Gest.', utilisateurId: 4 },
  { key: 'autorite', label: 'Autorité', short: 'Aut.', utilisateurId: 5 }
];

const commonConsumer = [
  { id: 'dashboard', label: 'Tableau de bord', icon: 'LayoutDashboard' },
  { id: 'payments', label: 'Paiements', icon: 'Wallet' },
  { id: 'consumption', label: 'Consommation', icon: 'Activity' },
  { id: 'forfaits', label: 'Forfaits', icon: 'Package' },
  { id: 'history', label: 'Transactions', icon: 'Receipt' },
  { id: 'settings', label: 'Paramètres', icon: 'Settings' }
];

export const NAV_BY_PROFILE = {
  usager: commonConsumer,
  pme: [
    ...commonConsumer.slice(0, 4),
    { id: 'pme-zones', label: 'Alertes multi-zones', icon: 'Layers' },
    { id: 'pme-schedules', label: 'Plages horaires', icon: 'Clock' },
    ...commonConsumer.slice(5)
  ],
  technicien: [
    { id: 'dashboard', label: 'Tableau de bord', icon: 'LayoutDashboard' },
    { id: 'intervention', label: 'Expliquer intervention', icon: 'Wrench' },
    { id: 'interventions-list', label: 'Interventions en cours', icon: 'ListChecks' },
    { id: 'alerts-map', label: 'Alertes (carte)', icon: 'MapPin' },
    { id: 'settings', label: 'Paramètres', icon: 'Settings' }
  ],
  gestionnaire: [
    { id: 'dashboard', label: 'Tableau de bord', icon: 'LayoutDashboard' },
    { id: 'alerts', label: 'Voir alertes', icon: 'Bell' },
    { id: 'outages', label: 'Gérer pannes', icon: 'AlertTriangle' },
    { id: 'subscribers', label: 'Abonnés', icon: 'Users' },
    { id: 'payg', label: 'PAYG', icon: 'ToggleRight' },
    { id: 'settings', label: 'Paramètres', icon: 'Settings' }
  ],
  autorite: [
    { id: 'dashboard', label: 'Tableau de bord', icon: 'LayoutDashboard' },
    { id: 'impact-report', label: "Rapport d'impact", icon: 'FileText' },
    { id: 'export-data', label: 'Exporter données', icon: 'Download' },
    { id: 'map', label: 'Plan régional', icon: 'Map' },
    { id: 'settings', label: 'Paramètres', icon: 'Settings' }
  ]
};

export function getProfile(key) {
  return PROFILES.find((p) => p.key === key) || PROFILES[0];
}
