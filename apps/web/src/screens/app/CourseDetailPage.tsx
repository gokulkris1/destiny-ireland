import { Link, useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Euro, Calendar, Clock, GraduationCap, Bookmark, ExternalLink } from 'lucide-react';
import { formatFeeEUR, formatFeeINR } from '@destiny/shared';
import { useCourse, useAddToShortlist, useRemoveFromShortlist } from '../../hooks/useApi';
import { useExploreStore } from '../../store';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { Button } from '../../components/ui/Button';
import { LoadingSpinner } from '../../components/ui/EmptyState';
import { DataDisclaimer } from '../../components/ui/DataDisclaimer';

export default function CourseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: course, isLoading } = useCourse(id ?? '');
  const { isShortlisted, toggleShortlist } = useExploreStore();
  const add = useAddToShortlist();
  const remove = useRemoveFromShortlist();

  if (isLoading) return <LoadingSpinner />;
  if (!course) return <p className="p-4 text-text-secondary">Course not found.</p>;

  const saved = isShortlisted(course.id);
  const handleSave = () => {
    toggleShortlist(course.id);
    if (saved) remove.mutate(course.id); else add.mutate({ courseId: course.id });
  };

  return (
    <div className="p-4">
      <button onClick={() => navigate(-1)} className="inline-flex items-center text-text-secondary text-sm mb-3"><ChevronLeft size={16} /> Back</button>

      <h1 className="font-heading text-2xl font-bold text-dark leading-tight">{course.name}</h1>
      {course.university && (
        <Link to={`/app/university/${course.universityId}`} className="text-sm text-primary font-semibold">
          {course.university.shortName} · {course.university.city}
        </Link>
      )}

      <div className="flex flex-wrap gap-1.5 my-3">
        <Badge variant="green"><Euro size={10} /> {formatFeeEUR(course.annualFeeEur)}/yr</Badge>
        <Badge variant="gold">≈ {formatFeeINR(course.annualFeeEur)}</Badge>
        <Badge variant="blue"><Clock size={10} /> {course.durationMonths}mo</Badge>
        <Badge variant="gold"><GraduationCap size={10} /> NFQ {course.nfqLevel}</Badge>
        {(course.intakes ?? []).map((i) => <Badge key={i} variant="gray"><Calendar size={10} /> {i}</Badge>)}
      </div>

      <Card className="mb-3">
        <h3 className="font-heading font-bold mb-2">Entry requirements</h3>
        <dl className="text-sm space-y-1.5">
          <div className="flex justify-between"><dt className="text-text-secondary">Min GPA</dt><dd className="font-semibold">{course.minGpa != null ? course.minGpa.toFixed(2) : '—'}</dd></div>
          <div className="flex justify-between"><dt className="text-text-secondary">Min IELTS</dt><dd className="font-semibold">{course.minIelts}</dd></div>
          {course.minPte && <div className="flex justify-between"><dt className="text-text-secondary">Min PTE</dt><dd>{course.minPte}</dd></div>}
          {course.minToefl && <div className="flex justify-between"><dt className="text-text-secondary">Min TOEFL</dt><dd>{course.minToefl}</dd></div>}
          {course.workExpRequiredMonths > 0 && (
            <div className="flex justify-between"><dt className="text-text-secondary">Work experience</dt><dd>{course.workExpRequiredMonths} months</dd></div>
          )}
        </dl>
      </Card>

      {course.modules && course.modules.length > 0 && (
        <Card className="mb-3">
          <h3 className="font-heading font-bold mb-2">Modules</h3>
          {course.modules.map((sem) => (
            <div key={sem.semester} className="mb-2">
              <p className="text-xs font-semibold text-text-secondary">Semester {sem.semester}</p>
              <ul className="text-sm space-y-0.5 list-disc pl-5 text-text-secondary">
                {sem.modules.map((m) => <li key={m.code ?? m.name}>{m.name}{m.credits ? ` · ${m.credits}cr` : ''}</li>)}
              </ul>
            </div>
          ))}
        </Card>
      )}

      {course.scholarshipAvailable && (
        <Card className="mb-3 bg-gold-light border-gold">
          <h3 className="font-heading font-bold text-gold-dark mb-1">Scholarship available</h3>
          <p className="text-sm text-text-secondary">{course.scholarshipDetails ?? 'Contact us for details.'}</p>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-2 mt-3">
        <Button onClick={handleSave} variant={saved ? 'gold' : 'outline'}>
          <Bookmark size={16} /> {saved ? 'Saved' : 'Save'}
        </Button>
        {course.courseUrl && (
          <a href={course.courseUrl} target="_blank" rel="noreferrer">
            <Button fullWidth><ExternalLink size={16} /> View on site</Button>
          </a>
        )}
      </div>

      <div className="mt-3">
        <DataDisclaimer
          lastVerified={course.lastVerified}
          universityUrl={course.courseUrl ?? course.university?.websiteUrl}
          isStale={course.verificationNote?.toLowerCase().includes('out of date')}
        />
      </div>
    </div>
  );
}
