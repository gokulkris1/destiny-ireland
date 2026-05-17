interface MatchBarProps {
  score: number;
  showLabel?: boolean;
}

export function MatchBar({ score, showLabel }: MatchBarProps) {
  const color = score >= 75 ? 'bg-primary' : score >= 50 ? 'bg-gold' : 'bg-error';
  const label = score >= 75 ? 'Likely' : score >= 50 ? 'Borderline' : 'Unlikely';
  return (
    <div className="w-full">
      <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
        <div className={`${color} h-full rounded-full transition-all`} style={{ width: `${Math.max(2, Math.min(100, score))}%` }} />
      </div>
      {showLabel && <p className="text-[10px] text-text-light mt-1">{label} · {score}%</p>}
    </div>
  );
}

export function ProgressBar({ value, color = 'primary' }: { value: number; color?: 'primary' | 'gold' }) {
  return (
    <div className="h-2 rounded-full bg-gray-200 overflow-hidden">
      <div
        className={`${color === 'gold' ? 'bg-gold' : 'bg-primary'} h-full rounded-full transition-all`}
        style={{ width: `${Math.max(0, Math.min(100, value))}%` }}
      />
    </div>
  );
}
