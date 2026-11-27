import { useState } from 'react';
import { Wrench, Camera, Droplet } from 'lucide-react';
import { useApp } from '../context/AppContext';
import api from '../services/api';

export default function InterventionView() {
  const { profileKey, showToast } = useApp();
  const [form, setForm] = useState({
    type_intervention: 'reparation',
    type_fluide: 'electricite',
    equipement_id: '1',
    description_preset: '',
    description: '',
    pieces_changees: '',
    duree_minutes: 30,
    signature_client: false
  });
  

  const submit = async (e) => {
    e.preventDefault();
    const r = await api.postAction(profileKey, 'noter_intervention', {
      ...form,
      observations: form.description_preset ? `${form.description_preset} — ${form.description}` : form.description
    });
    showToast(r.message || 'Intervention enregistrée.', 'success');
  };

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <h2 className="text-2xl font-bold flex items-center gap-2"><Wrench className="text-eim-primary" /> Expliquer intervention</h2>
      <form className="card-eim space-y-4" onSubmit={submit}>
        <div>
          <label className="text-sm font-medium">Type</label>
          <select className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={form.type_intervention} onChange={(e) => setForm({ ...form, type_intervention: e.target.value })}>
            <option value="reparation">Dépannage</option>
            <option value="maintenance_preventive">Entretien préventif</option>
            <option value="remplacement">Remplacement</option>
            <option value="inspection">Diagnostic</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Type de fluide</label>
          <select className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={form.type_fluide} onChange={(e) => setForm({ ...form, type_fluide: e.target.value })}>
            <option value="electricite">Électricité</option>
            <option value="eau">Eau</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Équipement</label>
          <select className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={form.equipement_id} onChange={(e) => setForm({ ...form, equipement_id: e.target.value })}>
            <option value="1">Compteur électricité</option>
            <option value="2">Batterie</option>
            <option value="3">Panneau solaire</option>
            <option value="4">Pompe</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Description</label>
          <select className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2 mb-2" value={form.description_preset} onChange={(e) => setForm({ ...form, description_preset: e.target.value })}>
            <option value="">— Motif —</option>
            <option value="Coupure">Coupure</option>
            <option value="Surchauffe">Surchauffe</option>
            <option value="Remplacement pièce">Remplacement pièce</option>
          </select>
          <textarea className="w-full rounded-lg border border-eim-border px-3 py-2" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div>
          <label className="text-sm font-medium">Pièces / actions</label>
          <input className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={form.pieces_changees} onChange={(e) => setForm({ ...form, pieces_changees: e.target.value })} />
        </div>
        <div className="flex items-center gap-2 text-eim-muted">
          <Camera className="h-5 w-5" />
          <input type="file" accept="image/*" /> Photos avant / après
        </div>
        <div>
          <label className="text-sm font-medium">Durée (minutes)</label>
          <input type="number" className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={form.duree_minutes} onChange={(e) => setForm({ ...form, duree_minutes: Number(e.target.value) })} />
        </div>
        <label className="flex items-center gap-2">
          <input type="checkbox" checked={form.signature_client} onChange={(e) => setForm({ ...form, signature_client: e.target.checked })} />
          Signature client (accord)
        </label>
        <button type="submit" className="btn-primary w-full">Valider</button>
      </form>
    </div>
  );
}
