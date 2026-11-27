# Guide complet - EIM Énergie Intelligente Madagascar

## 📋 Récapitulatif de ce qui a été créé

### ✅ Structure du projet complète
- **Backend** : Express.js avec connexion MySQL
- **Web** : React/Vite avec interface par rôle
- **Mobile** : Expo avec mode hors ligne
- **Base de données** : Schema MySQL complet avec 13 tables

### ✅ Fichiers créés pour la base de données

1. **`database/schema.sql`** - Schéma complet avec :
   - 13 tables principales (utilisateurs, mini-réseaux, équipements, etc.)
   - Données d'exemple pour tester
   - Index pour les performances
   - Relations entre tables (Foreign Keys)

2. **`backend/src/config/database.js`** - Configuration MySQL
3. **`backend/.env.example`** - Variables d'environnement
4. **`init-db.bat`** (Windows) - Script pour initialiser la BD
5. **`init-db.sh`** (Linux/Mac) - Script pour initialiser la BD
6. **`DATABASE_SETUP.md`** - Documentation détaillée

## 🚀 Démarrage rapide

### Étape 1 : Initialiser la base de données

**Sur Windows :**
```bash
# Double-cliquer sur init-db.bat
# Ou ouvrir CMD ici et taper :
init-db.bat
```

**Sur Linux/Mac :**
```bash
chmod +x init-db.sh
./init-db.sh
```

### Étape 2 : Configurer l'environnement

Créer `backend/.env` (copier depuis `.env.example`) :
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=votre_mot_de_passe
DB_NAME=eim_projet
PORT=4000
NODE_ENV=development
```

**⚠️ Important** : Remplacer `votre_mot_de_passe` par le mot de passe MySQL réel.

### Étape 3 : Installer les dépendances

```bash
# Depuis la racine du projet
npm install --prefix backend
npm install --prefix web
npm install --prefix mobile
```

### Étape 4 : Lancer les serveurs

Ouvrir 3 terminaux différents :

**Terminal 1 - Backend (API REST)**
```bash
npm run start:backend
# Affichera : "Backend démarré sur http://localhost:4000"
```

**Terminal 2 - Web (React)**
```bash
npm run start:web
# Ouvrira automatiquement http://localhost:5173
```

**Terminal 3 - Mobile (Expo)**
```bash
npm run start:mobile
# Code QR à scanner avec Expo Go
```

## 📊 Tables de la base de données

### 🧑‍💼 Utilisateurs
- **utilisateurs** : Tous les rôles (usager, pme, technicien, gestionnaire, autorite)

### ⚡ Infrastructure énergétique
- **mini_reseaux** : Mini-réseaux solaires gérés par région
- **equipements** : Compteurs, panneaux, batteries, onduleurs, etc.
- **supervisions** : Données temps réel (production, consommation, état)

### 💳 Gestion commerciale
- **forfaits** : Forfaits énergétiques par mini-réseau
- **abonnements** : Abonnements des usagers avec solde crédit
- **transactions** : Historique des paiements (Mvola, Airtel, etc.)
- **consommations** : Historique de consommation détaillée

### 🔧 Maintenance terrain
- **interventions** : Ordres de mission des techniciens (scan QR, observations)
- **alertes** : Alertes (panne, batterie faible, surconsommation, etc.)

### 📈 Rapports nationaux
- **rapports_nationaux** : Statistiques pour les autorités par région/mois
- **audit_logs** : Traçabilité de toutes les actions système

## 🎯 Fonctionnalités par rôle

### Usager simple / PME
```
Tableau de bord :
- Solde crédit actuel
- Consommation du jour
- Forfait actif
```
Actions : Recharger crédit, changer forfait

### Technicien
```
Tableau de bord :
- Interventions en cours
- Équipements critiques
- Dernière synchronisation
```
Actions : Scanner QR code, enregistrer intervention hors ligne

### Gestionnaire
```
Tableau de bord :
- Production totale du réseau
- État des batteries
- Nombre d'abonnés actifs
```
Actions : Voir alertes, gérer abonnés, superviser mini-réseau

### Autorité
```
Tableau de bord :
- Taux d'accès national
- Objectif 2035 (suivi)
- Mini-réseaux déployés
```
Actions : Exporter données, voir plan régional, génerer rapports

## 🔌 Intégrations possibles

Le système est prêt pour intégrer :
- APIs mobile money : Mvola, Airtel Money, Orange Money
- APIs de géolocalisation : Google Maps, OpenStreetMap
- Système d'authentification : JWT, OAuth
- Synchronisation hors ligne complète : IndexedDB

## 📝 Données d'exemple incluses

Pour tester le système, le fichier SQL inclut :
- **5 utilisateurs** : Un de chaque rôle (nom, email, téléphone)
- **2 mini-réseaux** : Antananarivo-Nord et Analamanga-Est
- **4 forfaits** : Éclairage, Eau, Pack complet, PME Pro
- **4 équipements** : Compteurs, batterie, panneaux solaires
- **2 mini-réseaux supervisés** : Avec données de production/consommation
- **Interventions & Alertes** : Pour tester le dashboard technicien

## ⚙️ Configuration avancée

### Changer la base de données
Modifier dans `backend/.env` :
```env
DB_HOST=serveur.com          # Pour base distante
DB_USER=utilisateur_special
DB_PASSWORD=mot_passe_fort
DB_NAME=ma_base_personnalisee
```

### Déboguer les requêtes SQL
Dans les fichiers modèles (`backend/src/models/*.js`) :
```javascript
console.log('Requête SQL:', requete);
console.log('Résultat:', resultat);
```

### Ajouter une nouvelle table
1. Créer la table dans `database/schema.sql`
2. Créer le modèle correspondant dans `backend/src/models/`
3. Créer le contrôleur dans `backend/src/controllers/`
4. Ajouter la route dans `backend/src/routes/api.js`

## 🐛 Dépannage

### "Connexion refusée" ou "Cannot connect to MySQL"
```bash
# Vérifier que MySQL est en cours d'exécution
mysql -u root -p

# Vérifier les identifiants dans backend/.env
```

### "Table 'utilisateurs' doesn't exist"
```bash
# Réinitialiser la base de données
init-db.bat  # Windows
./init-db.sh # Linux/Mac

# Ou manuellement
mysql -u root -p < database/schema.sql
```

### "Access denied for user"
```bash
# Vérifier le mot de passe MySQL
# Vérifier que l'utilisateur a les permissions
mysql -u root -p eim_projet
```

## 📚 Documentation

- [DATABASE_SETUP.md](DATABASE_SETUP.md) - Configuration détaillée
- [backend/README.md](backend/README.md) - Documentation backend (à créer)
- [web/README.md](web/README.md) - Documentation web (à créer)

## 🎓 Pour les étudiants L2

**Objectifs pédagogiques couverts :**
- ✅ Structure MVC (Model-View-Controller)
- ✅ API REST avec Express
- ✅ Base de données relationnelle (MySQL)
- ✅ Frontend React avec composants
- ✅ Application mobile React Native (Expo)
- ✅ Mode hors ligne (AsyncStorage)
- ✅ Gestion des erreurs et logs

**À explorer ensuite :**
- Authentification JWT
- Tests unitaires (Jest)
- Intégration continue (CI/CD)
- Déploiement sur serveur

---

**Créé pour le projet transversal L2 - EIM Madagascar** 🇲🇬
