interface DataDisclaimerProps {
  lastVerified?: string;
  universityUrl?: string;
  isStale?: boolean;
}

export function DataDisclaimer({ lastVerified, universityUrl, isStale }: DataDisclaimerProps) {
  return (
    <div className={`rounded-xl p-3 text-xs leading-relaxed ${isStale ? 'bg-gold-light border border-gold/20' : 'bg-primary-light border border-primary-light2'}`}>
      <p className="text-dark">
        {isStale
          ? 'Warning: This information may be out of date. Please verify directly with the university before applying.'
          : 'Info: Fees and requirements are indicative. Verify directly with the university before applying or paying fees.'}
        {lastVerified && ` Last checked: ${new Date(lastVerified).toLocaleDateString('en-IE', { month: 'long', year: 'numeric' })}.`}
      </p>
      {universityUrl && (
        <a href={universityUrl} target="_blank" rel="noopener noreferrer" className="text-primary font-semibold mt-1 block">
          Verify on university website →
        </a>
      )}
      <p className="text-text-secondary mt-1">
        Can't find what you need?{' '}
        <button className="text-primary font-semibold" onClick={() => window.open('https://wa.me/353874062694', '_blank')}>
          Chat with us 24x7
        </button>
      </p>
    </div>
  );
}
