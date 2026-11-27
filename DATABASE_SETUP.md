# Configuration base de données EIM

## Prérequis
- MySQL Server installé et fonctionnement
- Base de données `eim_projet` créée

## Structure des dossiers
```
eim_projet/
├── backend/
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js          # Configuration MySQL
│   │   ├── controllers/
│   │   ├── models/
│   │   │   ├── dashboardModel_new.js   # Modèle avec requêtes BD
│   │   │   └── userModel.js
│   │   └── server.js
│   ├── .env.example                 # Variables d'environnement
│   └── package.json
├── database/
│   └── schema.sql                   # Schéma complet des tables
├── init-db.bat                      # Script Windows d'initialisation
├── init-db.sh                       # Script Linux/Mac d'initialisation
└── README.md
```

## Étapes d'initialisation

### 1. Configuration MySQL

```sql
-- Vérifier que MySQL est en cours d'exécution
mysql -u root -p
```

### 2. Initialiser la base de données

#### Sous Windows
```bash
# Double-cliquer sur init-db.bat
# Ou en ligne de commande :
init-db.bat
```

#### Sous Linux/Mac
```bash
chmod +x init-db.sh
./init-db.sh
```

#### Manuel
```bash
mysql -u root -p < database/schema.sql
```

### 3. Configurer l'environnement

Créer un fichier `.env` dans le dossier `backend/` :
```env
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=votre_mot_de_passe
DB_NAME=eim_projet
PORT=4000
NODE_ENV=development
```

### 4. Installer les dépendances

```bash
npm install --prefix backend
npm install --prefix web
npm install --prefix mobile
```

### 5. Démarrer le projet

**Terminal 1 - Backend (sur le port 4000)**
```bash
npm run start:backend
```

**Terminal 2 - Web (sur le port 5173)**
```bash
npm run start:web
```

**Terminal 3 - Mobile (Expo)**
```bash
npm run start:mobile
```

## Tables créées

### Utilisateurs
- `utilisateurs` - Tous les utilisateurs (rôles : usager, pme, technicien, gestionnaire, autorite)

### Infrastructure énergétique
- `mini_reseaux` - Mini-réseaux gérés
- `equipements` - Compteurs, panneaux solaires, batteries, etc.
- `supervisions` - Données de supervision en temps réel

### Gestion commerciale
- `forfaits` - Forfaits énergétiques disponibles
- `abonnements` - Abonnements des usagers
- `transactions` - Historique des paiements
- `consommations` - Historique de consommation

### Maintenance terrain
- `interventions` - Ordres de mission des techniciens
- `alertes` - Alertes du système

### Rapports nationaux
- `rapports_nationaux` - Statistiques pour les autorités
- `audit_logs` - Traçabilité de toutes les actions

## Données d'exemple

Le fichier `schema.sql` inclut des données d'exemple pour tester :
- 5 utilisateurs (1 de chaque rôle)
- 2 mini-réseaux
- 4 forfaits
- Équipements et interventions

## Connexion à la base de données (Backend)

Le backend utilise un pool de connexions MySQL pour :
- Récupérer les données dynamiques des tableaux de bord
- Enregistrer les transactions et interventions
- Générer les rapports nationaux

Les modèles `dashboardModel_new.js` et `userModel.js` font les requêtes SQL automatiquement.

## Dépannage

### Erreur "Connexion refusée"
- Vérifier que MySQL est en cours d'exécution
- Vérifier les identifiants dans `.env`

### Erreur "Table non trouvée"
- Exécuter `init-db.bat` pour initialiser les tables
- Ou exécuter manuellement `mysql -u root -p < database/schema.sql`

### Erreur "Accès refusé"
- Vérifier le mot de passe MySQL
- Vérifier les permissions de l'utilisateur MySQL

## Améliorations futures

- [ ] Intégrer l'authentification avec hash de mot de passe
- [ ] Ajouter les APIs de paiement mobile money (Mvola, Airtel Money, etc.)
- [ ] Intégrer les APIs de géolocalisation pour les maps
- [ ] Créer des rapports PDF pour les autorités
- [ ] Implémenter la synchronisation hors ligne pour l'app mobile
