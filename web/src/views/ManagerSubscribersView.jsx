import { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import api from '../services/api';

export default function ManagerSubscribersView() {
  const [rows, setRows] = useState([
    { id: 1, prenom: 'Rakoto', nom: 'Jean', telephone: '+261 34 12 34 567', forfait_nom: 'Éclairage Basic', solde_credit: 5200, statut: 'actif' },
    { id: 2, prenom: 'Marie', nom: 'Raso', telephone: '+261 32 98 76 543', forfait_nom: 'Eau Familiale', solde_credit: 0, statut: 'suspendu' },
    { id: 3, prenom: 'Commerce', nom: 'Beta SARL', telephone: '+261 20 22 45 678', forfait_nom: 'PME Pro', solde_credit: 45000, statut: 'actif' },
    { id: 4, prenom: 'Monsieur', nom: 'Andry', telephone: '+261 33 11 22 333', forfait_nom: 'Énergie Standard', solde_credit: 1500, statut: 'actif' },
    { id: 5, prenom: 'Factory', nom: 'XYZ Corp', telephone: '+261 20 21 62 900', forfait_nom: 'PME Premium', solde_credit: 120000, statut: 'actif' }
  ]);

  useEffect(() => {
    // Note: Pour synchroniser avec l'API, remplacez par: api.getAbonnes().then(setRows);
    // Pour cette démo, les données de test sont déjà chargées ci-dessus.
  }, []);

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold flex items-center gap-2"><Users className="text-eim-primary" /> Abonnés</h2>
      <div className="card-eim overflow-x-auto">
        <table className="table-eim">
          <thead><tr><th>Nom</th><th>Téléphone</th><th>Forfait</th><th>Solde</th><th>Statut</th></tr></thead>
          <tbody>
            {rows.map((a) => (
              <tr key={a.id}><td>{a.prenom} {a.nom}</td><td>{a.telephone}</td><td>{a.forfait_nom}</td><td>{a.solde_credit} MGA</td><td>{a.statut}</td></tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
