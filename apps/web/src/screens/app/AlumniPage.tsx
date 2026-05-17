import { Link } from 'react-router-dom';
import { ChevronLeft, Linkedin, MapPin, Briefcase } from 'lucide-react';
import { useAlumni } from '../../hooks/useApi';
import { Card } from '../../components/ui/Card';
import { LoadingSpinner, EmptyState } from '../../components/ui/EmptyState';

export default function AlumniPage() {
  const { data, isLoading } = useAlumni();

  return (
    <div className="p-4">
      <Link to="/app/community" className="inline-flex items-center text-text-secondary text-sm mb-3"><ChevronLeft size={16} /> Back</Link>
      <h1 className="font-heading text-2xl font-bold text-dark mb-1">Alumni</h1>
      <p className="text-sm text-text-secondary mb-4">Indian students who studied in Ireland and now work across the EU.</p>

      {isLoading ? <LoadingSpinner /> : !data?.length ? (
        <EmptyState title="No alumni listed yet" />
      ) : (
        <ul className="space-y-2">
          {data.map((a) => (
            <Card key={a.id} className="!mb-0">
              <div className="flex items-start gap-3">
                <div className="w-11 h-11 rounded-full bg-primary-light text-primary font-bold flex items-center justify-center">
                  {(a.name ?? '?').split(' ').filter(Boolean).map((n) => n[0]).slice(0, 2).join('') || '?'}
                </div>
                <div className="flex-1 min-w-0">
                  <h3 className="font-bold text-dark text-sm">{a.name}</h3>
                  <p className="text-xs text-text-secondary">{a.course} · {a.universityName ?? 'N/A'} ({a.graduationYear})</p>
                  {a.currentRole && (
                    <p className="text-xs text-text-secondary mt-1 flex items-center gap-1">
                      <Briefcase size={11} /> {a.currentRole}{a.currentEmployer ? ` @ ${a.currentEmployer}` : ''}
                    </p>
                  )}
                  {a.currentCity && (
                    <p className="text-xs text-text-secondary flex items-center gap-1">
                      <MapPin size={11} /> {a.currentCity}
                    </p>
                  )}
                </div>
                {a.linkedinUrl && (
                  <a href={a.linkedinUrl} target="_blank" rel="noreferrer" className="text-info">
                    <Linkedin size={18} />
                  </a>
                )}
              </div>
            </Card>
          ))}
        </ul>
      )}
    </div>
  );
}
