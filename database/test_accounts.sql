-- =====================================================================
-- Comptes de test EIM
-- =====================================================================
-- Importants: Ces mots de passe sont en clair pour les tests.
-- En production, assurez-vous d'utiliser des mots de passe correctement hashés.
-- Pour que ces mots de passe fonctionnent, exécutez d'abord l'endpoint 
-- POST /api/auth/inscrire avec les identifiants ci-dessous.

USE eim_projet;

-- Supprimer les anciens comptes de test s'ils existent
DELETE FROM utilisateurs WHERE email IN (
  'test.usager@eim.test',
  'test.pme@eim.test',
  'test.gestionnaire@eim.test',
  'test.technicien@eim.test',
  'test.autorite@eim.test'
);

-- Insérer les comptes de test
-- IMPORTANT: Ces mots de passe doivent être hashés avant insertion en production.
-- Pour les tests, vous pouvez vous inscrire via l'API POST /api/auth/inscrire

-- Compte de test n'existe pas encore - utiliser l'API pour s'inscrire:
-- 
-- 1. USAGER SIMPLE
--    Email: test.usager@eim.test
--    Mot de passe: Test@12345
--    Numéro d'identité: 123456789012
--    Téléphone: 032 12 345 678
--
-- 2. USAGER PME
--    Email: test.pme@eim.test
--    Mot de passe: Test@12345
--    Numéro d'identité: 123456789013
--    Téléphone: 032 12 345 679
--
-- 3. TECHNICIEN
--    Email: test.technicien@eim.test
--    Mot de passe: Test@12345
--    Numéro d'identité: 123456789014
--    Téléphone: 032 12 345 680
--
-- 4. GESTIONNAIRE
--    Email: test.gestionnaire@eim.test
--    Mot de passe: Test@12345
--    Numéro d'identité: 123456789015
--    Téléphone: 032 12 345 681
--
-- 5. AUTORITÉ
--    Email: test.autorite@eim.test
--    Mot de passe: Test@12345
--    Numéro d'identité: 123456789016
--    Téléphone: 032 12 345 682
