import { useEffect, useState } from 'react';
import { MapPin, Droplet, AlertTriangle } from 'lucide-react';
import api from '../services/api';

export default function AlertsMapView() {
  const [points, setPoints] = useState([]);

  useEffect(() => {
    api.getAlertes().then((list) => {
      setPoints(
        list
          .filter((a) => a.latitude)
          .map((a) => ({
            id: a.id,
            label: a.equipement,
            lat: parseFloat(a.latitude),
            lng: parseFloat(a.longitude),
            detail: a.message
          }))
      );
    });
  }, []);

  const center = points[0] || { lat: -18.87, lng: 47.51 };

  return (
    <div className="space-y-6">
      <h2 className="text-2xl font-bold flex items-center gap-2"><MapPin className="text-eim-danger" /> Alertes sur carte</h2>
      <div className="card-eim p-0 overflow-hidden">
        <iframe
          title="Alertes"
          className="h-96 w-full"
          src={`https://www.openstreetmap.org/export/embed.html?bbox=${center.lng - 0.05},${center.lat - 0.05},${center.lng + 0.05},${center.lat + 0.05}&layer=mapnik&marker=${center.lat},${center.lng}`}
        />
      </div>
      <ul className="space-y-2">
        {points.map((p) => (
          <li key={p.id} className="card-eim text-sm">
            <div className="flex items-center gap-2">
              {p.type === 'eau' ? <Droplet className="h-4 w-4 text-eim-success" /> : <AlertTriangle className="h-4 w-4 text-eim-danger" />}
              <strong>{p.label}</strong>
            </div>
            <p className="text-sm text-eim-muted">{p.detail}</p>
            <a className="mt-2 inline-block text-eim-primary" href={`https://www.google.com/maps?q=${p.lat},${p.lng}`} target="_blank" rel="noreferrer">Maps</a>
          </li>
        ))}
      </ul>
    </div>
  );
}
