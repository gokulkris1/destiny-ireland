import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Search, GraduationCap } from 'lucide-react';
import { DOMAINS } from '@destiny/shared';
import { Card } from '../../components/ui/Card';
import { useUniversities } from '../../hooks/useApi';
import { Badge } from '../../components/ui/Badge';
import { Input } from '../../components/ui/Input';
import { LoadingSpinner, EmptyState } from '../../components/ui/EmptyState';

type Tab = 'field' | 'university';

export default function ExplorePage() {
  const [tab, setTab] = useState<Tab>('field');
  const [uniSearch, setUniSearch] = useState('');
  const { data: uniData, isLoading: uniLoading } = useUniversities(tab === 'university' ? { search: uniSearch || undefined } : undefined);

  return (
    <div className="p-4 pb-20">
      <h1 className="font-heading text-2xl font-bold text-dark mb-1">Explore</h1>
      <div className="flex gap-2 mb-4">
        <button
          className={`px-3 py-1.5 rounded-full font-semibold text-xs ${tab === 'field' ? 'bg-primary text-white' : 'bg-gray-100 text-dark'}`}
          onClick={() => setTab('field')}
        >By field</button>
        <button
          className={`px-3 py-1.5 rounded-full font-semibold text-xs ${tab === 'university' ? 'bg-primary text-white' : 'bg-gray-100 text-dark'}`}
          onClick={() => setTab('university')}
        >By university</button>
      </div>

      {tab === 'field' && (
        <>
          <Link to="/app/explore/domain/all/all" className="card flex items-center gap-3 !mb-4 bg-primary-light border-primary-light2">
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
        </>
      )}

      {tab === 'university' && (
        <div>
          <Input
            placeholder="Search by university name..."
            value={uniSearch}
            onChange={e => setUniSearch(e.target.value)}
            leftIcon={<GraduationCap size={16} />}
          />
          {uniLoading ? <LoadingSpinner /> : !uniData?.data?.length ? (
            <EmptyState title="No universities found" />
          ) : (
            <div className="space-y-3 mt-2">
              {uniData.data.map((uni: any) => (
                <Link
                  key={uni.id}
                  to={`/app/university/${uni.id}`}
                  className="card flex items-center gap-3 !mb-0"
                >
                  {uni.logoUrl && <img src={uni.logoUrl} alt="" className="w-10 h-10 rounded-lg object-contain bg-white border border-border" />}
                  <div className="flex-1">
                    <div className="font-heading font-bold text-sm text-dark">{uni.name}</div>
                    <div className="text-xs text-text-secondary">{uni.city}, {uni.province}</div>
                  </div>
                  {uni.qsRanking && <Badge variant="gold">QS #{uni.qsRanking}</Badge>}
                </Link>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
