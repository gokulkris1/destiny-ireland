import { Link } from 'react-router-dom';
import { useCities } from '../../hooks/useApi';
import { Card } from '../../components/ui/Card';
import { LoadingSpinner } from '../../components/ui/EmptyState';

export default function IrelandGuidePage() {
  const { data, isLoading } = useCities();

  return (
    <div className="p-4">
      <h1 className="font-heading text-2xl font-bold text-dark mb-1">Ireland for students</h1>
      <p className="text-sm text-text-secondary mb-4">Cities, costs, transport, and culture — explore what life is really like.</p>

      <Link to="/app/visa" className="card flex items-center gap-3 bg-info-light border-info mb-4 !mb-3">
        <span className="text-2xl">🛂</span>
        <div className="flex-1">
          <p className="font-semibold text-info">Student visa guide</p>
          <p className="text-xs text-text-secondary">7 steps · 4–8 week processing</p>
        </div>
      </Link>

      <h2 className="font-heading font-bold text-dark mb-2">Cities</h2>
      {isLoading ? <LoadingSpinner /> : (
        <div className="space-y-2">
          {data?.map((c) => (
            <Link key={c.slug} to={`/app/ireland/${c.slug}`} className="card flex items-center gap-3 !mb-0">
              <span className="text-3xl">{c.emoji}</span>
              <div className="flex-1">
                <h3 className="font-heading font-bold text-dark">{c.city}</h3>
                <p className="text-xs text-text-secondary">{c.province} · {(c.population / 1000).toFixed(0)}k people</p>
                <p className="text-xs text-primary mt-1">€{c.avgRentMin}–{c.avgRentMax} rent/mo</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
