import { Link } from 'react-router-dom';
import { Check, Globe2, FileText, Sparkles, Users } from 'lucide-react';
import { Button } from '../components/ui/Button';
import { Logo } from '../components/ui/Logo';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-bg">
      <header className="bg-primary py-14 px-6 relative overflow-hidden">
        {/* Celtic shamrock background motif */}
        <div className="absolute inset-0 opacity-5 pointer-events-none select-none" aria-hidden>
          <div className="absolute top-2 right-4 text-[120px] leading-none">☘️</div>
          <div className="absolute bottom-2 left-2 text-[80px] leading-none">🍀</div>
        </div>

        <div className="max-w-md mx-auto">
          <Logo size="md" light />

          <h1 className="font-heading text-3xl font-bold text-white mt-6 mb-2 leading-tight">
            <span className="text-gold/80 text-sm font-normal tracking-widest block mb-1">FÁILTE · WELCOME</span>
            Study in Ireland —<br />
            <span className="text-gold">Your Future Starts</span><br />
            at the Emerald Isle 🍀
          </h1>

          <p className="text-white/80 text-sm mb-6 leading-relaxed">
            Since 2013, Destiny Ireland has guided hundreds of Indian students to Trinity College, UCD, UCC and top Irish universities. From Mumbai to Dublin — we've got you.
          </p>

          <div className="flex flex-wrap gap-2">
            {[
              '95% Visa Success',
              '11 Years Experience',
              'Based in Ireland Since 2013',
              'Free Consultation',
            ].map((b) => (
              <span key={b} className="bg-white/15 text-white text-xs px-3 py-1.5 rounded-full font-medium">{b}</span>
            ))}
          </div>

          <p className="text-center text-white/70 text-xs mt-8">
            Available in India and Ireland
          </p>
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
          <h3 className="font-heading font-bold text-base mb-3">Conas a oibríonn sé · How it works</h3>
          <ol className="space-y-2 text-sm">
            {['Sign up & complete onboarding', 'Upload your academic documents', 'Get matched with eligible courses', 'Book your free consultation'].map((t, i) => (
              <li key={t} className="flex gap-3">
                <span className="w-6 h-6 rounded-full bg-primary text-white text-xs font-bold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                <span className="pt-0.5">{t}</span>
              </li>
            ))}
          </ol>
        </section>

        <section className="card border-primary-light2 bg-primary-light">
          <h3 className="font-heading font-bold text-base text-dark mb-2">Make it outcome-focused</h3>
          <p className="text-sm text-text-secondary mb-3">
            Free tools help you explore. Paid support helps you execute with fewer mistakes and faster admit momentum.
          </p>
          <div className="grid grid-cols-3 gap-2 text-center mb-3">
            <div className="bg-white rounded-lg p-2">
              <p className="text-[10px] text-text-light">Starter</p>
              <p className="font-bold text-dark text-sm">Free</p>
            </div>
            <div className="bg-white rounded-lg p-2 border border-gold/40">
              <p className="text-[10px] text-text-light">Destiny Pro</p>
              <p className="font-bold text-dark text-sm">EUR 149</p>
            </div>
            <div className="bg-white rounded-lg p-2">
              <p className="text-[10px] text-text-light">Done-With-You</p>
              <p className="font-bold text-dark text-sm">EUR 349</p>
            </div>
          </div>
          <Link to="/pricing"><Button fullWidth variant="gold">See Plans & Inclusions</Button></Link>
        </section>

        <div className="space-y-2">
          <Link to="/auth/register"><Button fullWidth size="lg"><Check size={18} /> Get started</Button></Link>
          <Link to="/auth/login"><Button fullWidth variant="outline" size="lg">I already have an account</Button></Link>
        </div>

        <footer className="text-center text-xs text-text-light py-4">
          🍀 © {new Date().getFullYear()} Destiny Ireland · destinyireland.in<br />
          <span className="opacity-70">Is ar scáth a chéile a mhaireann na daoine</span>
        </footer>
      </main>
    </div>
  );
}
