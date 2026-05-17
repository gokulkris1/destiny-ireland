import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { CalendarClock, CheckCircle2, Lock, MessageCircle, Milestone, PlaneTakeoff } from 'lucide-react';
import { JOURNEY_STAGE_COUNT } from '@destiny/shared';
import { Button } from '../../components/ui/Button';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/EmptyState';
import {
  useJourneyChecklist,
  useSetJourneyTravelDate,
  useToggleJourneyItem,
  useUpdateJourneyStage,
} from '../../hooks/useJourneyProgress';

function formatCountdown(travelDate?: string): string {
  if (!travelDate) return 'Set your D-Day travel date to start your countdown.';
  const target = new Date(travelDate).getTime();
  const now = Date.now();
  const diff = Math.max(0, target - now);
  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
  const mins = Math.floor((diff / (1000 * 60)) % 60);
  return `${days}d ${hours}h ${mins}m to takeoff`;
}

function getResourceHref(type: string, target: string): string {
  if (type === 'whatsapp') return `https://wa.me/${target.replace(/[^0-9]/g, '')}`;
  if (type === 'email') return `mailto:${target}`;
  return target;
}

export default function JourneyPage() {
  const { data, isLoading } = useJourneyChecklist();
  const updateStage = useUpdateJourneyStage();
  const setTravelDate = useSetJourneyTravelDate();
  const toggleItem = useToggleJourneyItem();

  const [expandedStage, setExpandedStage] = useState<number | null>(null);

  const progress = data?.progress;
  const stages = data?.stages ?? [];
  const completionByStage = data?.completionByStage ?? {};

  const percent = useMemo(() => {
    const current = progress?.currentStage ?? 1;
    return Math.round((Math.max(1, current) / JOURNEY_STAGE_COUNT) * 100);
  }, [progress?.currentStage]);

  if (isLoading) return <LoadingSpinner />;

  const currentStage = progress?.currentStage ?? 1;
  const countdown = formatCountdown(progress?.travelDate);

  return (
    <div className="p-4 pb-24">
      <h1 className="font-heading text-2xl font-bold text-dark mb-1">Your Journey Map</h1>
      <p className="text-sm text-text-secondary mb-4">From first dream to your dream job in Ireland.</p>

      <Card className="bg-gradient-to-r from-primary to-primary2 border-0 text-white mb-3">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="text-xs opacity-90 mb-1">D-Day Countdown</p>
            <p className="font-heading text-lg font-bold leading-tight">{countdown}</p>
          </div>
          <PlaneTakeoff size={24} className="opacity-90 mt-0.5" />
        </div>

        <div className="mt-3 flex items-center gap-2">
          <CalendarClock size={16} />
          <input
            type="date"
            className="bg-white/15 border border-white/25 rounded-lg px-2 py-1 text-sm"
            value={progress?.travelDate ? progress.travelDate.slice(0, 10) : ''}
            onChange={(e) => setTravelDate.mutate(e.target.value || null)}
          />
        </div>
      </Card>

      <Card className="mb-4">
        <div className="flex items-center justify-between mb-2 text-sm">
          <span className="text-text-secondary">Overall progress</span>
          <span className="font-bold text-dark">{percent}%</span>
        </div>
        <div className="h-2 bg-primary-light rounded-full overflow-hidden mb-2">
          <div className="h-full bg-primary rounded-full" style={{ width: `${percent}%` }} />
        </div>
        <p className="text-xs text-text-secondary">Stage {currentStage} of {JOURNEY_STAGE_COUNT}</p>
      </Card>

      <div className="space-y-3">
        {stages.map((stage) => {
          const done = stage.id < currentStage;
          const current = stage.id === currentStage;
          const future = stage.id > currentStage;
          const isOpen = expandedStage === stage.id || (expandedStage === null && current);
          const completedCount = completionByStage[stage.id] ?? 0;

          return (
            <Card
              key={stage.id}
              className={`${current ? 'border-primary2 bg-primary-light' : ''} ${future ? 'opacity-90' : ''}`}
            >
              <button
                className="w-full text-left"
                onClick={() => setExpandedStage((s) => (s === stage.id ? null : stage.id))}
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs text-text-secondary mb-0.5">Stage {stage.id}</p>
                    <h2 className="font-heading text-lg font-bold text-dark leading-tight">{stage.title}</h2>
                    <p className="text-sm text-text-secondary">{stage.subtitle}</p>
                  </div>
                  <div className="pt-1">
                    {done ? <CheckCircle2 size={20} className="text-primary" /> : future ? <Lock size={18} className="text-text-light" /> : <Milestone size={20} className="text-gold-dark" />}
                  </div>
                </div>
              </button>

              <div className="mt-2 flex items-center gap-2 text-xs">
                <Badge variant={current ? 'green' : done ? 'gray' : 'gold'}>
                  {done ? 'Completed' : current ? 'Current stage' : 'Upcoming'}
                </Badge>
                <span className="text-text-secondary">{completedCount}/{(stage.checklist ?? []).length} tasks done</span>
              </div>

              {isOpen && (
                <div className="mt-3 space-y-3">
                  <p className="text-sm italic text-text-secondary">“{stage.quote}”</p>

                  <div className="space-y-1.5">
                    {(stage.checklist ?? []).map((item) => {
                      const checked = progress?.completedItems?.includes(item.id) ?? false;
                      return (
                        <label key={item.id} className="flex items-start gap-2 text-sm">
                          <input
                            type="checkbox"
                            checked={checked}
                            className="mt-1"
                            onChange={() => toggleItem.mutate(item.id)}
                          />
                          <span className="text-dark">
                            {item.text}{' '}
                            <span className="text-xs text-text-light">({item.category})</span>
                          </span>
                        </label>
                      );
                    })}
                  </div>

                  <div className="rounded-lg bg-primary-light p-3 border border-primary-light2">
                    <p className="text-xs text-dark">{stage.helpText}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-2">
                    {(stage.resources ?? []).map((resource) => (
                      resource.type === 'internal_route' ? (
                        <Link key={`${stage.id}-${resource.label}`} to={resource.target}>
                          <Button fullWidth variant={resource.isPrimary ? 'primary' : 'outline'} size="sm">
                            {resource.label}
                          </Button>
                        </Link>
                      ) : (
                        <a
                          key={`${stage.id}-${resource.label}`}
                          href={getResourceHref(resource.type, resource.target)}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <Button fullWidth variant={resource.isPrimary ? 'primary' : 'outline'} size="sm">
                            {resource.label}
                          </Button>
                        </a>
                      )
                    ))}
                  </div>

                  {!current && (
                    <Button fullWidth variant="gold" onClick={() => updateStage.mutate(stage.id)}>
                      I'm at this stage
                    </Button>
                  )}
                </div>
              )}
            </Card>
          );
        })}
      </div>

      <a
        href="https://wa.me/353874062694"
        target="_blank"
        rel="noreferrer"
        className="fixed right-5 bottom-24 bg-primary text-white rounded-full p-3 shadow-lg z-50"
        aria-label="Open WhatsApp support"
      >
        <MessageCircle size={22} />
      </a>
    </div>
  );
}
