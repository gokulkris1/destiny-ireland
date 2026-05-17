import { computeEligibility, toIeltsEquivalent, sortByEligibility } from '@destiny/shared';
import type { StudentProfile, Course } from '@destiny/shared';

const baseStudent: StudentProfile = {
  id: 'p', userId: 'u', normalisedGpa: 3.5, englishScoreType: 'IELTS', englishOverall: 7,
  workExperienceMonths: 24, fieldInterests: ['Data Science'], profileScore: 80,
};
const baseCourse: Course = {
  id: 'c', universityId: 'u', name: 'MSc DS', nfqLevel: 9,
  fieldOfStudy: 'Data Science', subField: 'AI', durationMonths: 12, mode: 'full_time',
  annualFeeEur: 14000, totalFeeEur: 14000, intakes: ['September'],
  minGpa: 3.0, minIelts: 6.5, workExpRequiredMonths: 0, modules: [],
  scholarshipAvailable: false, createdAt: '', updatedAt: '',
};

describe('API ↔ shared eligibility', () => {
  it('returns "likely" for a strong applicant', () => {
    const r = computeEligibility(baseStudent, baseCourse);
    expect(r.matchStatus).toBe('likely');
    expect(r.matchScore).toBeGreaterThanOrEqual(75);
  });

  it('TOEFL is converted to IELTS-equivalent', () => {
    expect(toIeltsEquivalent('TOEFL', 95)).toBeCloseTo(7.0, 0);
  });

  it('sortByEligibility produces a stable descending order', () => {
    const arr = [
      computeEligibility({ ...baseStudent, normalisedGpa: 2.0 }, baseCourse),
      computeEligibility(baseStudent, baseCourse),
    ];
    const sorted = sortByEligibility(arr);
    expect(sorted[0].matchScore).toBeGreaterThanOrEqual(sorted[1].matchScore);
  });
});

