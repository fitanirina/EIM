import { useState } from 'react';
import { Users } from 'lucide-react';

export default function ManagerPaygView() {
  const [impayes, setImpayes] = useState([
    { nom: 'Rakoto Jean', solde: 0, forfait: 'Éclairage', statut: 'suspendu', type: 'electricite' },
    { nom: 'Commerce Beta', solde: 500, forfait: 'PME Pro', statut: 'actif', type: 'electricite' },
    { nom: 'Madame Raso', solde: 1200, forfait: 'Eau résidentielle', statut: 'actif', type: 'eau' }
  ]);

  const toggleStatus = (index, currentStatus) => {
    const newStatus = currentStatus === 'actif' ? 'suspendu' : 'actif';
    alert(`Kit ${impayes[index].nom} ${newStatus === 'actif' ? 'activé' : 'désactivé'} avec succès.`);
    const updated = [...impayes];
    updated[index].statut = newStatus;
    setImpayes(updated);
  };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold flex items-center gap-2"><Users className="text-eim-warning" /> PAYG — impayés</h2>
      <p className="text-sm text-eim-muted">Vérifiez le paiement du tarif avant d&apos;activer le compteur énergie ou eau.</p>
      <table className="table-eim card-eim">
        <thead><tr><th>Usager</th><th>Solde</th><th>Forfait</th><th>Type</th><th>Action</th></tr></thead>
        <tbody>
          {impayes.map((u, i) => (
            <tr key={i}>
              <td>{u.nom}</td>
              <td className={u.solde <= 0 ? 'text-eim-danger' : 'text-eim-text'}>{u.solde} MGA</td>
              <td>{u.forfait}</td>
              <td>{u.type === 'eau' ? 'Eau' : 'Électricité'}</td>
              <td><button type="button" className="btn-primary text-xs" onClick={() => toggleStatus(i, u.statut)}>{u.statut === 'actif' ? 'Désactiver' : 'Activer'}</button></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
