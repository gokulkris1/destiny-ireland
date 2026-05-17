import { useQuery } from '@tanstack/react-query';
import { useNavigate } from 'react-router-dom';
import { ChevronLeft } from 'lucide-react';
import api from '../../utils/api';
import { Card } from '../../components/ui/Card';
import { Badge } from '../../components/ui/Badge';
import { LoadingSpinner, EmptyState } from '../../components/ui/EmptyState';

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
  const navigate = useNavigate();
  const { data, isLoading } = useQuery({
    queryKey: ['visa-guide'],
    queryFn: () => api.get<{ steps: VisaStep[] }>('/content/visa-guide'),
  });

  if (isLoading) return <LoadingSpinner />;
  const steps = data?.steps ?? [];

  return (
    <div className="p-4">
      <button onClick={() => navigate(-1)} className="inline-flex items-center text-text-secondary text-sm mb-3"><ChevronLeft size={16} /> Back</button>
      <h1 className="font-heading text-2xl font-bold text-dark mb-1">Ireland student visa</h1>
      <p className="text-sm text-text-secondary mb-4">7-step process. We've helped 700+ Indian students with 95% success.</p>

      {!steps.length ? (
        <EmptyState title="Visa guide loading" description="Our visa guide is being updated. Please check back shortly." />
      ) : (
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

              {s.documents && s.documents.length > 0 && (
                <div className="mt-3">
                  <p className="text-xs font-semibold text-dark mb-1">Documents required:</p>
                  <ul className="text-xs text-text-secondary list-disc pl-5 space-y-0.5">
                    {s.documents.map((d) => <li key={d}>{d}</li>)}
                  </ul>
                </div>
              )}

              {s.contacts && Object.keys(s.contacts).length > 0 && (
                <div className="mt-3">
                  <p className="text-xs font-semibold text-dark mb-1">Contacts:</p>
                  <dl className="text-xs text-text-secondary space-y-0.5">
                    {Object.entries(s.contacts).map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-2">
                        <dt className="text-text-secondary">{k}</dt>
                        <dd className="font-medium text-dark truncate">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {s.registrationInfo && Object.keys(s.registrationInfo).length > 0 && (
                <div className="mt-3 bg-info-light rounded-lg p-2.5">
                  <p className="text-xs font-semibold text-info mb-1">Registration info:</p>
                  <dl className="text-xs text-text-secondary space-y-0.5">
                    {Object.entries(s.registrationInfo).map(([k, v]) => (
                      <div key={k} className="flex justify-between gap-2">
                        <dt>{k}</dt>
                        <dd className="font-medium">{v}</dd>
                      </div>
                    ))}
                  </dl>
                </div>
              )}

              {s.tips && s.tips.length > 0 && (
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
      )}
    </div>
  );
}
