import { Link } from 'react-router-dom';
import { Users, MessageCircle, GraduationCap } from 'lucide-react';
import { useCommunityGroups } from '../../hooks/useApi';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner, EmptyState } from '../../components/ui/EmptyState';

export default function CommunityPage() {
  const { data, isLoading } = useCommunityGroups();

  return (
    <div className="p-4">
      <h1 className="font-heading text-2xl font-bold text-dark mb-1">Community</h1>
      <p className="text-sm text-text-secondary mb-4">Join Indian student groups & connect with alumni.</p>

      <div className="grid grid-cols-2 gap-3 mb-4">
        <Link to="/app/community/alumni" className="card !mb-0 text-center py-5">
          <GraduationCap size={22} className="text-primary mx-auto mb-1.5" />
          <p className="text-sm font-semibold">Alumni network</p>
        </Link>
        <Link to="/app/community/forum" className="card !mb-0 text-center py-5">
          <MessageCircle size={22} className="text-primary mx-auto mb-1.5" />
          <p className="text-sm font-semibold">Q&A forum</p>
        </Link>
      </div>

      <h2 className="font-heading font-bold text-dark mb-2">Groups</h2>
      {isLoading ? <LoadingSpinner /> : !data?.length ? (
        <EmptyState title="No groups yet" description="Community groups will appear here soon." />
      ) : (
        <ul className="space-y-2">
          {data.map((g) => (
            <Card key={g.id} className="!mb-0">
              <div className="flex items-start gap-2">
                <Users size={20} className="text-primary mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-bold text-dark text-sm">{g.name}</h3>
                  <p className="text-xs text-text-secondary">{g.description}</p>
                  <div className="flex items-center gap-2 mt-1">
                    <Badge variant="green">{g.platform}</Badge>
                    {g.members > 0 && <span className="text-xs text-text-light">{g.members.toLocaleString()} members</span>}
                  </div>
                </div>
                {g.joinUrl && (
                  <a href={g.joinUrl} target="_blank" rel="noreferrer" className="text-xs font-semibold text-primary px-3 py-1.5 rounded-lg bg-primary-light">Join</a>
                )}
              </div>
            </Card>
          ))}
        </ul>
      )}
    </div>
  );
}
