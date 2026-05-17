import { Link } from 'react-router-dom';
import { Check, Globe2, FileText, Sparkles, Users } from 'lucide-react';
import { Button } from '../components/ui/Button';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg">
      <header className="bg-primary text-white py-16 px-6">
        <div className="max-w-md mx-auto text-center">
          <div className="w-16 h-16 rounded-2xl bg-white/15 flex items-center justify-center mx-auto mb-4">
            <span className="font-heading font-bold text-2xl">DI</span>
          </div>
          <h1 className="font-heading text-3xl font-bold mb-2">Destiny Ireland</h1>
          <p className="text-primary-light text-base mb-6">
            Study in Ireland — A World of Opportunities Awaits You!
          </p>
          <div className="flex justify-center gap-2 text-xs">
            <span className="badge badge-gold">95% Visa Success</span>
            <span className="badge badge-gold">11 Years Experience</span>
          </div>
        </div>
      </header>

      <main className="max-w-md mx-auto px-6 py-8 space-y-6">
        <section>
          <h2 className="font-heading text-xl font-bold text-dark mb-3">Why students choose us</h2>
          <ul className="space-y-2">
            {[
              { icon: <Sparkles size={18} />, text: 'AI-matched Irish university courses' },
              { icon: <FileText size={18} />, text: 'Instant document & grade extraction' },
              { icon: <Globe2 size={18} />, text: 'Complete visa & city guides' },
              { icon: <Users size={18} />, text: 'Indian student community & alumni' },
            ].map((f) => (
              <li key={f.text} className="card flex items-center gap-3 !mb-0">
                <span className="w-9 h-9 rounded-full bg-primary-light text-primary flex items-center justify-center">{f.icon}</span>
                <span className="text-sm text-dark">{f.text}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card">
          <h3 className="font-heading font-bold text-base mb-3">How it works</h3>
          <ol className="space-y-2 text-sm">
            {['Sign up & complete onboarding', 'Upload your academic documents', 'Get matched with eligible courses', 'Book your free consultation'].map((t, i) => (
              <li key={t} className="flex gap-3">
                <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                <span className="pt-0.5">{t}</span>
              </li>
            ))}
          </ol>
        </section>

        <div className="space-y-2">
          <Link to="/auth/register"><Button fullWidth size="lg"><Check size={18} /> Get started</Button></Link>
          <Link to="/auth/login"><Button fullWidth variant="outline" size="lg">I already have an account</Button></Link>
        </div>

        <footer className="text-center text-xs text-text-light py-4">
          © {new Date().getFullYear()} Destiny Ireland · destinyireland.in
        </footer>
      </main>
    </div>
  );
}
