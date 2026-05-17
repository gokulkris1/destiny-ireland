import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronRight } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { Logo } from '../components/ui/Logo';
import { useAppStore } from '../store';

const STEPS = [
  {
    title: 'Welcome to Destiny Ireland',
    body: 'Your AI-powered guide to studying in Ireland. We match you to courses, decode visas, and connect you with the community.',
  },
  {
    title: 'Tell us about you',
    body: 'Add your current education level and target programme so we can personalise course matches.',
  },
  {
    title: 'Upload, match, apply',
    body: 'Upload marksheets to compute your GPA, instantly see eligible courses, and book a free counsellor session.',
  },
];

export default function OnboardingPage() {
  const [step, setStep] = useState(0);
  const navigate = useNavigate();
  const { setOnboardingComplete } = useAppStore();

  function next() {
    if (step < STEPS.length - 1) setStep(step + 1);
    else { setOnboardingComplete(); navigate('/auth/register'); }
  }

  const s = STEPS[step];
  return (
    <div className="min-h-screen bg-bg flex flex-col p-6 max-w-md mx-auto">
      <div className="mb-4 pt-2">
        <Logo size="sm" />
      </div>
      <div className="flex gap-2 mb-8 pt-6">
        {STEPS.map((_, i) => (
          <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-primary' : 'bg-gray-200'}`} />
        ))}
      </div>

      <Card className="flex-1 flex flex-col justify-center">
        <h1 className="font-heading text-2xl font-bold text-dark mb-3">{s.title}</h1>
        <p className="text-text-secondary text-base">{s.body}</p>
      </Card>

      <div className="mt-6 space-y-2">
        <Button fullWidth onClick={next} size="lg">
          {step === STEPS.length - 1 ? 'Get started' : 'Next'}
          <ChevronRight size={16} />
        </Button>
        <button className="text-text-light text-sm w-full py-2" onClick={() => navigate('/auth/register')}>Skip</button>
      </div>
    </div>
  );
}
