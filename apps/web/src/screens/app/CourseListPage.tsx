import { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { ChevronLeft, Filter } from 'lucide-react';
import { useCourses, useAddToShortlist, useRemoveFromShortlist } from '../../hooks/useApi';
import { useExploreStore } from '../../store';
import { CourseCard } from '../../components/ui/CourseCard';
import { LoadingSpinner, EmptyState } from '../../components/ui/EmptyState';
import { Input } from '../../components/ui/Input';

export default function CourseListPage() {
  const { domainId, subfield } = useParams();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const { data, isLoading } = useCourses({ subField: subfield, search });
  const { isShortlisted, toggleShortlist } = useExploreStore();
  const add = useAddToShortlist();
  const remove = useRemoveFromShortlist();

  const handleToggle = (id: string) => {
    const was = isShortlisted(id);
    toggleShortlist(id);
    if (was) remove.mutate(id); else add.mutate({ courseId: id });
  };

  return (
    <div className="p-4">
      <button onClick={() => navigate(-1)} className="inline-flex items-center text-text-secondary text-sm mb-3"><ChevronLeft size={16} /> Back</button>
      <h1 className="font-heading text-2xl font-bold text-dark mb-3">{subfield?.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())}</h1>

      <Input placeholder="Search by course or topic..." value={search} onChange={(e) => setSearch(e.target.value)} />

      {isLoading ? <LoadingSpinner /> : !data?.data?.length ? (
        <EmptyState title="No courses found" description="Try a different filter or search term." />
      ) : (
        <div>
          {data.data.map((c) => (
            <CourseCard key={c.id} course={c} isShortlisted={isShortlisted(c.id)} onShortlist={() => handleToggle(c.id)} />
          ))}
        </div>
      )}
    </div>
  );
}
