-- =====================================================================
-- Base de données EIM (Energie Intelligente Madagascar)
-- =====================================================================

-- Créer la base de données (au cas où)
CREATE DATABASE IF NOT EXISTS eim_projet;
USE eim_projet;

-- =====================================================================
-- TABLE UTILISATEURS
-- =====================================================================
DROP TABLE IF EXISTS utilisateurs;
CREATE TABLE utilisateurs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nom VARCHAR(100) NOT NULL,
    prenom VARCHAR(100) NOT NULL,
    telephone VARCHAR(30) UNIQUE,
    email VARCHAR(100) UNIQUE,
    mot_de_passe VARCHAR(255) NOT NULL,
    role ENUM('usager', 'pme', 'gestionnaire', 'technicien', 'autorite') NOT NULL,
    identifiant_national VARCHAR(100) UNIQUE,
    adresse TEXT,
    localite VARCHAR(100),
    region VARCHAR(100),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_role (role),
    INDEX idx_email (email)
);

-- =====================================================================
-- TABLE MINI-RESEAUX
-- =====================================================================
DROP TABLE IF EXISTS mini_reseaux;
CREATE TABLE mini_reseaux (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nom VARCHAR(100) NOT NULL,
    localite VARCHAR(100) NOT NULL,
    region VARCHAR(100) NOT NULL,
    gestionnaire_id INT NOT NULL,
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    capacite_production DECIMAL(10,2) COMMENT 'En kWh',
    capacite_batterie DECIMAL(10,2) COMMENT 'En kWh',
    statut ENUM('actif', 'en_construction', 'en_maintenance', 'inactif') DEFAULT 'actif',
    date_mise_en_service DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (gestionnaire_id) REFERENCES utilisateurs(id),
    INDEX idx_region (region),
    INDEX idx_gestionnaire (gestionnaire_id)
);

-- =====================================================================
-- TABLE FORFAITS
-- =====================================================================
DROP TABLE IF EXISTS forfaits;
CREATE TABLE forfaits (
    id INT PRIMARY KEY AUTO_INCREMENT,
    mini_reseau_id INT,
    nom VARCHAR(100) NOT NULL,
    type_service ENUM('eau', 'electricite', 'eau_electricite') NOT NULL,
    prix DECIMAL(10,2) NOT NULL,
    quantite DECIMAL(10,2) NOT NULL,
    unite VARCHAR(20) NOT NULL,
    description TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (mini_reseau_id) REFERENCES mini_reseaux(id),
    INDEX idx_type_service (type_service)
);

-- =====================================================================
-- TABLE ABONNEMENTS
-- =====================================================================
DROP TABLE IF EXISTS abonnements;
CREATE TABLE abonnements (
    id INT PRIMARY KEY AUTO_INCREMENT,
    utilisateur_id INT NOT NULL,
    forfait_id INT NOT NULL,
    mini_reseau_id INT,
    solde_credit DECIMAL(10,2) DEFAULT 0,
    statut ENUM('actif', 'suspendu', 'resilie') DEFAULT 'actif',
    date_debut DATE,
    date_fin DATE,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id),
    FOREIGN KEY (forfait_id) REFERENCES forfaits(id),
    FOREIGN KEY (mini_reseau_id) REFERENCES mini_reseaux(id),
    INDEX idx_utilisateur (utilisateur_id),
    INDEX idx_statut (statut)
);

-- =====================================================================
-- TABLE EQUIPEMENTS
-- =====================================================================
DROP TABLE IF EXISTS equipements;
CREATE TABLE equipements (
    id INT PRIMARY KEY AUTO_INCREMENT,
    mini_reseau_id INT,
    nom VARCHAR(100) NOT NULL,
    type ENUM('compteur_electricite', 'compteur_eau', 'kit_solaire', 'pompe', 'forage', 'batterie', 'panneau_solaire', 'onduleur', 'regulateur') NOT NULL,
    qr_code VARCHAR(100) UNIQUE,
    statut ENUM('actif', 'en_panne', 'maintenance', 'inactif') DEFAULT 'actif',
    latitude DECIMAL(10,8),
    longitude DECIMAL(11,8),
    date_installation DATE,
    date_derniere_maintenance DATE,
    responsable_id INT COMMENT 'Technicien responsable',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (mini_reseau_id) REFERENCES mini_reseaux(id),
    FOREIGN KEY (responsable_id) REFERENCES utilisateurs(id),
    INDEX idx_type (type),
    INDEX idx_statut (statut)
);

