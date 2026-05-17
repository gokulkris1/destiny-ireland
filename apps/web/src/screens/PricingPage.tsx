import { Link } from 'react-router-dom';
import { CheckCircle2, ShieldCheck, Sparkles, PhoneCall } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';

const plans = [
  {
    id: 'starter',
    name: 'Starter',
    price: 'Free',
    subtitle: 'For exploration and shortlisting',
    features: [
      'Course discovery and filters',
      'Eligibility hints and shortlist',
      'Visa and city guides',
      'Community access',
    ],
    cta: 'Start Free',
    to: '/auth/register',
    highlighted: false,
  },
  {
    id: 'pro',
    name: 'Destiny Pro',
    price: 'EUR 149',
    subtitle: 'One-time, per application cycle',
    features: [
      '1:1 counsellor strategy session',
      'Document quality review and fixes',
      'Final shortlist with admit strategy',
      'Visa file readiness checklist',
      'Priority WhatsApp support',
    ],
    cta: 'Upgrade To Pro',
    to: '/app/consult',
    highlighted: true,
  },
  {
    id: 'elite',
    name: 'Done-With-You',
    price: 'EUR 349',
    subtitle: 'High-touch support till submission',
    features: [
      'Everything in Destiny Pro',
      'SOP and profile storytelling support',
      'Application submission guidance',
      'Weekly accountability check-ins',
      'Priority escalation support',
    ],
    cta: 'Talk To Advisor',
    to: '/app/consult',
    highlighted: false,
  },
] as const;

export default function PricingPage() {
  return (
    <div className="min-h-screen bg-bg">
      <header className="bg-gradient-to-br from-primary to-primary2 text-white px-6 py-12 relative overflow-hidden">
        <div className="absolute top-2 right-4 text-6xl opacity-15 select-none" aria-hidden>☘️</div>
        <div className="max-w-md mx-auto">
          <p className="text-xs tracking-wider opacity-80 mb-2">PRICING THAT PAYS FOR ITSELF</p>
          <h1 className="font-heading text-3xl font-bold leading-tight">Choose the support level that gets you to Ireland faster</h1>
          <p className="text-sm text-white/85 mt-3">From free planning to premium hand-holding, pick what matches your risk level and timeline.</p>
        </div>
      </header>

      <main className="max-w-md mx-auto p-6 space-y-4">
        {plans.map((plan) => (
          <Card
            key={plan.id}
            className={plan.highlighted ? 'border-primary2 ring-2 ring-primary-light2 !mb-0' : '!mb-0'}
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <div>
                <h2 className="font-heading text-lg font-bold text-dark">{plan.name}</h2>
                <p className="text-xs text-text-secondary">{plan.subtitle}</p>
              </div>
              {plan.highlighted && <Badge variant="gold">Most Popular</Badge>}
            </div>

            <p className="font-heading text-2xl font-bold text-primary mb-3">{plan.price}</p>

            <ul className="space-y-1.5 mb-4">
              {plan.features.map((feature) => (
                <li key={feature} className="text-sm text-dark flex items-start gap-2">
                  <CheckCircle2 size={16} className="text-primary mt-0.5 flex-shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>

            <Link to={plan.to}>
              <Button fullWidth variant={plan.highlighted ? 'primary' : 'outline'}>
                {plan.highlighted ? <Sparkles size={16} /> : <PhoneCall size={16} />}
                {plan.cta}
              </Button>
            </Link>
          </Card>
        ))}

        <Card className="bg-primary-light border-primary-light2 !mb-0">
          <div className="flex items-start gap-2">
            <ShieldCheck size={20} className="text-primary mt-0.5" />
            <div>
              <p className="font-semibold text-sm text-dark">Value Promise</p>
              <p className="text-xs text-text-secondary mt-0.5">
                If we do not help you leave with an actionable application plan in your first Pro session,
                we credit that session fee back to your account.
              </p>
            </div>
          </div>
        </Card>

        <section className="card !mb-0">
          <h3 className="font-heading font-bold text-dark mb-2">Why users pay</h3>
          <ul className="text-sm text-text-secondary space-y-1.5 list-disc pl-5">
            <li>Clear application strategy instead of random trial-and-error.</li>
            <li>Lower rejection risk from avoidable mistakes.</li>
            <li>Faster decisions with accountability and expert review.</li>
          </ul>
        </section>

        <div className="grid grid-cols-2 gap-2 pt-1">
          <Link to="/auth/register"><Button fullWidth variant="outline">Continue Free</Button></Link>
          <Link to="/app/consult"><Button fullWidth>Book Paid Session</Button></Link>
        </div>
      </main>
    </div>
  );
}
