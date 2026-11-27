import { useEffect, useState } from 'react';
import { Moon, User, Globe, ShieldCheck, Bell, MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { PROFILES } from '../config/profiles';

const defaultSettings = {
  common: {
    notifications: {
      email: true,
      sms: false,
      push: true,
      alerteFinForfait: true,
      panne: true,
      facture: true,
      relanceEau: true
    },
    langue: 'fr',
    theme: 'system',
    contact: { nom: '', email: '', telephone: '' },
    unités: { energie: 'kWh', eau: 'm³' },
    deuxFacteurs: false,
    alertesFuiteEau: { enabled: true, seuil: 1.5 },
    paiementParDefaut: { mvola: true, orange_money: false, carte_bancaire: false, credit_pre_enregistre: false }
  },
  usager: {
    autoRecharge: { enabled: false, seuilKwh: 3, rechargeKwh: 5 },
    graphPref: 'minutes',
    ecoScore: true,
    moyensPaiement: { mvola: true, orange_money: false, carte_bancaire: false, credit_pre_enregistre: false }
  },
  pme: {
    zones: [
      { zone: 'Atelier', seuilEnergie: 2.5, seuilEau: 1.2, notifications: { email: true, sms: false } },
      { zone: 'Bureau', seuilEnergie: 1.8, seuilEau: 0.9, notifications: { email: true, sms: false } },
      { zone: 'Stock', seuilEnergie: 1.0, seuilEau: 0.6, notifications: { email: false, sms: false } }
    ],
    plages: { coupuresRecurrentes: true, nuit: true, weekend: false, horaire: '22:00-06:00' },
    facturation: { tva: true, exportPdf: true },
    rapportRecurrence: 'mensuel'
  },
  technicien: {
    horsLigne: false,
    synchro: 'a_la_connexion',
    carte: { zoom: 12, fond: 'carte' },
    photos: { qualite: 'haute', fusionAuto: true },
    notificationsTerrain: { sons: true, vibrations: false, priorite: 'urgence' },
    signature: { style: 'tactile', autoEnregistrement: true },
    qrScanner: { historique: ['Scan #001', 'Scan #002'] }
  },
  gestionnaire: {
    sla: { urgent: 2, normal: 6 },
    seuilsGlobaux: { kwh: 5, eau: 10, depassement: 15 },
    techniciens: [
      { nom: 'T. Raso', competence: 'Électricité', disponible: true },
      { nom: 'F. Rakoto', competence: 'Eau', disponible: false }
    ],
    priorisation: { zone: true, typeUsager: true, anciennete: false },
    payg: { seuilBlocage: 0 },
    exportParDefaut: { format: 'csv', anonymisation: true },
    supervision: { pannesRouges: true }
  },
  autorite: {
    perimetre: 'region',
    regionDefaut: 'toutes',
    objectifs: { co2: 5, economiesEau: 10, acces: 95 },
    exports: { frequence: 'mensuel', destinataires: 'audit@autorite.mg' },
    anonymisation: true,
    permissions: { gestionnaires: true, techniciens: false },
    marqueBlanche: { logo: '', nom: '', couleurs: '' },
    apiExterne: '',
    seuilsRegionaux: { coupures: 5 },
    miniReseaux: { afficher: true, collecte: true }
  }
};

function getInitialSettings() {
  try {
    const stored = localStorage.getItem('eim_settings');
    if (!stored) return defaultSettings;
    const parsed = JSON.parse(stored);
    return {
      common: {
        ...defaultSettings.common,
        ...(parsed.common || {})
      },
      usager: {
        ...defaultSettings.usager,
        ...(parsed.usager || {})
      },
      pme: {
        ...defaultSettings.pme,
        ...(parsed.pme || {})
      },
      technicien: {
        ...defaultSettings.technicien,
        ...(parsed.technicien || {})
      },
      gestionnaire: {
        ...defaultSettings.gestionnaire,
        ...(parsed.gestionnaire || {})
      },
      autorite: {
        ...defaultSettings.autorite,
        ...(parsed.autorite || {})
      }
    };
  } catch (error) {
    console.warn('Impossible de charger les paramètres locaux, utilisation des valeurs par défaut.', error);
    return defaultSettings;
  }
}

export default function SettingsView() {
  const { profile, profileKey, changeProfile, darkMode, setDarkMode, showToast } = useApp();
  const [settings, setSettings] = useState(getInitialSettings);
  const [deleteConfirm, setDeleteConfirm] = useState(false);

  useEffect(() => {
    localStorage.setItem('eim_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    if (settings.common.theme === 'sombre') setDarkMode(true);
    if (settings.common.theme === 'clair') setDarkMode(false);
  }, [settings.common.theme, setDarkMode]);

  const common = settings.common;
  const profileSettings = settings[profileKey] || {};

  const toggleNotification = (key) => setSettings((prev) => ({
    ...prev,
    common: { ...prev.common, notifications: { ...prev.common.notifications, [key]: !prev.common.notifications[key] } }
  }));

  const togglePaymentDefault = (key) => setSettings((prev) => ({
    ...prev,
    common: { ...prev.common, paiementParDefaut: { ...prev.common.paiementParDefaut, [key]: !prev.common.paiementParDefaut[key] } }
  }));

  const handleCommon = (field, value) => setSettings((prev) => ({ ...prev, common: { ...prev.common, [field]: value } }));

  const handleProfileField = (field, value) => setSettings((prev) => ({ ...prev, [profileKey]: { ...prev[profileKey], [field]: value } }));

  const setPmeZone = (index, field, value) => setSettings((prev) => {
    const zones = [...prev.pme.zones];
    zones[index] = { ...zones[index], [field]: value };
    return { ...prev, pme: { ...prev.pme, zones } };
  });

  const toggleZoneNotification = (index, key) => setSettings((prev) => {
    const zones = [...prev.pme.zones];
    zones[index] = { ...zones[index], notifications: { ...zones[index].notifications, [key]: !zones[index].notifications[key] } };
    return { ...prev, pme: { ...prev.pme, zones } };
  });

  const addPmeZone = () => setSettings((prev) => ({
    ...prev,
    pme: {
      ...prev.pme,
      zones: [
        ...prev.pme.zones,
        { zone: `Zone ${prev.pme.zones.length + 1}`, seuilEnergie: 1.0, seuilEau: 0.5, notifications: { email: false, sms: false } }
      ]
    }
  }));

  const removePmeZone = (index) => setSettings((prev) => ({
    ...prev,
    pme: { ...prev.pme, zones: prev.pme.zones.filter((_, i) => i !== index) }
  }));

  const downloadData = () => showToast('Votre fichier de données sera téléchargé.', 'info');
  const changePassword = () => showToast('Lien de changement de mot de passe envoyé.', 'success');
  const deleteAccount = () => {
    showToast('Demande de suppression envoyée.', 'info');
    setDeleteConfirm(false);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      <div className="flex flex-col gap-4">
        <div className="card-eim flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-bold">Paramètres</h2>
            <p className="text-sm text-eim-muted">Profil actif : {profile.label}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            {PROFILES.map((p) => (
              <button
                key={p.key}
                type="button"
                className={`rounded-lg px-3 py-2 text-sm ${profileKey === p.key ? 'bg-eim-primary text-white' : 'border border-eim-border'}`}
                onClick={() => changeProfile(p.key)}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 lg:grid-cols-2">
          <div className="card-eim space-y-3">
            <h3 className="font-semibold">Compte</h3>
            <button type="button" className="btn-secondary w-full" onClick={changePassword}>Changer mot de passe</button>
            <label className="flex items-center justify-between rounded-lg border border-eim-border px-4 py-3">
              <span>Double authentification</span>
              <input type="checkbox" checked={common.deuxFacteurs} onChange={(e) => handleCommon('deuxFacteurs', e.target.checked)} />
            </label>
            <button type="button" className="btn-secondary w-full" onClick={downloadData}>Téléchargement des données (RGPD)</button>
            <button type="button" className="btn-danger w-full" onClick={() => setDeleteConfirm(true)}>Suppression du compte</button>
            {deleteConfirm && (
              <div className="space-y-2 rounded-lg border border-eim-danger bg-red-50 p-4">
                <p className="text-sm font-semibold text-eim-danger">Confirmer la suppression ?</p>
                <div className="flex gap-2">
                  <button type="button" className="btn-danger flex-1" onClick={deleteAccount}>Oui, supprimer</button>
                  <button type="button" className="btn-secondary flex-1" onClick={() => setDeleteConfirm(false)}>Annuler</button>
                </div>
              </div>
            )}
          </div>

          <div className="card-eim space-y-3">
            <h3 className="font-semibold">Affichage & contact</h3>
            <div>
              <label className="text-sm font-medium">Langue</label>
              <select className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={common.langue} onChange={(e) => handleCommon('langue', e.target.value)}>
                <option value="fr">Français</option>
                <option value="en">Anglais</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Thème</label>
              <select className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={common.theme} onChange={(e) => handleCommon('theme', e.target.value)}>
                <option value="clair">Clair</option>
                <option value="sombre">Sombre</option>
                <option value="system">Système</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Nom</label>
              <input className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={common.contact.nom} onChange={(e) => handleCommon('contact', { ...common.contact, nom: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Email</label>
              <input className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={common.contact.email} onChange={(e) => handleCommon('contact', { ...common.contact, email: e.target.value })} />
            </div>
            <div>
              <label className="text-sm font-medium">Téléphone</label>
              <input className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={common.contact.telephone} onChange={(e) => handleCommon('contact', { ...common.contact, telephone: e.target.value })} />
            </div>
          </div>
        </div>

        <div className="card-eim space-y-4">
          <h3 className="font-semibold">Unités</h3>
          <div className="grid gap-3 sm:grid-cols-2">
            <select className="rounded-lg border border-eim-border px-3 py-2" value={common.unités.energie} onChange={(e) => handleCommon('unités', { ...common.unités, energie: e.target.value })}>
              <option value="kWh">kWh</option>
              <option value="Wh">Wh</option>
            </select>
            <select className="rounded-lg border border-eim-border px-3 py-2" value={common.unités.eau} onChange={(e) => handleCommon('unités', { ...common.unités, eau: e.target.value })}>
              <option value="m³">m³</option>
              <option value="L">L</option>
            </select>
          </div>
        </div>

        <div className="card-eim space-y-4">
          <h3 className="font-semibold">Notifications communes</h3>
          {Object.entries(common.notifications).map(([key, value]) => (
            <label key={key} className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
              <span className="capitalize">{key.replace(/([A-Z])/g, ' $1')}</span>
              <input type="checkbox" checked={value} onChange={() => toggleNotification(key)} />
            </label>
          ))}
        </div>

        <div className="card-eim space-y-4">
          <h3 className="font-semibold">Alertes fuite d’eau</h3>
          <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
            <span>Activer les alertes</span>
            <input type="checkbox" checked={common.alertesFuiteEau.enabled} onChange={(e) => handleCommon('alertesFuiteEau', { ...common.alertesFuiteEau, enabled: e.target.checked })} />
          </label>
          <div>
            <label className="text-sm font-medium">Seuil de consommation anormale</label>
            <input type="number" className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={common.alertesFuiteEau.seuil} onChange={(e) => handleCommon('alertesFuiteEau', { ...common.alertesFuiteEau, seuil: Number(e.target.value) })} />
          </div>
        </div>

        {['usager', 'pme'].includes(profileKey) && (
          <div className="card-eim space-y-4">
            <h3 className="font-semibold">Moyens de paiement par défaut</h3>
            {Object.entries(common.paiementParDefaut).map(([key, value]) => (
              <label key={key} className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
                <span className="capitalize">{key.replace(/_/g, ' ')}</span>
                <input type="checkbox" checked={value} onChange={() => togglePaymentDefault(key)} />
              </label>
            ))}
          </div>
        )}

        {profileKey === 'usager' && (
          <div className="card-eim space-y-4">
            <h3 className="font-semibold">Paramètres Usager Simple</h3>
            <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
              <span>Recharge automatique</span>
              <input type="checkbox" checked={profileSettings.autoRecharge.enabled} onChange={(e) => setSettings((prev) => ({ ...prev, usager: { ...prev.usager, autoRecharge: { ...prev.usager.autoRecharge, enabled: e.target.checked } } }))} />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium">Seuil kWh restant</label>
                <input type="number" className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.autoRecharge.seuilKwh} onChange={(e) => setSettings((prev) => ({ ...prev, usager: { ...prev.usager, autoRecharge: { ...prev.usager.autoRecharge, seuilKwh: Number(e.target.value) } } }))} />
              </div>
              <div>
                <label className="text-sm font-medium">Recharger</label>
                <input type="number" className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.autoRecharge.rechargeKwh} onChange={(e) => setSettings((prev) => ({ ...prev, usager: { ...prev.usager, autoRecharge: { ...prev.usager.autoRecharge, rechargeKwh: Number(e.target.value) } } }))} />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Préférence d’affichage du graphique</label>
              <select className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.graphPref} onChange={(e) => handleProfileField('graphPref', e.target.value)}>
                <option value="secondes">Temps réel (secondes)</option>
                <option value="minutes">Temps réel (minutes)</option>
              </select>
            </div>
            <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
              <span>Activer le score éco</span>
              <input type="checkbox" checked={profileSettings.ecoScore} onChange={(e) => handleProfileField('ecoScore', e.target.checked)} />
            </label>
            <div>
              <label className="text-sm font-medium">Gérer les moyens de paiement</label>
              <div className="space-y-2 mt-2">
                {Object.entries(profileSettings.moyensPaiement).map(([key, value]) => (
                  <label key={key} className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
                    <span className="capitalize">{key.replace(/_/g, ' ')}</span>
                    <input type="checkbox" checked={value} onChange={() => setSettings((prev) => ({ ...prev, usager: { ...prev.usager, moyensPaiement: { ...prev.usager.moyensPaiement, [key]: !prev.usager.moyensPaiement[key] } } }))} />
                  </label>
                ))}
              </div>
            </div>
          </div>
        )}

        {profileKey === 'pme' && (
          <div className="card-eim space-y-4">
            <h3 className="font-semibold">Paramètres Usager PME</h3>
            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="font-medium">Gestion des zones</span>
                <button type="button" className="btn-secondary text-xs" onClick={addPmeZone}>Ajouter une zone</button>
              </div>
              <div className="space-y-4">
                {profileSettings.zones.map((zone, index) => (
                  <div key={zone.zone + index} className="rounded-lg border border-eim-border p-4">
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <input className="flex-1 rounded-lg border border-eim-border px-3 py-2" value={zone.zone} onChange={(e) => setPmeZone(index, 'zone', e.target.value)} />
                      <button type="button" className="btn-danger text-xs" onClick={() => removePmeZone(index)}>Supprimer</button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <div>
                        <label className="text-sm text-eim-muted">Seuil énergie (kWh)</label>
                        <input className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" type="number" value={zone.seuilEnergie} onChange={(e) => setPmeZone(index, 'seuilEnergie', Number(e.target.value))} />
                      </div>
                      <div>
                        <label className="text-sm text-eim-muted">Seuil eau (m³)</label>
                        <input className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" type="number" value={zone.seuilEau} onChange={(e) => setPmeZone(index, 'seuilEau', Number(e.target.value))} />
                      </div>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2 mt-4">
                      <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
                        <span>Email</span>
                        <input type="checkbox" checked={zone.notifications.email} onChange={() => toggleZoneNotification(index, 'email')} />
                      </label>
                      <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
                        <span>SMS</span>
                        <input type="checkbox" checked={zone.notifications.sms} onChange={() => toggleZoneNotification(index, 'sms')} />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Plages horaires par défaut</label>
              <div className="grid gap-3 sm:grid-cols-2 mt-2">
                <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
                  <span>Nuit</span>
                  <input type="checkbox" checked={profileSettings.plages.nuit} onChange={(e) => setSettings((prev) => ({ ...prev, pme: { ...prev.pme, plages: { ...prev.pme.plages, nuit: e.target.checked } } }))} />
                </label>
                <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
                  <span>Week-end</span>
                  <input type="checkbox" checked={profileSettings.plages.weekend} onChange={(e) => setSettings((prev) => ({ ...prev, pme: { ...prev.pme, plages: { ...prev.pme.plages, weekend: e.target.checked } } }))} />
                </label>
              </div>
              <input className="mt-3 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.plages.horaire} onChange={(e) => setSettings((prev) => ({ ...prev, pme: { ...prev.pme, plages: { ...prev.pme.plages, horaire: e.target.value } } }))} />
            </div>
            <div>
              <label className="text-sm font-medium">Facturation</label>
              <div className="grid gap-3 sm:grid-cols-2 mt-2">
                <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
                  <span>Inclure TVA</span>
                  <input type="checkbox" checked={profileSettings.facturation.tva} onChange={(e) => setSettings((prev) => ({ ...prev, pme: { ...prev.pme, facturation: { ...prev.pme.facturation, tva: e.target.checked } } }))} />
                </label>
                <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
                  <span>Export PDF détaillé</span>
                  <input type="checkbox" checked={profileSettings.facturation.exportPdf} onChange={(e) => setSettings((prev) => ({ ...prev, pme: { ...prev.pme, facturation: { ...prev.pme.facturation, exportPdf: e.target.checked } } }))} />
                </label>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Récurrence des rapports</label>
              <select className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.rapportRecurrence} onChange={(e) => handleProfileField('rapportRecurrence', e.target.value)}>
                <option value="hebdo">Hebdomadaire</option>
                <option value="mensuel">Mensuel</option>
              </select>
            </div>
          </div>
        )}

        {profileKey === 'technicien' && (
          <div className="card-eim space-y-4">
            <h3 className="font-semibold">Paramètres Technicien</h3>
            <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
              <span>Mode hors ligne</span>
              <input type="checkbox" checked={profileSettings.horsLigne} onChange={(e) => handleProfileField('horsLigne', e.target.checked)} />
            </label>
            <div>
              <label className="text-sm font-medium">Synchronisation automatique</label>
              <select className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.synchro} onChange={(e) => handleProfileField('synchro', e.target.value)}>
                <option value="toutes_les_heures">Toutes les heures</option>
                <option value="a_la_connexion">À la connexion</option>
                <option value="manuelle">Manuelle</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Préférences de la carte</label>
              <div className="grid gap-3 sm:grid-cols-2 mt-2">
                <input type="number" className="rounded-lg border border-eim-border px-3 py-2" value={profileSettings.carte.zoom} onChange={(e) => setSettings((prev) => ({ ...prev, technicien: { ...prev.technicien, carte: { ...prev.technicien.carte, zoom: Number(e.target.value) } } }))} />
                <select className="rounded-lg border border-eim-border px-3 py-2" value={profileSettings.carte.fond} onChange={(e) => setSettings((prev) => ({ ...prev, technicien: { ...prev.technicien, carte: { ...prev.technicien.carte, fond: e.target.value } } }))}>
                  <option value="carte">Carte</option>
                  <option value="satellite">Satellite</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Gestion des photos</label>
              <div className="grid gap-3 sm:grid-cols-2 mt-2">
                <select className="rounded-lg border border-eim-border px-3 py-2" value={profileSettings.photos.qualite} onChange={(e) => setSettings((prev) => ({ ...prev, technicien: { ...prev.technicien, photos: { ...prev.technicien.photos, qualite: e.target.value } } }))}>
                  <option value="haute">Haute</option>
                  <option value="moyenne">Moyenne</option>
                  <option value="basse">Basse</option>
                </select>
                <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
                  <span>Fusion automatique</span>
                  <input type="checkbox" checked={profileSettings.photos.fusionAuto} onChange={(e) => setSettings((prev) => ({ ...prev, technicien: { ...prev.technicien, photos: { ...prev.technicien.photos, fusionAuto: e.target.checked } } }))} />
                </label>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Notifications terrain</label>
              <div className="grid gap-3 sm:grid-cols-3 mt-2">
                <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
                  <span>Sons</span>
                  <input type="checkbox" checked={profileSettings.notificationsTerrain.sons} onChange={(e) => setSettings((prev) => ({ ...prev, technicien: { ...prev.technicien, notificationsTerrain: { ...prev.technicien.notificationsTerrain, sons: e.target.checked } } }))} />
                </label>
                <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
                  <span>Vibrations</span>
                  <input type="checkbox" checked={profileSettings.notificationsTerrain.vibrations} onChange={(e) => setSettings((prev) => ({ ...prev, technicien: { ...prev.technicien, notificationsTerrain: { ...prev.technicien.notificationsTerrain, vibrations: e.target.checked } } }))} />
                </label>
                <select className="rounded-lg border border-eim-border px-3 py-2" value={profileSettings.notificationsTerrain.priorite} onChange={(e) => setSettings((prev) => ({ ...prev, technicien: { ...prev.technicien, notificationsTerrain: { ...prev.technicien.notificationsTerrain, priorite: e.target.value } } }))}>
                  <option value="urgence">Urgence</option>
                  <option value="toutes">Toutes</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Signature numérique</label>
              <select className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.signature.style} onChange={(e) => setSettings((prev) => ({ ...prev, technicien: { ...prev.technicien, signature: { ...prev.technicien.signature, style: e.target.value } } }))}>
                <option value="tactile">Tactile</option>
                <option value="case">Case à cocher</option>
              </select>
              <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3 mt-3">
                <span>Enregistrement automatique</span>
                <input type="checkbox" checked={profileSettings.signature.autoEnregistrement} onChange={(e) => setSettings((prev) => ({ ...prev, technicien: { ...prev.technicien, signature: { ...prev.technicien.signature, autoEnregistrement: e.target.checked } } }))} />
              </label>
            </div>
            <div>
              <label className="text-sm font-medium">Scanner QR</label>
              <div className="rounded-lg border border-eim-border p-3 text-sm">
                <p>Historique des scans :</p>
                <ul className="list-disc pl-5 mt-2">
                  {profileSettings.qrScanner.historique.map((scan, i) => <li key={i}>{scan}</li>)}
                </ul>
              </div>
            </div>
          </div>
        )}

        {profileKey === 'gestionnaire' && (
          <div className="card-eim space-y-4">
            <h3 className="font-semibold">Paramètres Gestionnaire</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium">Délai urgent (h)</label>
                <input type="number" className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.sla.urgent} onChange={(e) => setSettings((prev) => ({ ...prev, gestionnaire: { ...prev.gestionnaire, sla: { ...prev.gestionnaire.sla, urgent: Number(e.target.value) } } }))} />
              </div>
              <div>
                <label className="text-sm font-medium">Délai normal (h)</label>
                <input type="number" className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.sla.normal} onChange={(e) => setSettings((prev) => ({ ...prev, gestionnaire: { ...prev.gestionnaire, sla: { ...prev.gestionnaire.sla, normal: Number(e.target.value) } } }))} />
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="text-sm font-medium">Seuil kWh</label>
                <input type="number" className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.seuilsGlobaux.kwh} onChange={(e) => setSettings((prev) => ({ ...prev, gestionnaire: { ...prev.gestionnaire, seuilsGlobaux: { ...prev.gestionnaire.seuilsGlobaux, kwh: Number(e.target.value) } } }))} />
              </div>
              <div>
                <label className="text-sm font-medium">Seuil m³</label>
                <input type="number" className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.seuilsGlobaux.eau} onChange={(e) => setSettings((prev) => ({ ...prev, gestionnaire: { ...prev.gestionnaire, seuilsGlobaux: { ...prev.gestionnaire.seuilsGlobaux, eau: Number(e.target.value) } } }))} />
              </div>
              <div>
                <label className="text-sm font-medium">Dépassement (%)</label>
                <input type="number" className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.seuilsGlobaux.depassement} onChange={(e) => setSettings((prev) => ({ ...prev, gestionnaire: { ...prev.gestionnaire, seuilsGlobaux: { ...prev.gestionnaire.seuilsGlobaux, depassement: Number(e.target.value) } } }))} />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Gestion des techniciens</label>
              <div className="space-y-3 mt-2">
                {profileSettings.techniciens.map((tech, index) => (
                  <div key={index} className="rounded-lg border border-eim-border p-3">
                    <div className="flex items-center gap-2 mb-2">
                      <input className="flex-1 rounded-lg border border-eim-border px-3 py-2" value={tech.nom} onChange={(e) => {
                        const list = [...profileSettings.techniciens];
                        list[index] = { ...list[index], nom: e.target.value };
                        setSettings((prev) => ({ ...prev, gestionnaire: { ...prev.gestionnaire, techniciens: list } }));
                      }} />
                      <button type="button" className="btn-danger text-xs" onClick={() => setSettings((prev) => ({ ...prev, gestionnaire: { ...prev.gestionnaire, techniciens: prev.gestionnaire.techniciens.filter((_, i) => i !== index) } }))}>Supprimer</button>
                    </div>
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input className="rounded-lg border border-eim-border px-3 py-2" value={tech.competence} onChange={(e) => {
                        const list = [...profileSettings.techniciens];
                        list[index] = { ...list[index], competence: e.target.value };
                        setSettings((prev) => ({ ...prev, gestionnaire: { ...prev.gestionnaire, techniciens: list } }));
                      }} />
                      <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
                        <span>Disponible</span>
                        <input type="checkbox" checked={tech.disponible} onChange={(e) => {
                          const list = [...profileSettings.techniciens];
                          list[index] = { ...list[index], disponible: e.target.checked };
                          setSettings((prev) => ({ ...prev, gestionnaire: { ...prev.gestionnaire, techniciens: list } }));
                        }} />
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
                <span>Zone</span>
                <input type="checkbox" checked={profileSettings.priorisation.zone} onChange={(e) => setSettings((prev) => ({ ...prev, gestionnaire: { ...prev.gestionnaire, priorisation: { ...prev.gestionnaire.priorisation, zone: e.target.checked } } }))} />
              </label>
              <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
                <span>Type d’usager</span>
                <input type="checkbox" checked={profileSettings.priorisation.typeUsager} onChange={(e) => setSettings((prev) => ({ ...prev, gestionnaire: { ...prev.gestionnaire, priorisation: { ...prev.gestionnaire.priorisation, typeUsager: e.target.checked } } }))} />
              </label>
              <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
                <span>Ancienneté</span>
                <input type="checkbox" checked={profileSettings.priorisation.anciennete} onChange={(e) => setSettings((prev) => ({ ...prev, gestionnaire: { ...prev.gestionnaire, priorisation: { ...prev.gestionnaire.priorisation, anciennete: e.target.checked } } }))} />
              </label>
            </div>
            <div>
              <label className="text-sm font-medium">Seuil de blocage PAYG</label>
              <input type="number" className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.payg.seuilBlocage} onChange={(e) => setSettings((prev) => ({ ...prev, gestionnaire: { ...prev.gestionnaire, payg: { ...prev.gestionnaire.payg, seuilBlocage: Number(e.target.value) } } }))} />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium">Format export par défaut</label>
                <select className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.exportParDefaut.format} onChange={(e) => setSettings((prev) => ({ ...prev, gestionnaire: { ...prev.gestionnaire, exportParDefaut: { ...prev.gestionnaire.exportParDefaut, format: e.target.value } } }))}>
                  <option value="csv">CSV</option>
                  <option value="excel">Excel</option>
                </select>
              </div>
              <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
                <span>Anonymisation</span>
                <input type="checkbox" checked={profileSettings.exportParDefaut.anonymisation} onChange={(e) => setSettings((prev) => ({ ...prev, gestionnaire: { ...prev.gestionnaire, exportParDefaut: { ...prev.gestionnaire.exportParDefaut, anonymisation: e.target.checked } } }))} />
              </label>
            </div>
            <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
              <span>Supervision pannes rouges</span>
              <input type="checkbox" checked={profileSettings.supervision.pannesRouges} onChange={(e) => setSettings((prev) => ({ ...prev, gestionnaire: { ...prev.gestionnaire, supervision: { ...prev.gestionnaire.supervision, pannesRouges: e.target.checked } } }))} />
            </label>
          </div>
        )}

        {profileKey === 'autorite' && (
          <div className="card-eim space-y-4">
            <h3 className="font-semibold">Paramètres Autorité</h3>
            <div>
              <label className="text-sm font-medium">Périmètre par défaut</label>
              <select className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.perimetre} onChange={(e) => handleProfileField('perimetre', e.target.value)}>
                <option value="region">Région</option>
                <option value="departement">Département</option>
                <option value="secteur">Secteur</option>
              </select>
            </div>
            <div>
              <label className="text-sm font-medium">Région par défaut</label>
              <select className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.regionDefaut} onChange={(e) => handleProfileField('regionDefaut', e.target.value)}>
                <option value="toutes">Toutes</option>
                <option value="Analamanga">Analamanga</option>
                <option value="Vakinankaratra">Vakinankaratra</option>
                <option value="Itasy">Itasy</option>
                <option value="Bongaindrano">Bongaindrano</option>
                <option value="Diana">Diana</option>
                <option value="Sava">Sava</option>
                <option value="Analanjirofo">Analanjirofo</option>
                <option value="Atsinanana">Atsinanana</option>
                <option value="Amoron'i Mania">Amoron'i Mania</option>
                <option value="Vatovavy Fitovinany">Vatovavy Fitovinany</option>
                <option value="Atsimo Andrefana">Atsimo Andrefana</option>
                <option value="Androy">Androy</option>
                <option value="Menabe">Menabe</option>
                <option value="Sofia">Sofia</option>
                <option value="Boeny">Boeny</option>
                <option value="Betsiboka">Betsiboka</option>
              </select>
            </div>
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="text-sm font-medium">Objectif CO₂ (%)</label>
                <input type="number" className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.objectifs.co2} onChange={(e) => setSettings((prev) => ({ ...prev, autorite: { ...prev.autorite, objectifs: { ...prev.autorite.objectifs, co2: Number(e.target.value) } } }))} />
              </div>
              <div>
                <label className="text-sm font-medium">Économies eau (%)</label>
                <input type="number" className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.objectifs.economiesEau} onChange={(e) => setSettings((prev) => ({ ...prev, autorite: { ...prev.autorite, objectifs: { ...prev.autorite.objectifs, economiesEau: Number(e.target.value) } } }))} />
              </div>
              <div>
                <label className="text-sm font-medium">Taux d’accès (%)</label>
                <input type="number" className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.objectifs.acces} onChange={(e) => setSettings((prev) => ({ ...prev, autorite: { ...prev.autorite, objectifs: { ...prev.autorite.objectifs, acces: Number(e.target.value) } } }))} />
              </div>
            </div>
            <div>
              <label className="text-sm font-medium">Planification des exports</label>
              <div className="grid gap-3 sm:grid-cols-2 mt-2">
                <select className="rounded-lg border border-eim-border px-3 py-2" value={profileSettings.exports.frequence} onChange={(e) => setSettings((prev) => ({ ...prev, autorite: { ...prev.autorite, exports: { ...prev.autorite.exports, frequence: e.target.value } } }))}>
                  <option value="quotidienne">Quotidienne</option>
                  <option value="mensuelle">Mensuelle</option>
                </select>
                <input className="rounded-lg border border-eim-border px-3 py-2" value={profileSettings.exports.destinataires} onChange={(e) => setSettings((prev) => ({ ...prev, autorite: { ...prev.autorite, exports: { ...prev.autorite.exports, destinataires: e.target.value } } }))} placeholder="destinataires@exemple.mg" />
              </div>
            </div>
            <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
              <span>Anonymisation des données</span>
              <input type="checkbox" checked={profileSettings.anonymisation} onChange={(e) => handleProfileField('anonymisation', e.target.checked)} />
            </label>
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
                <span>Accès gestionnaires</span>
                <input type="checkbox" checked={profileSettings.permissions.gestionnaires} onChange={(e) => setSettings((prev) => ({ ...prev, autorite: { ...prev.autorite, permissions: { ...prev.autorite.permissions, gestionnaires: e.target.checked } } }))} />
              </label>
              <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
                <span>Accès techniciens</span>
                <input type="checkbox" checked={profileSettings.permissions.techniciens} onChange={(e) => setSettings((prev) => ({ ...prev, autorite: { ...prev.autorite, permissions: { ...prev.autorite.permissions, techniciens: e.target.checked } } }))} />
              </label>
            </div>
            <div>
              <label className="text-sm font-medium">Marque blanche</label>
              <input className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" placeholder="Logo URL" value={profileSettings.marqueBlanche.logo} onChange={(e) => setSettings((prev) => ({ ...prev, autorite: { ...prev.autorite, marqueBlanche: { ...prev.autorite.marqueBlanche, logo: e.target.value } } }))} />
              <input className="mt-2 w-full rounded-lg border border-eim-border px-3 py-2" placeholder="Nom" value={profileSettings.marqueBlanche.nom} onChange={(e) => setSettings((prev) => ({ ...prev, autorite: { ...prev.autorite, marqueBlanche: { ...prev.autorite.marqueBlanche, nom: e.target.value } } }))} />
              <input className="mt-2 w-full rounded-lg border border-eim-border px-3 py-2" placeholder="Couleurs" value={profileSettings.marqueBlanche.couleurs} onChange={(e) => setSettings((prev) => ({ ...prev, autorite: { ...prev.autorite, marqueBlanche: { ...prev.autorite.marqueBlanche, couleurs: e.target.value } } }))} />
            </div>
            <div>
              <label className="text-sm font-medium">API externe</label>
              <input className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.apiExterne} onChange={(e) => handleProfileField('apiExterne', e.target.value)} placeholder="URL de l'API" />
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-sm font-medium">Seuil alerte régionales (%)</label>
                <input type="number" className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={profileSettings.seuilsRegionaux.coupures} onChange={(e) => setSettings((prev) => ({ ...prev, autorite: { ...prev.autorite, seuilsRegionaux: { ...prev.autorite.seuilsRegionaux, coupures: Number(e.target.value) } } }))} />
              </div>
              <label className="flex items-center justify-between gap-2 rounded-lg border border-eim-border px-4 py-3">
                <span>Mini-réseaux actifs</span>
                <input type="checkbox" checked={profileSettings.miniReseaux.afficher} onChange={(e) => setSettings((prev) => ({ ...prev, autorite: { ...prev.autorite, miniReseaux: { ...prev.autorite.miniReseaux, afficher: e.target.checked } } }))} />
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
