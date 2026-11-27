# Projet EIM - Energie Intelligente Madagascar

Ce projet contient :
- un backend Express simple (`backend/`)
- une application web React/Vite (`web/`)
- une application mobile Expo (`mobile/`)

Chaque interface propose une sélection temporaire des 5 rôles décrits dans le cahier des charges :
- Usager simple
- Usager PME
- Technicien de maintenance
- Gestionnaire du système
- Autorité

## Installation

Depuis la racine du projet :

```bash
npm install
```

Ensuite, installez les dépendances dans chaque dossier si nécessaire :

```bash
npm install --prefix backend
npm install --prefix web
npm install --prefix mobile
```

## Lancement

- Backend : `npm run start:backend`
- Web : `npm run start:web`
- Mobile : `npm run start:mobile`

## Notes

- La version mobile inclut une saisie hors ligne simple via stockage local.
- La logique est volontairement simple et organisée selon un modèle MVC dans le backend.
- La base de données n’est pas encore intégrée ; le projet utilise des données fictives dans `backend/src/models`.
