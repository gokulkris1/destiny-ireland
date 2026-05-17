import { Link } from 'react-router-dom';
import { Bookmark, MapPin, Euro, Calendar } from 'lucide-react';
import { formatFeeEUR, formatFeeINR, type Course, type EligibilityResult } from '@destiny/shared';
import { Card } from './Card';
import { Badge } from './Badge';
import { MatchBar } from './MatchBar';

interface CourseCardProps {
  course: Course;
  eligibility?: EligibilityResult;
  isShortlisted?: boolean;
  onShortlist?: () => void;
}

export function CourseCard({ course, eligibility, isShortlisted, onShortlist }: CourseCardProps) {
  return (
    <Card className="mb-3 hover:shadow-md transition-shadow">
      <Link to={`/app/course/${course.id}`} className="block">
        <div className="flex items-start justify-between gap-2 mb-2">
          <div className="flex-1 min-w-0">
            <h3 className="font-heading font-bold text-dark text-base leading-tight">{course.name}</h3>
            <p className="text-xs text-text-secondary mt-0.5 flex items-center gap-1">
              {course.university?.shortName ?? 'University'}
              {course.university?.city && (<><span>·</span><MapPin size={11} />{course.university.city}</>)}
            </p>
          </div>
          <button
            onClick={(e) => { e.preventDefault(); onShortlist?.(); }}
            aria-label={isShortlisted ? 'Remove from shortlist' : 'Add to shortlist'}
            className={`p-1.5 rounded-full ${isShortlisted ? 'bg-gold-light text-gold-dark' : 'bg-gray-100 text-text-light'}`}
          >
            <Bookmark size={16} fill={isShortlisted ? 'currentColor' : 'none'} />
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 mb-2">
          <Badge variant="green"><Euro size={10} /> {formatFeeEUR(course.annualFeeEur)}/yr</Badge>
          <Badge variant="gold">≈ {formatFeeINR(course.annualFeeEur)}</Badge>
          <Badge variant="blue"><Calendar size={10} /> {course.durationMonths}mo</Badge>
          {course.intakes.slice(0, 2).map((i) => (<Badge key={i} variant="gold">{i}</Badge>))}
        </div>

        {eligibility && (
          <div className="mt-2">
            <div className="flex items-center justify-between text-xs mb-1">
              <span className="text-text-secondary">Match score</span>
              <span className="font-bold text-dark">{eligibility.matchScore}%</span>
            </div>
            <MatchBar score={eligibility.matchScore} />
          </div>
        )}
      </Link>
    </Card>
  );
}
