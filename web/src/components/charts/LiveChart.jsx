import { useEffect, useState } from 'react';
import { Line } from 'react-chartjs-2';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Filler,
  Legend
} from 'chart.js';
import api from '../../services/api';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Title, Tooltip, Filler, Legend);

export default function LiveChart({ abonnementId, period = 'jour', running = true }) {
  const [history, setHistory] = useState({ labels: [], values: [] });
  const [live, setLive] = useState([]);

  useEffect(() => {
    if (!abonnementId) return;
    let mounted = true;

    const loadHistory = async () => {
      try {
        const h = await api.getMeterHistory?.(abonnementId, period);
        if (mounted && h?.labels) setHistory(h);
        else if (mounted) {
          setHistory({
            labels: period === 'jour' ? ['00', '10', '20', '30', '40', '50'] : period === 'semaine' ? ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'] : ['S1', 'S2', 'S3', 'S4'],
            values: period === 'jour' ? [0.3, 0.35, 0.4, 0.32, 0.37, 0.42] : period === 'semaine' ? [2.5, 2.7, 2.4, 2.9, 3.0, 2.8, 2.6] : [11, 12, 10, 13]
          });
        }
      } catch {
        if (mounted) {
          setHistory({
            labels: period === 'jour' ? ['00', '10', '20', '30', '40', '50'] : period === 'semaine' ? ['Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam', 'Dim'] : ['S1', 'S2', 'S3', 'S4'],
            values: period === 'jour' ? [0.3, 0.35, 0.4, 0.32, 0.37, 0.42] : period === 'semaine' ? [2.5, 2.7, 2.4, 2.9, 3.0, 2.8, 2.6] : [11, 12, 10, 13]
          });
        }
      }
    };

    loadHistory();
    return () => {
      mounted = false;
    };
  }, [abonnementId, period]);

  useEffect(() => {
    if (!abonnementId || !running) return undefined;

    let mounted = true;
    const loadMeter = async () => {
      try {
        const m = await api.getMeter(abonnementId);
        if (!mounted) return;
        setLive((prev) => {
          const next = [...prev, m?.instant_power_kw || 0].slice(-12);
          return next;
        });
      } catch {
        if (!mounted) return;
        setLive((prev) => [...prev, 0].slice(-12));
      }
    };

    loadMeter();
    const t = setInterval(loadMeter, 5000);
    return () => clearInterval(t);
  }, [abonnementId, running]);

  const labels = live.length > 1
    ? live.map((_, i) => `${(i + 1) * 1} min`)
    : history.labels;
  const data = live.length > 1 ? live : history.values;

  const chartData = {
    labels,
    datasets: [
      {
        label: 'Puissance (kW)',
        data,
        borderColor: '#3B82F6',
        backgroundColor: 'rgba(59, 130, 246, 0.15)',
        fill: true,
        tension: 0.35
      }
    ]
  };

  const options = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      y: { beginAtZero: true, grid: { color: '#E2E8F0' } },
      x: { grid: { display: false } }
    }
  };

  return (
    <div className="h-56 w-full">
      <Line data={chartData} options={options} />
    </div>
  );
}
