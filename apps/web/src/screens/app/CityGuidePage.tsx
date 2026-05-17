import { useQuery } from '@tanstack/react-query';
import { Link, useParams } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import api from '../../utils/api';
import type { CityGuide } from '@destiny/shared';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/EmptyState';

export default function CityGuidePage() {
  const { city } = useParams();
  const { data, isLoading } = useQuery({
    queryKey: ['city', city],
    queryFn: () => api.get<CityGuide>(`/content/cities/${city}`),
    enabled: !!city,
  });

  if (isLoading) return <LoadingSpinner />;
  if (!data) return <p className="p-4">City not found.</p>;

  const pop = data.population ? `${(data.population / 1000).toFixed(0)}k people` : '';
  const costs = data.livingCostMonthly ?? {};
  const universities = data.universities ?? [];
  const transportOptions = data.transportOptions ?? [];
  const highlights = data.highlights ?? [];

  return (
    <div className="p-4">
      <Link to="/app/ireland" className="inline-flex items-center text-text-secondary text-sm mb-3"><ChevronLeft size={16} /> Back</Link>
      <div className="flex items-center gap-3 mb-3">
        <span className="text-4xl">{data.emoji}</span>
        <div>
          <h1 className="font-heading text-2xl font-bold text-dark">{data.city}</h1>
          <p className="text-xs text-text-secondary">{data.province}{pop ? ` · ${pop}` : ''}</p>
        </div>
      </div>

      <Card className="mb-3"><p className="text-sm text-text-secondary">{data.description}</p></Card>

      <Card className="mb-3">
        <h3 className="font-heading font-bold mb-2">Living costs (monthly, EUR)</h3>
        <dl className="text-sm space-y-1">
          <div className="flex justify-between"><dt>Rent</dt><dd className="font-semibold">{costs.rent ?? '—'}</dd></div>
          <div className="flex justify-between"><dt>Food</dt><dd>{costs.food ?? '—'}</dd></div>
          <div className="flex justify-between"><dt>Transport</dt><dd>{costs.transport ?? '—'}</dd></div>
          <div className="flex justify-between"><dt>Other</dt><dd>{costs.misc ?? '—'}</dd></div>
          <div className="flex justify-between border-t border-border pt-1 mt-1"><dt className="font-bold">Total</dt><dd className="font-bold text-primary">{costs.total ?? '—'}</dd></div>
        </dl>
      </Card>

      <Card className="mb-3">
        <h3 className="font-heading font-bold mb-2">Universities</h3>
        <ul className="text-sm space-y-1">
          {universities.length ? universities.map((u) => <li key={u} className="text-text-secondary">• {u}</li>) : <li className="text-text-secondary">No data</li>}
        </ul>
      </Card>

      <Card className="mb-3">
        <h3 className="font-heading font-bold mb-2">Transport</h3>
        <div className="flex flex-wrap gap-1.5">
          {transportOptions.length ? transportOptions.map((t) => <Badge key={t} variant="blue">{t}</Badge>) : <span className="text-sm text-text-secondary">No data</span>}
        </div>
      </Card>

      <Card>
        <h3 className="font-heading font-bold mb-2">Highlights</h3>
        <ul className="text-sm space-y-1 list-disc pl-5 text-text-secondary">
          {highlights.length ? highlights.map((h) => <li key={h}>{h}</li>) : <li>No data</li>}
        </ul>
      </Card>
    </div>
  );
}
