# Comptes de Test - EIM Energy

## 📋 Comptes de Test pour les 5 Profils

Voici les identifiants pour tester l'application avec chacun des 5 profils disponibles. Tous utilisent le même mot de passe pour simplifier les tests.

---

### 1. 👤 USAGER SIMPLE
**Profil**: Usager simple (ménage)
- **Email**: `test.usager@eim.test`
- **Mot de passe**: `Test@12345`
- **Numéro d'identité**: `123456789012`
- **Téléphone**: `032 12 345 678`
- **Rôle**: `usager`

**Cas d'usage**: Visualiser consommation personnelle, payer forfait, gérer abonnement simple.

---

### 2. 🏢 USAGER PME
**Profil**: Usager PME (petite/moyenne entreprise)
- **Email**: `test.pme@eim.test`
- **Mot de passe**: `Test@12345`
- **Numéro d'identité**: `123456789013`
- **Téléphone**: `032 12 345 679`
- **Rôle**: `pme`

**Cas d'usage**: Gérer plusieurs zones/compteurs, consommation complexe, forfaits multi-sites.

---

### 3. 🔧 TECHNICIEN
**Profil**: Technicien de maintenance
- **Email**: `test.technicien@eim.test`
- **Mot de passe**: `Test@12345`
- **Numéro d'identité**: `123456789014`
- **Téléphone**: `032 12 345 680`
- **Rôle**: `technicien`

**Cas d'usage**: Intervenir sur pannes, inspections d'équipement, rapports de maintenance.

---

### 4. 👨‍💼 GESTIONNAIRE
**Profil**: Gestionnaire du système
- **Email**: `test.gestionnaire@eim.test`
- **Mot de passe**: `Test@12345`
- **Numéro d'identité**: `123456789015`
- **Téléphone**: `032 12 345 681`
- **Rôle**: `gestionnaire`

**Cas d'usage**: Superviser mini-réseaux, alertes, pannes, abonnés, PAYG.

---

### 5. 🏛️ AUTORITÉ
**Profil**: Autorité / Gouvernance
- **Email**: `test.autorite@eim.test`
- **Mot de passe**: `Test@12345`
- **Numéro d'identité**: `123456789016`
- **Téléphone**: `032 12 345 682`
- **Rôle**: `autorite`

**Cas d'usage**: Rapports d'impact, exports données, gouvernance, statistiques régionales.

---

## 🚀 Comment tester

### Via l'application web

1. Ouvrir l'application sur `http://localhost:5173`
2. Cliquer sur "Inscription" ou "Connexion"
3. Utiliser les identifiants ci-dessus
4. Changer le profil via les boutons en haut si authentifié

### Pour créer les comptes (API)

**Requête POST** vers `http://localhost:4000/api/auth/inscrire`

```json
{
  "nom": "Test",
  "prenom": "Usager",
  "email": "test.usager@eim.test",
  "telephone": "032 12 345 678",
  "identifiant_national": "123456789012",
  "role": "usager",
  "password": "Test@12345"
}
```

Répétez pour chaque profil en changeant:
- `email`
- `prenom` (ou `nom`)
- `identifiant_national` (unique, 12 chiffres)
- `role` (`usager`, `pme`, `gestionnaire`, `technicien`, `autorite`)

---

## ⚠️ Notes importantes

- ✅ Tous les comptes utilisent le **même mot de passe** (`Test@12345`) pour simplifier les tests
- ✅ Les numéros de téléphone commencent par `032` (format Madagascar)
- ✅ Les numéros d'identité sont en séquence (123456789012 à 123456789016)
- ✅ Chaque profil accède à des pages différentes basées sur son rôle
- ⚠️ Ne pas utiliser ces identifiants en **production** - générer des mots de passe forts
- ⚠️ Si la connexion échoue, vérifier que le **backend est actif** (`npm run dev` dans `backend/`)

---

## 🔄 Changement de profil

Quand authentifié (sauf pour le profil utilisé pour la connexion) :
1. Cliquer sur le profil en haut à droite
2. Voir les boutons de changement de profil
3. Note: Le rôle réel reste celui du compte connecté - le changement de profil est pour tester différentes interfaces

---

## 🛠️ Dépannage

### Erreur "Network error" lors de la connexion
- Vérifier que le backend est lancé: `http://localhost:4000`
- Vérifier que le proxy Vite est configuré dans `web/vite.config.js`

### Comptes déjà existants
- Les anciens comptes de test sont supprimés lors de l'exécution de `test_accounts.sql`

### Besoin de réinitialiser les données
- Exécuter `npm run dev` dans le backend réinitialise la base de données à chaque redémarrage (si la BDD est vide)
