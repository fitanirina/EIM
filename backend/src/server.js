require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const apiRoutes = require('./routes/api');

const app = express();
const PORT = process.env.PORT || 4000;
const publicPath = path.join(__dirname, '../../web/public');

app.use(cors());
app.use(express.json());
app.use('/api', apiRoutes);
app.use(express.static(publicPath));

app.get('/', (req, res) => {
  res.sendFile(path.join(publicPath, 'dashboard_app.html'));
});

app.get('/dashboard_app', (req, res) => {
  res.sendFile(path.join(publicPath, 'dashboard_app.html'));
});

app.get('/app_all_profiles', (req, res) => {
  res.sendFile(path.join(publicPath, 'app_all_profiles.html'));
});

app.listen(PORT, () => {
  console.log(`Backend démarré sur http://localhost:${PORT}`);
  console.log(`Contenu statique servi depuis ${publicPath}`);
});