-- =====================================================================
-- TABLE TRANSACTIONS
-- =====================================================================
DROP TABLE IF EXISTS transactions;
CREATE TABLE transactions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    utilisateur_id INT NOT NULL,
    abonnement_id INT,
    type_service ENUM('eau', 'electricite') NOT NULL,
    montant DECIMAL(10,2) NOT NULL,
    quantite_credit DECIMAL(10,2) NOT NULL,
    mode_paiement ENUM('mvola', 'airtel_money', 'orange_money', 'visa', 'comptant') NOT NULL,
    reference_transaction VARCHAR(100) UNIQUE,
    statut ENUM('en_attente', 'validee', 'echouee') DEFAULT 'en_attente',
    date_transaction TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id),
    FOREIGN KEY (abonnement_id) REFERENCES abonnements(id),
    INDEX idx_utilisateur (utilisateur_id),
    INDEX idx_date (date_transaction),
    INDEX idx_statut (statut)
);

-- =====================================================================
-- TABLE CONSOMMATIONS
-- =====================================================================
DROP TABLE IF EXISTS consommations;
CREATE TABLE consommations (
    id INT PRIMARY KEY AUTO_INCREMENT,
    utilisateur_id INT NOT NULL,
    equipement_id INT NOT NULL,
    type_service ENUM('eau', 'electricite') NOT NULL,
    quantite DECIMAL(10,2) NOT NULL,
    unite VARCHAR(20) NOT NULL,
    cout DECIMAL(10,2),
    date_consommation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id),
    FOREIGN KEY (equipement_id) REFERENCES equipements(id),
    INDEX idx_utilisateur (utilisateur_id),
    INDEX idx_date (date_consommation)
);

-- =====================================================================
-- TABLE INTERVENTIONS (Pour les techniciens)
-- =====================================================================
DROP TABLE IF EXISTS interventions;
CREATE TABLE interventions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    equipement_id INT NOT NULL,
    technicien_id INT,
    mini_reseau_id INT,
    description TEXT NOT NULL,
    statut ENUM('nouvelle', 'en_cours', 'terminee', 'annulee') DEFAULT 'nouvelle',
    type_intervention ENUM('maintenance_preventive', 'reparation', 'remplacement', 'inspection') NOT NULL,
    pieces_changees TEXT,
    observations TEXT,
    photo VARCHAR(255),
    duree_intervention INT COMMENT 'En minutes',
    date_creation TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_intervention DATETIME,
    date_completion DATETIME,
    FOREIGN KEY (equipement_id) REFERENCES equipements(id),
    FOREIGN KEY (technicien_id) REFERENCES utilisateurs(id),
    FOREIGN KEY (mini_reseau_id) REFERENCES mini_reseaux(id),
    INDEX idx_statut (statut),
    INDEX idx_technicien (technicien_id)
);

-- =====================================================================
-- TABLE ALERTES
-- =====================================================================
DROP TABLE IF EXISTS alertes;
CREATE TABLE alertes (
    id INT PRIMARY KEY AUTO_INCREMENT,
    equipement_id INT,
    mini_reseau_id INT,
    type_alerte ENUM('panne', 'batterie_faible', 'niveau_eau_bas', 'qualite_eau_anormale', 'surconsommation', 'surcharge_reseau', 'deconnexion') NOT NULL,
    message TEXT NOT NULL,
    niveau ENUM('faible', 'moyen', 'critique') DEFAULT 'moyen',
    statut ENUM('non_lue', 'traitee', 'ignoree') DEFAULT 'non_lue',
    date_alerte TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    date_resolution DATETIME,
    FOREIGN KEY (equipement_id) REFERENCES equipements(id),
    FOREIGN KEY (mini_reseau_id) REFERENCES mini_reseaux(id),
    INDEX idx_statut (statut),
    INDEX idx_niveau (niveau),
    INDEX idx_date (date_alerte)
);

