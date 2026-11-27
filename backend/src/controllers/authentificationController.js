const crypto = require('crypto');
let bcrypt = null;
let jwt = null;
try {
  bcrypt = require('bcryptjs');
} catch (err) {
  console.warn('bcryptjs non installé, fallback vers crypto natif.');
}
try {
  jwt = require('jsonwebtoken');
} catch (err) {
  console.warn('jsonwebtoken non installé, fallback vers JWT interne.');
}
const utilisateurModel = require('../models/utilisateurModel');

const ALLOWED_ROLES = ['usager', 'pme', 'gestionnaire', 'technicien', 'autorite'];
const ROLE_NORMALIZATION = {
  utilisateur: 'usager',
  user: 'usager',
  admin: 'gestionnaire'
};

const JWT_SECRET = process.env.JWT_SECRET || 'secret-jwt-eim';

const base64UrlEncode = (value) =>
  Buffer.from(value)
    .toString('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');

const base64UrlDecode = (value) =>
  Buffer.from(value.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();

const signJwt = (payload, secret, expiresIn) => {
  const header = base64UrlEncode(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = { ...payload };
  if (expiresIn) {
    const seconds = typeof expiresIn === 'string' && expiresIn.endsWith('h')
      ? Number(expiresIn.replace('h', '')) * 3600
      : Number(expiresIn);
    body.exp = Math.floor(Date.now() / 1000) + seconds;
  }
  const payloadBase = base64UrlEncode(JSON.stringify(body));
  const signature = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${payloadBase}`)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  return `${header}.${payloadBase}.${signature}`;
};

const verifyJwt = (token, secret) => {
  const parts = token.split('.');
  if (parts.length !== 3) throw new Error('Token invalide');
  const [header, payload, signature] = parts;
  const expectedSignature = crypto
    .createHmac('sha256', secret)
    .update(`${header}.${payload}`)
    .digest('base64')
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
  if (expectedSignature !== signature) throw new Error('Signature invalide');
  const decoded = JSON.parse(base64UrlDecode(payload));
  if (decoded.exp && decoded.exp < Math.floor(Date.now() / 1000)) {
    throw new Error('Token expiré');
  }
  return decoded;
};

const hashPassword = async (password) => {
  if (bcrypt) {
    return bcrypt.hash(password, 10);
  }
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return `pbkdf2$${salt}$${derived}`;
};

const comparePassword = async (password, storedHash) => {
  if (bcrypt) {
    return bcrypt.compare(password, storedHash);
  }
  if (!storedHash.startsWith('pbkdf2$')) {
    return false;
  }
  const [, salt, hash] = storedHash.split('$');
  const derived = crypto.pbkdf2Sync(password, salt, 100000, 64, 'sha512').toString('hex');
  return derived === hash;
};

const createToken = (payload, expiresIn) => {
  if (jwt) {
    return jwt.sign(payload, JWT_SECRET, { expiresIn });
  }
  return signJwt(payload, JWT_SECRET, expiresIn);
};

const verifyToken = (token) => {
  if (jwt) {
    return jwt.verify(token, JWT_SECRET);
  }
  return verifyJwt(token, JWT_SECRET);
};

const normalizeRole = (role) => {
  if (!role) return 'usager';
  const normalized = ROLE_NORMALIZATION[role.toLowerCase()] || role.toLowerCase();
  return ALLOWED_ROLES.includes(normalized) ? normalized : 'usager';
};

exports.inscrire = async (req, res) => {
  const {
    nom,
    prenom,
    email,
    telephone,
    password,
    identifiant_national,
    role
  } = req.body;

  const telephoneDigits = typeof telephone === 'string' ? telephone.replace(/\D/g, '') : '';
  const idDigits = typeof identifiant_national === 'string' ? identifiant_national.replace(/\D/g, '') : '';

  if (!email || !password || !nom || !prenom) {
    return res.status(400).json({ erreur: 'Nom, prénom, email et mot de passe sont obligatoires.' });
  }

  if (telephoneDigits.length < 8 || telephoneDigits.length > 15) {
    return res.status(400).json({ erreur: 'Le numéro de téléphone doit contenir entre 8 et 15 chiffres.' });
  }

  if (idDigits.length !== 12) {
    return res.status(400).json({ erreur: 'Le numéro d\'identité doit contenir exactement 12 chiffres.' });
  }

  try {
    const utilisateurExistant = await utilisateurModel.obtenirUtilisateurParEmail(email);
    if (utilisateurExistant) {
      return res.status(400).json({ erreur: 'Email déjà utilisé.' });
    }

    const passwordHashe = await hashPassword(password);
    const nouvelUtilisateur = {
      nom,
      prenom,
      email,
      telephone: telephoneDigits,
      mot_de_passe: passwordHashe,
      role: normalizeRole(role),
      identifiant_national: idDigits,
      adresse: req.body.adresse || null,
      localite: req.body.localite || null,
      region: req.body.region || null
    };

    const id = await utilisateurModel.ajouterUtilisateur(nouvelUtilisateur);
    return res.status(201).json({ message: 'Inscription réussie.', id, utilisateur: { id, nom, prenom, email, role: nouvelUtilisateur.role } });
  } catch (error) {
    console.error('Erreur inscription :', error);
    return res.status(500).json({ erreur: 'Erreur lors de l\'inscription.' });
  }
};

exports.connecter = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ erreur: 'Email et mot de passe sont obligatoires.' });
  }

  try {
    const utilisateur = await utilisateurModel.obtenirUtilisateurParEmail(email);
    if (!utilisateur) {
      return res.status(401).json({ erreur: 'Email ou mot de passe incorrect.' });
    }

    const isMatch = await comparePassword(password, utilisateur.mot_de_passe);
    if (!isMatch) {
      return res.status(401).json({ erreur: 'Email ou mot de passe incorrect.' });
    }

    const token = createToken(
      {
        id: utilisateur.id,
        nom: utilisateur.nom,
        prenom: utilisateur.prenom,
        email: utilisateur.email,
        role: utilisateur.role
      },
      '24h'
    );

    return res.json({
      message: 'Connexion réussie.',
      token,
      utilisateur: {
        id: utilisateur.id,
        nom: utilisateur.nom,
        prenom: utilisateur.prenom,
        email: utilisateur.email,
        telephone: utilisateur.telephone,
        role: utilisateur.role
      }
    });
  } catch (error) {
    console.error('Erreur connexion :', error);
    return res.status(500).json({ erreur: 'Erreur lors de la connexion.' });
  }
};

exports.obtenirProfil = async (req, res) => {
  if (!req.utilisateur) {
    return res.status(401).json({ erreur: 'Authentification requise.' });
  }
  return res.json({ message: 'Profil utilisateur', utilisateur: req.utilisateur });
};
