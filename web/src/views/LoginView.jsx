import { useState } from 'react';
import api from '../services/api';
import { useApp } from '../context/AppContext';
import { useNavigate } from 'react-router-dom';
import { Zap } from 'lucide-react';

export default function LoginView() {
  const { loginUser } = useApp();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError('');
    if (!email || !password) {
      setError('Veuillez renseigner votre email et votre mot de passe.');
      return;
    }

    setLoading(true);
    try {
      const response = await api.login(email, password);
      loginUser(response.token, response.utilisateur);
      navigate('/dashboard');
    } catch (err) {
      setError(err?.response?.data?.erreur || err?.message || 'Échec de la connexion. Vérifiez vos identifiants.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-slate-50 to-slate-100 px-4 dark:from-slate-900 dark:to-slate-800">
      <div className="w-full max-w-md animate-fadeIn">
        <div className="card-eim">
          <div className="mb-6 flex items-center gap-3">
            <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-eim-primary text-white">
              <Zap className="h-6 w-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Connexion</h1>
              <p className="text-sm text-eim-muted">EIM Energy Manager</p>
            </div>
          </div>

          <p className="mb-6 text-sm text-eim-muted">Connectez-vous pour accéder à votre espace EIM Energy.</p>

          {error && (
            <div className="mb-4 animate-slideInLeft rounded-lg border border-eim-danger bg-red-50 px-4 py-3 text-sm text-eim-danger dark:border-red-800 dark:bg-red-900/20">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="form-group">
              <label htmlFor="login-email">Email</label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="exemple@domaine.com"
                disabled={loading}
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Mot de passe</label>
              <input
                id="login-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="btn-primary w-full"
            >
              {loading ? 'Connexion en cours...' : 'Se connecter'}
            </button>
          </form>

          <div className="mt-6 border-t border-eim-border pt-6 text-center text-sm text-eim-muted">
            Pas de compte ?{' '}
            <button
              type="button"
              className="font-semibold text-eim-primary transition hover:text-eim-primary-hover"
              onClick={() => navigate('/register')}
            >
              Créer un compte
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
