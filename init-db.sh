#!/bin/bash

# Script d'initialisation de la base de données EIM
# Exécute le fichier schema.sql pour créer toutes les tables

echo "Initialisation de la base de données EIM..."
echo "=========================================="

# Demander le mot de passe MySQL
read -sp "Entrez le mot de passe MySQL (root) : " MYSQL_PASSWORD
echo ""

# Exécuter le fichier SQL
mysql -u root -p"$MYSQL_PASSWORD" < database/schema.sql

if [ $? -eq 0 ]; then
    echo "✓ Base de données initialisée avec succès!"
    echo "La base 'eim_projet' a été créée avec toutes les tables."
else
    echo "✗ Erreur lors de l'initialisation de la base de données."
    exit 1
fi

echo "=========================================="
echo "Initialisation terminée."