-- =====================================================================
-- TABLE SUPERVISION (Pour les gestionnaires)
-- =====================================================================
DROP TABLE IF EXISTS supervisions;
CREATE TABLE supervisions (
    id INT PRIMARY KEY AUTO_INCREMENT,
    mini_reseau_id INT NOT NULL,
    production_electricite DECIMAL(10,2) COMMENT 'En kWh',
    production_eau DECIMAL(10,2) COMMENT 'En litres',
    consommation_electricite DECIMAL(10,2) COMMENT 'En kWh',
    consommation_eau DECIMAL(10,2) COMMENT 'En litres',
    charge_batterie DECIMAL(5,2) COMMENT 'En %',
    niveau_reservoirs DECIMAL(10,2) COMMENT 'En %',
    nombre_abonnes_actifs INT,
    statut_global ENUM('normal', 'alerte', 'critique') DEFAULT 'normal',
    date_supervision TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (mini_reseau_id) REFERENCES mini_reseaux(id),
    INDEX idx_date (date_supervision)
);

-- =====================================================================
-- TABLE RAPPORTS NATIONAUX (Pour les autorités)
-- =====================================================================
DROP TABLE IF EXISTS rapports_nationaux;
CREATE TABLE rapports_nationaux (
    id INT PRIMARY KEY AUTO_INCREMENT,
    region VARCHAR(100),
    taux_acces DECIMAL(5,2) COMMENT 'En %',
    population_desservie INT,
    population_cible INT,
    mini_reseaux_actifs INT,
    production_mensuelle DECIMAL(15,2) COMMENT 'En kWh',
    consommation_mensuelle DECIMAL(15,2) COMMENT 'En kWh',
    fiabilite DECIMAL(5,2) COMMENT 'En %',
    satisfaction_usagers DECIMAL(5,2) COMMENT 'En %',
    cost_moyen_kwh DECIMAL(10,2),
    mois_annee VARCHAR(7) COMMENT 'Format YYYY-MM',
    date_rapport TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_region (region),
    INDEX idx_mois (mois_annee)
);

-- =====================================================================
-- TABLE AUDIT LOGS (Pour la traçabilité)
-- =====================================================================
DROP TABLE IF EXISTS audit_logs;
CREATE TABLE audit_logs (
    id INT PRIMARY KEY AUTO_INCREMENT,
    utilisateur_id INT,
    action VARCHAR(100) NOT NULL,
    table_name VARCHAR(50),
    record_id INT,
    ancien_valeur TEXT,
    nouveau_valeur TEXT,
    ip_adresse VARCHAR(45),
    date_action TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (utilisateur_id) REFERENCES utilisateurs(id),
    INDEX idx_date (date_action),
    INDEX idx_table (table_name)
);

-- =====================================================================
-- Données d'exemple
-- =====================================================================

-- Utilisateurs exemple
INSERT INTO utilisateurs (nom, prenom, email, telephone, mot_de_passe, role, identifiant_national, adresse, localite, region)
VALUES 
('Rakoto', 'Jean', 'jean.rakoto@example.com', '+261320000001', 'hashed_password_1', 'usager', 'ID001', 'Rue 1, Analamanga', 'Antananarivo', 'Analamanga'),
('Ratsimba', 'Marie', 'marie.ratsimba@example.com', '+261320000002', 'hashed_password_2', 'pme', 'ID002', 'Rue 2, Analakely', 'Antananarivo', 'Analamanga'),
('Randriamampoinimerina', 'Pierre', 'pierre.tech@example.com', '+261320000003', 'hashed_password_3', 'technicien', 'ID003', 'Centre technique', 'Antananarivo', 'Analamanga'),
('Ravato', 'Sophie', 'sophie.gestion@example.com', '+261320000004', 'hashed_password_4', 'gestionnaire', 'ID004', 'Bureau de gestion', 'Antananarivo', 'Analamanga'),
('Rajaonarison', 'Michel', 'michel.autorite@example.com', '+261320000005', 'hashed_password_5', 'autorite', 'ID005', 'Ministère de l\'Énergie', 'Antananarivo', 'Analamanga');

