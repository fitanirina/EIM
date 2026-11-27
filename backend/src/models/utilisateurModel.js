const pool = require('../config/database');

exports.obtenirUtilisateurParEmail = async (email) => {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query('SELECT * FROM utilisateurs WHERE email = ?', [email]);
    return rows[0] || null;
  } finally {
    connection.release();
  }
};

exports.obtenirUtilisateurParId = async (id) => {
  const connection = await pool.getConnection();
  try {
    const [rows] = await connection.query('SELECT * FROM utilisateurs WHERE id = ?', [id]);
    return rows[0] || null;
  } finally {
    connection.release();
  }
};

exports.ajouterUtilisateur = async (utilisateur) => {
  const connection = await pool.getConnection();
  try {
    const [result] = await connection.query(
      `INSERT INTO utilisateurs
        (nom, prenom, telephone, email, mot_de_passe, role, identifiant_national, adresse, localite, region)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        utilisateur.nom,
        utilisateur.prenom,
        utilisateur.telephone,
        utilisateur.email,
        utilisateur.mot_de_passe,
        utilisateur.role,
        utilisateur.identifiant_national,
        utilisateur.adresse || null,
        utilisateur.localite || null,
        utilisateur.region || null
      ]
    );
    return result.insertId;
  } finally {
    connection.release();
  }
};
