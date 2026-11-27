import { useState } from 'react';
import { FileText } from 'lucide-react';

export default function AuthorityImpactView() {
  const [region, setRegion] = useState('toutes');
  const [periode, setPeriode] = useState('2026-05');
  const [comment, setComment] = useState('');
  const [rapport, setRapport] = useState(null);

  const simulationParRegion = {
    toutes: { acces: '42.0 %', co2: '14.1 t', economies: '6 200 000 MGA', eau: '9 100 m³', fuites: '14' },
    Analamanga: { acces: '55.2 %', co2: '9.3 t', economies: '4 200 000 MGA', eau: '6 800 m³', fuites: '8' },
    Vakinankaratra: { acces: '48.1 %', co2: '10.5 t', economies: '4 900 000 MGA', eau: '7 300 m³', fuites: '10' },
    Itasy: { acces: '45.8 %', co2: '8.9 t', economies: '3 800 000 MGA', eau: '5 900 m³', fuites: '7' },
    Bongaindrano: { acces: '38.7 %', co2: '12.3 t', economies: '5 400 000 MGA', eau: '8 700 m³', fuites: '13' },
    Diana: { acces: '41.5 %', co2: '10.1 t', economies: '5 100 000 MGA', eau: '7 900 m³', fuites: '9' },
    Sava: { acces: '39.9 %', co2: '11.0 t', economies: '4 700 000 MGA', eau: '8 100 m³', fuites: '11' },
    Analanjirofo: { acces: '44.2 %', co2: '9.8 t', economies: '4 600 000 MGA', eau: '7 500 m³', fuites: '10' },
    Atsinanana: { acces: '47.1 %', co2: '10.7 t', economies: '5 000 000 MGA', eau: '8 200 m³', fuites: '12' },
    "Amoron'i Mania": { acces: '36.4 %', co2: '8.4 t', economies: '3 700 000 MGA', eau: '6 200 m³', fuites: '6' },
    "Vatovavy Fitovinany": { acces: '43.0 %', co2: '9.6 t', economies: '4 900 000 MGA', eau: '7 800 m³', fuites: '9' },
    "Atsimo Andrefana": { acces: '40.8 %', co2: '11.2 t', economies: '5 300 000 MGA', eau: '8 400 m³', fuites: '12' },
    Androy: { acces: '34.5 %', co2: '7.9 t', economies: '3 900 000 MGA', eau: '6 100 m³', fuites: '5' },
    Menabe: { acces: '37.8 %', co2: '8.6 t', economies: '4 000 000 MGA', eau: '6 500 m³', fuites: '6' },
    Sofia: { acces: '49.3 %', co2: '11.8 t', economies: '5 700 000 MGA', eau: '8 900 m³', fuites: '13' },
    Boeny: { acces: '46.0 %', co2: '10.3 t', economies: '5 200 000 MGA', eau: '8 000 m³', fuites: '11' },
    Betsiboka: { acces: '35.7 %', co2: '8.1 t', economies: '3 800 000 MGA', eau: '6 300 m³', fuites: '5' }
  };

  const generer = () => {
    const indicateurs = simulationParRegion[region] || simulationParRegion.toutes;
    setRapport({
      titre: `Rapport d'impact — ${region}`,
      indicateurs,
      interpretation: `Simulations de performance pour ${region === 'toutes' ? 'le pays entier' : region}. Les données sont fournies à titre de test.`,
      recommandations: ['Renforcer le stockage batterie', 'Réduire les pertes d\'eau', 'Améliorer le reporting régional']
    });
  };

  return (
    <div className="space-y-6 max-w-3xl">
      <h2 className="text-2xl font-bold flex items-center gap-2"><FileText className="text-eim-primary" /> Rapport d&apos;impact</h2>
      <p className="text-sm text-eim-muted">Document stratégique avec interprétation et recommandations.</p>
      <div className="card-eim grid gap-4 sm:grid-cols-2">
        <select className="rounded-lg border border-eim-border px-3 py-2" value={region} onChange={(e) => setRegion(e.target.value)}>
          <option value="toutes">National</option>
          <option value="Analamanga">Analamanga</option>
          <option value="Vakinankaratra">Vakinankaratra</option>
          <option value="Itasy">Itasy</option>
          <option value="Bongaindrano">Bongaindrano</option>
          <option value="Diana">Diana</option>
          <option value="Sava">Sava</option>
          <option value="Analanjirofo">Analanjirofo</option>
          <option value="Atsinanana">Atsinanana</option>
          <option value="Amoron'i Mania">Amoron'i Mania</option>
          <option value="Vatovavy Fitovinany">Vatovavy Fitovinany</option>
          <option value="Atsimo Andrefana">Atsimo Andrefana</option>
          <option value="Androy">Androy</option>
          <option value="Menabe">Ménabe</option>
          <option value="Sofia">Sofia</option>
          <option value="Boeny">Boeny</option>
          <option value="Betsiboka">Betsiboka</option>
        </select>
        <input className="rounded-lg border border-eim-border px-3 py-2" value={periode} onChange={(e) => setPeriode(e.target.value)} />
        <textarea className="sm:col-span-2 rounded-lg border border-eim-border px-3 py-2" placeholder="Commentaire autorité" value={comment} onChange={(e) => setComment(e.target.value)} rows={2} />
        <button type="button" className="btn-primary sm:col-span-2" onClick={generer}>Générer PDF (aperçu)</button>
      </div>
      {rapport && (
        <div className="card-eim space-y-3">
          <h3 className="font-bold">{rapport.titre}</h3>
          <p>Accès : {rapport.indicateurs.acces} — CO₂ évité : {rapport.indicateurs.co2} — Eau économisée : {rapport.indicateurs.eau}</p>
          <p>Fuites détectées : {rapport.indicateurs.fuites}</p>
          <p>{rapport.interpretation}</p>
          <ul className="list-disc pl-5 text-sm">{rapport.recommandations.map((r) => <li key={r}>{r}</li>)}</ul>
          <button type="button" className="btn-secondary" onClick={() => window.print()}>Imprimer</button>
        </div>
      )}
    </div>
  );
}