-- Mini-réseaux
INSERT INTO mini_reseaux (nom, localite, region, gestionnaire_id, latitude, longitude, capacite_production, capacite_batterie, statut, date_mise_en_service)
VALUES 
('Mini-réseau Antananarivo-Nord', 'Andohatapenaka', 'Analamanga', 4, -18.8792, 47.5079, 50.00, 200.00, 'actif', '2024-01-15'),
('Mini-réseau Analamanga-Est', 'Mangarano', 'Analamanga', 4, -18.9333, 47.5833, 75.50, 300.00, 'actif', '2024-03-20');

-- Forfaits
INSERT INTO forfaits (mini_reseau_id, nom, type_service, prix, quantite, unite, description, is_active)
VALUES 
(1, 'Éclairage Basic', 'electricite', 5000, 10, 'kWh', 'Forfait éclairage pour ménage', TRUE),
(1, 'Pack Eau Potable', 'eau', 3000, 100, 'litres', 'Eau potable quotidienne', TRUE),
(1, 'Pack Complet', 'eau_electricite', 7500, 10, 'kWh + 100 litres', 'Énergie et eau', TRUE),
(2, 'PME Pro', 'electricite', 15000, 50, 'kWh', 'Forfait pour petite entreprise', TRUE);

-- Abonnements
INSERT INTO abonnements (utilisateur_id, forfait_id, mini_reseau_id, solde_credit, statut, date_debut)
VALUES 
(1, 1, 1, 25000, 'actif', '2024-06-01'),
(2, 4, 2, 50000, 'actif', '2024-06-01'),
(1, 3, 1, 15000, 'actif', '2024-06-01');

-- Équipements
INSERT INTO equipements (mini_reseau_id, nom, type, qr_code, statut, latitude, longitude, date_installation, responsable_id)
VALUES 
(1, 'Compteur Usager 001', 'compteur_electricite', 'QR001', 'actif', -18.8792, 47.5079, '2024-01-15', 3),
(1, 'Batterie Principale', 'batterie', 'QR002', 'actif', -18.8792, 47.5078, '2024-01-15', 3),
(1, 'Panneau Solaire A', 'panneau_solaire', 'QR003', 'actif', -18.8793, 47.5080, '2024-01-15', 3),
(2, 'Compteur Usager 101', 'compteur_electricite', 'QR101', 'actif', -18.9333, 47.5833, '2024-03-20', 3);

-- Transactions exemple
INSERT INTO transactions (utilisateur_id, abonnement_id, type_service, montant, quantite_credit, mode_paiement, reference_transaction, statut)
VALUES 
(1, 1, 'electricite', 10000, 20, 'mvola', 'TXN001', 'validee'),
(2, 2, 'electricite', 30000, 100, 'airtel_money', 'TXN002', 'validee'),
(1, 3, 'eau_electricite', 15000, 50, 'orange_money', 'TXN003', 'en_attente');

-- Interventions
INSERT INTO interventions (equipement_id, technicien_id, mini_reseau_id, description, statut, type_intervention, observations, date_intervention)
VALUES 
(1, 3, 1, 'Inspection mensuelle du compteur', 'terminee', 'inspection', 'Compteur en bon état', '2024-05-30 10:30:00'),
(2, 3, 1, 'Vérification charge batterie', 'en_cours', 'maintenance_preventive', 'Charge à 85%', '2024-06-01 08:00:00');

-- Alertes
INSERT INTO alertes (equipement_id, mini_reseau_id, type_alerte, message, niveau, statut)
VALUES 
(2, 1, 'batterie_faible', 'Batterie à 20% de capacité', 'moyen', 'non_lue'),
(1, 1, 'surconsommation', 'Consommation anormalement élevée', 'faible', 'traitee');

-- Supervision
INSERT INTO supervisions (mini_reseau_id, production_electricite, consommation_electricite, charge_batterie, nombre_abonnes_actifs, statut_global)
VALUES 
(1, 120.50, 95.30, 85.00, 45, 'normal'),
(2, 180.75, 140.20, 78.50, 62, 'normal');

-- Index supplémentaires pour performance
CREATE INDEX idx_utilisateurs_role ON utilisateurs(role);
CREATE INDEX idx_abonnements_user_status ON abonnements(utilisateur_id, statut);
CREATE INDEX idx_consommations_date ON consommations(date_consommation DESC);
CREATE INDEX idx_transactions_date ON transactions(date_transaction DESC);
