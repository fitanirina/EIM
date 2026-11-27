import { useState } from 'react';
import api from '../services/api';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Zap } from 'lucide-react';

export default function RegisterView() {
  const { showToast } = useApp();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    telephone: '',
    identifiant_national: '',
    role: 'usager',
    password: '',
    confirmPassword: ''
  });
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    setSuccess('');

    if (!form.nom || !form.prenom || !form.email || !form.telephone || !form.identifiant_national || !form.password || !form.confirmPassword) {
      setError('Veuillez remplir tous les champs obligatoires.');
      return;
    }

    if (form.password.length < 8) {
      setError('Le mot de passe doit contenir au moins 8 caractères.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setError('Les mots de passe ne correspondent pas.');
      return;
    }

    if (form.identifiant_national.replace(/\D/g, '').length !== 12) {
      setError('Le numéro d\'identité doit contenir 12 chiffres.');
      return;
    }

    setLoading(true);
    try {
      await api.register({
        nom: form.nom,
        prenom: form.prenom,
        email: form.email,
        telephone: form.telephone.replace(/\D/g, ''),
        identifiant_national: form.identifiant_national.replace(/\D/g, ''),
        role: form.role,
        password: form.password
      });
      setSuccess('Inscription réussie ! Redirection vers la connexion...');
      showToast('Inscription réussie !', 'success');
      setTimeout(() => navigate('/login'), 800);
    } catch (err) {
      setError(err?.response?.data?.erreur || err?.message || 'Erreur lors de l\'inscription.');
      showToast('Erreur d\'inscription', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4 dark:from-slate-900 dark:to-slate-800">
      <div className="w-full max-w-2xl animate-fadeIn">
        <div className="card-eim">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-eim-primary text-white">
              <Zap className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Inscription</h1>
              <p className="text-sm text-eim-muted">Créer un compte EIM</p>
            </div>
          </div>

          <p className="mb-6 text-sm text-eim-muted">Créez un compte pour utiliser toutes les fonctionnalités de la plateforme.</p>

          {error && (
            <div className="mb-4 animate-slideInLeft rounded-lg border border-eim-danger bg-red-50 px-4 py-3 text-sm text-eim-danger dark:border-red-800 dark:bg-red-900/20">
              {error}
            </div>
          )}

          {success && (
            <div className="mb-4 animate-slideInLeft rounded-lg border border-eim-success bg-emerald-50 px-4 py-3 text-sm text-eim-success dark:border-emerald-800 dark:bg-emerald-900/20">
              {success}
            </div>
          )}

          <form onSubmit={handleSubmit} className="grid gap-4 md:grid-cols-2">
            <div className="form-group">
              <label htmlFor="nom">Nom *</label>
              <input id="nom" name="nom" value={form.nom} onChange={handleChange} disabled={loading} />
            </div>

            <div className="form-group">
              <label htmlFor="prenom">Prénom *</label>
              <input id="prenom" name="prenom" value={form.prenom} onChange={handleChange} disabled={loading} />
            </div>

            <div className="form-group md:col-span-2">
              <label htmlFor="email">Email *</label>
              <input id="email" name="email" type="email" value={form.email} onChange={handleChange} disabled={loading} />
            </div>

            <div className="form-group">
              <label htmlFor="telephone">Téléphone *</label>
              <input id="telephone" name="telephone" value={form.telephone} onChange={handleChange} placeholder="032 12 345 678" disabled={loading} />
            </div>

            <div className="form-group">
              <label htmlFor="identifiant_national">Numéro d'identité *</label>
              <input id="identifiant_national" name="identifiant_national" value={form.identifiant_national} onChange={handleChange} placeholder="123456789012" disabled={loading} />
            </div>

            <div className="form-group md:col-span-2">
              <label htmlFor="role">Rôle *</label>
              <select id="role" name="role" value={form.role} onChange={handleChange} disabled={loading}>
                <option value="usager">Usager simple</option>
                <option value="pme">Usager PME</option>
                <option value="technicien">Technicien</option>
                <option value="gestionnaire">Gestionnaire</option>
                <option value="autorite">Autorité</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="password">Mot de passe (min. 8 caractères) *</label>
              <input id="password" name="password" type="password" value={form.password} onChange={handleChange} placeholder="••••••••" disabled={loading} />
            </div>

            <div className="form-group">
              <label htmlFor="confirmPassword">Confirmer le mot de passe *</label>
              <input id="confirmPassword" name="confirmPassword" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="••••••••" disabled={loading} />
            </div>

            <div className="md:col-span-2">
              <button type="submit" disabled={loading} className="btn-primary w-full">
                {loading ? 'Inscription en cours...' : 'S\'inscrire'}
              </button>
            </div>
          </form>

          <div className="mt-6 border-t border-eim-border pt-6 text-center text-sm text-eim-muted">
            Déjà inscrit ?{' '}
            <button
              type="button"
              className="font-semibold text-eim-primary transition hover:text-eim-primary-hover"
              onClick={() => navigate('/login')}
            >
              Se connecter
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
