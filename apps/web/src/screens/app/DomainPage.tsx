import { Link, useParams } from 'react-router-dom';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { DOMAINS } from '@destiny/shared';
import { Card } from '../../components/ui/Card';

export default function DomainPage() {
  const { domainId } = useParams();
  const domain = DOMAINS.find((d) => d.id === domainId);

  if (!domain) {
    return (
      <div className="p-4">
        <Link to="/app/explore" className="text-text-secondary text-sm">← Back</Link>
        <p className="mt-4 text-text-secondary">Domain not found.</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <Link to="/app/explore" className="inline-flex items-center text-text-secondary text-sm mb-3"><ChevronLeft size={16} /> Back</Link>
      <h1 className="font-heading text-2xl font-bold mb-1" style={{ color: domain.color }}>{domain.label}</h1>
      <p className="text-sm text-text-secondary mb-4">Pick a sub-field to browse courses.</p>

      <div className="space-y-2">
        {domain.subDomains.map((sd) => (
          <Card key={sd.id} className="!mb-0">
            <h3 className="font-heading font-bold text-dark text-sm mb-2">{sd.label}</h3>
            <ul className="space-y-1">
              {sd.subFields.map((sf) => (
                <li key={sf.id}>
                  <Link
                    to={`/app/explore/domain/${domain.id}/${sf.id}`}
                    className="flex items-center justify-between py-2 text-sm hover:bg-bg rounded-lg px-2 -mx-2"
                  >
                    <span>{sf.label}</span>
                    <ChevronRight size={16} className="text-text-light" />
                  </Link>
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>
    </div>
  );
}
