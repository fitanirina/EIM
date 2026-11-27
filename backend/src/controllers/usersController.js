const usersModel = require('../models/userModel');

exports.getRoles = (req, res) => {
  res.json(usersModel.roles);
};
