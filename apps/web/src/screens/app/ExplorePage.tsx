import { Link } from 'react-router-dom';
import { Search } from 'lucide-react';
import { DOMAINS } from '@destiny/shared';
import { Card } from '../../components/ui/Card';

export default function ExplorePage() {
  return (
    <div className="p-4">
      <h1 className="font-heading text-2xl font-bold text-dark mb-1">Explore courses</h1>
      <p className="text-sm text-text-secondary mb-4">Browse by field, or search across 1000+ programmes.</p>

      <Link to="/app/explore/domain/all" className="card flex items-center gap-3 !mb-4 bg-primary-light border-primary-light2">
        <Search size={18} className="text-primary" />
        <span className="text-sm text-primary font-semibold">Search all courses</span>
      </Link>

      <div className="grid grid-cols-2 gap-3">
        {DOMAINS.map((d) => (
          <Link
            key={d.id}
            to={`/app/explore/domain/${d.id}`}
            className="card !mb-0 flex flex-col items-start gap-2 py-5"
            style={{ backgroundColor: d.bgColor, borderColor: 'transparent' }}
          >
            <span className="font-heading font-bold text-sm leading-tight" style={{ color: d.color }}>{d.label}</span>
            <span className="text-[10px] uppercase tracking-wide font-semibold opacity-75" style={{ color: d.color }}>
              {d.subDomains.length} areas
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
