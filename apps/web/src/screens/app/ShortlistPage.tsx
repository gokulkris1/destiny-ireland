import { Link } from 'react-router-dom';
import { Download, Trash2, ExternalLink } from 'lucide-react';
import { useShortlist, useRemoveFromShortlist } from '../../hooks/useApi';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { EmptyState, LoadingSpinner } from '../../components/ui/EmptyState';

export default function ShortlistPage() {
  const { data, isLoading } = useShortlist();
  const remove = useRemoveFromShortlist();

  if (isLoading) return <LoadingSpinner />;

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h1 className="font-heading text-2xl font-bold text-dark">Saved courses</h1>
        {data && data.length > 0 && (
          <a href={`${import.meta.env.VITE_API_URL ?? 'https://destiny-ireland-api-ewyxaji4iq-ew.a.run.app/api/v1'}/shortlist/export`} target="_blank" rel="noreferrer">
            <Button size="sm" variant="outline"><Download size={14} /> Export</Button>
          </a>
        )}
      </div>

      {!data?.length ? (
        <EmptyState
          title="Your shortlist is empty"
          description="Save courses while exploring to build your application list."
          action={<Link to="/app/explore"><Button>Explore courses</Button></Link>}
        />
      ) : (
        <ul className="space-y-2">
          {data.map((s) => (
            <Card key={s.id} className="!mb-0">
              <Link to={`/app/course/${s.courseId}`} className="block">
                <h3 className="font-heading font-bold text-dark text-sm leading-tight">{s.course?.name}</h3>
                <p className="text-xs text-text-secondary mt-0.5">{s.course?.university?.shortName} · {s.course?.university?.city}</p>
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {s.course?.annualFeeEur && <Badge variant="green">€{s.course.annualFeeEur.toLocaleString()}/yr</Badge>}
                  {s.course?.durationMonths && <Badge variant="blue">{s.course.durationMonths}mo</Badge>}
                </div>
              </Link>
              <button onClick={() => remove.mutate(s.courseId)} className="text-error text-xs mt-2 flex items-center gap-1">
                <Trash2 size={12} /> Remove
              </button>
            </Card>
          ))}
        </ul>
      )}
    </div>
  );
}
