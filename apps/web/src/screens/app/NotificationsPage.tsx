import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Bell, Check } from 'lucide-react';
import api from '../../utils/api';
import type { Notification } from '@destiny/shared';
import { Card } from '../../components/ui/Card';
import { EmptyState, LoadingSpinner } from '../../components/ui/EmptyState';
import { Button } from '../../components/ui/Button';

export default function NotificationsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: ['notifications'],
    queryFn: () => api.get<Notification[]>('/notifications'),
  });
  const markAll = useMutation({
    mutationFn: () => api.put('/notifications/read'),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['notifications'] }),
  });

  if (isLoading) return <LoadingSpinner />;
  const unread = data?.filter((n) => !n.isRead) ?? [];

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-3">
        <h1 className="font-heading text-2xl font-bold text-dark">Notifications</h1>
        {unread.length > 0 && (
          <Button size="sm" variant="outline" onClick={() => markAll.mutate()}>
            <Check size={14} /> Mark all read
          </Button>
        )}
      </div>

      {!data?.length ? (
        <EmptyState icon={<Bell size={24} />} title="No notifications yet" description="You'll be notified about deadlines, consultations, and updates." />
      ) : (
        <ul className="space-y-2">
          {data.map((n) => (
            <Card key={n.id} className={`!mb-0 ${!n.isRead ? 'border-primary' : ''}`}>
              <h3 className="font-bold text-dark text-sm">{n.title}</h3>
              <p className="text-xs text-text-secondary mt-0.5">{n.body}</p>
              <p className="text-[10px] text-text-light mt-1">{new Date(n.createdAt).toLocaleString()}</p>
            </Card>
          ))}
        </ul>
      )}
    </div>
  );
}
