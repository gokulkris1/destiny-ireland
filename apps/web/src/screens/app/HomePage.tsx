import { Link } from 'react-router-dom';
import { Sparkles, FileText, MapPin, Calendar, Users, Bell, GraduationCap, BookOpen } from 'lucide-react';
import { useProfile, useMatchedCourses, useDocuments } from '../../hooks/useApi';
import { Card } from '../../components/ui/Card';
import { Button } from '../../components/ui/Button';
import { ProgressBar } from '../../components/ui/MatchBar';
import { CourseCard } from '../../components/ui/CourseCard';
import { LoadingSpinner } from '../../components/ui/EmptyState';
import { CONTACT } from '@destiny/shared';

export default function HomePage() {
  const { data: profileData, isLoading: pLoading } = useProfile();
  const { data: matched, isError: matchedError } = useMatchedCourses();
  const { data: docs } = useDocuments();

  const profile = profileData as any;
  const score = profile?.profileScore ?? 0;
  const topMatches = Array.isArray(matched) ? matched.slice(0, 3) : [];
  const docCount = Array.isArray(docs) ? docs.length : 0;

  return (
    <div className="p-4 pb-6">
      <header className="flex items-center justify-between mb-4">
        <div>
          <p className="text-sm text-text-secondary">Welcome back,</p>
          <h1 className="font-heading text-xl font-bold text-dark">{profile?.name ?? 'Student'}</h1>
        </div>
        <Link to="/app/notifications" className="w-10 h-10 rounded-full bg-surface border border-border flex items-center justify-center">
          <Bell size={18} className="text-text-secondary" />
        </Link>
      </header>

      <Card className="mb-4 bg-gradient-to-br from-primary to-primary-2 text-white border-0">
        <div className="flex items-center justify-between mb-2">
          <div>
            <p className="text-xs opacity-90">Your profile score</p>
            <p className="font-heading text-3xl font-bold">{score}<span className="text-base opacity-75">/100</span></p>
          </div>
          <div className="w-12 h-12 rounded-2xl bg-white/15 flex items-center justify-center">
            <Sparkles size={24} />
          </div>
        </div>
        <div className="bg-white/20 rounded-full h-2 overflow-hidden">
          <div className="bg-gold h-full transition-all" style={{ width: `${score}%` }} />
        </div>
        <Link to="/app/profile" className="block mt-3 text-xs underline opacity-95">Improve your score →</Link>
      </Card>

      <div className="grid grid-cols-2 gap-3 mb-5">
        <Link to="/app/profile/upload" className="card !mb-0 flex flex-col items-center text-center py-5">
          <FileText size={22} className="text-primary mb-1.5" />
          <p className="text-xs font-semibold text-dark">Upload docs</p>
          <p className="text-[10px] text-text-light">{docCount} on file</p>
        </Link>
        <Link to="/app/explore" className="card !mb-0 flex flex-col items-center text-center py-5">
          <BookOpen size={22} className="text-primary mb-1.5" />
          <p className="text-xs font-semibold text-dark">Explore courses</p>
        </Link>
        <Link to="/app/consult" className="card !mb-0 flex flex-col items-center text-center py-5">
          <Calendar size={22} className="text-gold mb-1.5" />
          <p className="text-xs font-semibold text-dark">Book consult</p>
        </Link>
        <Link to="/app/visa" className="card !mb-0 flex flex-col items-center text-center py-5">
          <MapPin size={22} className="text-info mb-1.5" />
          <p className="text-xs font-semibold text-dark">Visa guide</p>
        </Link>
      </div>

      <section className="mb-5">
        <div className="flex items-center justify-between mb-2">
          <h2 className="font-heading font-bold text-dark">Top matches for you</h2>
          <Link to="/app/explore" className="text-xs text-primary font-semibold">See all</Link>
        </div>
        {pLoading ? <LoadingSpinner /> : topMatches.length === 0 ? (
          <Card className="text-center">
            <GraduationCap size={28} className="text-text-light mx-auto mb-2" />
            <p className="text-sm text-text-secondary mb-3">Upload your documents to see matched courses.</p>
            <Link to="/app/profile/upload"><Button size="sm">Upload now</Button></Link>
          </Card>
        ) : (
          topMatches.map((m) => (m.course ? <CourseCard key={m.courseId} course={m.course} eligibility={m} /> : null))
        )}
      </section>

      <Card className="mb-5 bg-gradient-to-r from-gold-light to-white border-gold/50">
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs text-text-secondary mb-1">Premium Support</p>
            <p className="font-heading text-base font-bold text-dark">Want expert help for admits + visa?</p>
            <p className="text-xs text-text-secondary mt-1">Upgrade to Destiny Pro for strategy, document review, and priority support.</p>
          </div>
          <span className="text-xl" aria-hidden>✨</span>
        </div>
        <div className="grid grid-cols-2 gap-2 mt-3">
          <Link to="/pricing"><Button fullWidth variant="outline" size="sm">View Pricing</Button></Link>
          <Link to="/app/consult"><Button fullWidth size="sm">Book Pro Call</Button></Link>
        </div>
      </Card>

      <Card className="bg-primary-light border-primary-light2">
        <div className="flex items-center gap-3">
          <Users size={22} className="text-primary" />
          <div className="flex-1">
            <p className="font-semibold text-sm text-dark">Need a hand?</p>
            <p className="text-xs text-text-secondary">WhatsApp our team — we usually reply within 1hr.</p>
          </div>
          <a href={`https://wa.me/${CONTACT.whatsappIN.replace(/[^0-9]/g, '')}`} target="_blank" rel="noreferrer">
            <Button size="sm" variant="gold">Chat</Button>
          </a>
        </div>
      </Card>
    </div>
  );
}
