const pool = require('../config/database');

exports.roles = [
  { key: 'usager', label: 'Usager simple' },
  { key: 'pme', label: 'Usager PME' },
  { key: 'technicien', label: 'Technicien de maintenance' },
  { key: 'gestionnaire', label: 'Gestionnaire du système' },
  { key: 'autorite', label: 'Autorité' }
];

exports.getUsersByRole = async (role) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query(
      'SELECT id, nom, prenom, email, telephone FROM utilisateurs WHERE role = ? AND is_active = TRUE',
      [role]
    );
    connection.release();
    return rows;
  } catch (error) {
    console.error('Erreur getUsersByRole:', error);
    throw error;
  }
};

exports.getUserById = async (userId) => {
  try {
    const connection = await pool.getConnection();
    const [rows] = await connection.query(
      'SELECT id, nom, prenom, email, telephone, role FROM utilisateurs WHERE id = ?',
      [userId]
    );
    connection.release();
    return rows[0] || null;
  } catch (error) {
    console.error('Erreur getUserById:', error);
    throw error;
  }
};
