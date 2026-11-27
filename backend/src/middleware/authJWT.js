const crypto = require('crypto');
let jwt = null;
try {
  jwt = require('jsonwebtoken');
} catch (err) {
  console.warn('jsonwebtoken non installé, fallback vers JWT interne.');
}

const base64UrlDecode = (value) =>
  Buffer.from(value.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString();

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

exports.verifierTokenJWT = (req, res, next) => {
  const authorizationHeader = req.headers.authorization;
  if (!authorizationHeader) {
    return res.status(401).json({ erreur: 'Token manquant - Authentification requise.' });
  }

  const token = authorizationHeader.split(' ')[1];
  if (!token) {
    return res.status(401).json({ erreur: 'Token invalide.' });
  }

  try {
    const decoded = jwt
      ? jwt.verify(token, process.env.JWT_SECRET || 'secret-jwt-eim')
      : verifyJwt(token, process.env.JWT_SECRET || 'secret-jwt-eim');
    req.utilisateur = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ erreur: 'Token expiré ou invalide.' });
  }
};
