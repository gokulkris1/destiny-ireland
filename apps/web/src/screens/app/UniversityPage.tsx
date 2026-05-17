import { useNavigate, useParams, Link } from 'react-router-dom';
import { ChevronLeft, MapPin, Globe, Users, BookOpen } from 'lucide-react';
import { useUniversity } from '../../hooks/useApi';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/EmptyState';
import { DataDisclaimer } from '../../components/ui/DataDisclaimer';

export default function UniversityPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { data: uniData, isLoading } = useUniversity(id ?? '');
  const uni = uniData as any;

  if (isLoading) return <LoadingSpinner />;
  if (!uni) return <p className="p-4 text-text-secondary">University not found.</p>;

  return (
    <div className="p-4">
      <button onClick={() => navigate(-1)} className="inline-flex items-center text-text-secondary text-sm mb-3"><ChevronLeft size={16} /> Back</button>

      <div className="flex items-start gap-3 mb-4">
        {uni.logoUrl && <img src={uni.logoUrl} alt="" className="w-14 h-14 rounded-xl object-contain bg-white border border-border" />}
        <div className="flex-1">
          <h1 className="font-heading text-xl font-bold text-dark leading-tight">{uni.name}</h1>
          <p className="text-xs text-text-secondary flex items-center gap-1 mt-1"><MapPin size={11} /> {uni.city}, {uni.province}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-4">
        {uni.qsRanking && <Badge variant="gold">QS #{uni.qsRanking}</Badge>}
        {uni.isQqiRecognised && <Badge variant="green">QQI recognised</Badge>}
        {uni.totalStudents && <Badge variant="blue"><Users size={10} /> {uni.totalStudents.toLocaleString()} students</Badge>}
      </div>

      {uni.description && <Card className="mb-3"><p className="text-sm text-text-secondary">{uni.description}</p></Card>}


      {uni.websiteUrl && (
        <a href={uni.websiteUrl} target="_blank" rel="noreferrer" className="card flex items-center gap-2 !mb-2 text-primary font-semibold text-sm">
          <Globe size={16} /> Visit university website
        </a>
      )}

      {/* Browse courses button */}
      <Link
        to={`/app/explore/domain/all/all?uniId=${uni.id}`}
        className="card flex items-center gap-2 !mb-0 text-primary font-semibold text-sm"
      >
        <BookOpen size={16} /> Browse {uni.courseCount ?? 'all'} courses at {uni.shortName || uni.name}
      </Link>

      <div className="mt-3">
        <DataDisclaimer
          lastVerified={uni.lastVerified}
          universityUrl={uni.websiteUrl}
          isStale={uni.verificationNote?.toLowerCase().includes('out of date')}
        />
      </div>
    </div>
  );
}
