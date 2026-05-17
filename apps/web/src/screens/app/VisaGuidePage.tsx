import { useQuery } from '@tanstack/react-query';
import api from '../../utils/api';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner } from '../../components/ui/EmptyState';

interface VisaStep {
  step: number;
  title: string;
  timeframe: string;
  description: string;
  tips?: string[];
  documents?: string[];
  contacts?: Record<string, string>;
  registrationInfo?: Record<string, string>;
}

export default function VisaGuidePage() {
  const { data, isLoading } = useQuery({
    queryKey: ['visa-guide'],
    queryFn: () => api.get<{ steps: VisaStep[] }>('/content/visa-guide'),
  });

  if (isLoading) return <LoadingSpinner />;
  const steps = data?.steps ?? [];

  return (
    <div className="p-4">
      <h1 className="font-heading text-2xl font-bold text-dark mb-1">Ireland student visa</h1>
      <p className="text-sm text-text-secondary mb-4">7-step process. We've helped 700+ Indian students with 95% success.</p>

      <div className="space-y-3">
        {steps.map((s) => (
          <Card key={s.step} className="!mb-0">
            <div className="flex items-start gap-3 mb-2">
              <span className="w-9 h-9 rounded-full bg-primary text-white text-sm font-bold flex items-center justify-center flex-shrink-0">{s.step}</span>
              <div className="flex-1">
                <h3 className="font-heading font-bold text-dark">{s.title}</h3>
                <Badge variant="gold">{s.timeframe}</Badge>
              </div>
            </div>
            <p className="text-sm text-text-secondary mb-2">{s.description}</p>

            {s.documents && (
              <div className="mt-3">
                <p className="text-xs font-semibold text-dark mb-1">Documents required:</p>
                <ul className="text-xs text-text-secondary list-disc pl-5 space-y-0.5">
                  {s.documents.map((d) => <li key={d}>{d}</li>)}
                </ul>
              </div>
            )}

            {s.tips && (
              <div className="mt-3 bg-primary-light rounded-lg p-2.5">
                <p className="text-xs font-semibold text-primary mb-1">💡 Tips:</p>
                <ul className="text-xs text-text-secondary list-disc pl-5 space-y-0.5">
                  {s.tips.map((t) => <li key={t}>{t}</li>)}
                </ul>
              </div>
            )}
          </Card>
        ))}
      </div>
    </div>
  );
}
