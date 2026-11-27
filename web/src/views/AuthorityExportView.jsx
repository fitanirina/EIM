import { useState } from 'react';
import { Download } from 'lucide-react';

export default function AuthorityExportView() {
  const [type, setType] = useState('consommation');
  const [format, setFormat] = useState('csv');
  const [emailSchedule, setEmailSchedule] = useState('');
  const { showToast } = useApp();

  return (
    <div className="space-y-6 max-w-xl">
      <h2 className="text-2xl font-bold flex items-center gap-2"><Download className="text-eim-success" /> Export données brutes</h2>
      <p className="text-sm text-eim-muted">Sans mise en forme — pour Excel, BI, audits ou rapports externes.</p>
      <div className="card-eim space-y-4">
        <div>
          <label className="text-sm font-medium">Type</label>
          <select className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={type} onChange={(e) => setType(e.target.value)}>
            <option value="consommation">Consommation énergie</option>
            <option value="consommation_eau">Consommation eau</option>
            <option value="paiements">Paiements</option>
            <option value="pannes">Pannes</option>
            <option value="alertes">Alertes</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Format</label>
          <select className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={format} onChange={(e) => setFormat(e.target.value)}>
            <option value="csv">CSV / Excel</option>
            <option value="json">JSON</option>
            <option value="pdf">PDF</option>
            <option value="docx">DOCX</option>
          </select>
        </div>
        <div>
          <label className="text-sm font-medium">Email pour export planifié</label>
          <input className="mt-1 w-full rounded-lg border border-eim-border px-3 py-2" value={emailSchedule} onChange={(e) => setEmailSchedule(e.target.value)} placeholder="exemple@domain.com" />
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" /> Anonymiser (RGPD)
        </label>
        <button type="button" className="btn-primary w-full" onClick={() => {
          const doc = `EXPORT DE DONNÉES — ${new Date().toLocaleDateString('fr-FR')}\n\nType: ${type}\nFormat: ${format}\n\n--- DONNÉES SIMULÉES ---\n\nConsommation Énergie (kWh):\n- Janvier 2026: 850\n- Février 2026: 920\n- Mars 2026: 780\n\nConsommation Eau (m³):\n- Janvier 2026: 45\n- Février 2026: 52\n- Mars 2026: 48\n\nPaiements enregistrés: 1250\nPannes signalées: 12\nAlertes actives: 8\n\nDocument généré pour audit et analyse externe.`;
          const blob = new Blob([doc], { type: 'text/plain' });
          const url = URL.createObjectURL(blob);
          const a = document.createElement('a');
          a.href = url;
          a.download = `export_${type}_${new Date().getTime()}.txt`;
          a.click();
          showToast('Document exporté avec succès.', 'success');
        }}>Exporter</button>
      </div>
      <div className="rounded-lg border border-eim-border bg-slate-50 p-4 text-sm">
        <p className="font-semibold">Note</p>
        <p>L’export PDF / DOCX fournit un format plus lisible pour les rapports de gouvernance.</p>
      </div>
    </div>
  );
}
