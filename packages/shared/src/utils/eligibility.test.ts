import { describe, it, expect } from 'vitest';
import { computeEligibility, toIeltsEquivalent, sortByEligibility } from './eligibility';
import type { StudentProfile } from '../types/user';
import type { Course } from '../types/course';

const baseStudent: StudentProfile = {
  id: 'p1',
  userId: 'u1',
  normalisedGpa: 3.2,
  englishScoreType: 'IELTS',
  englishOverall: 6.5,
  workExperienceMonths: 12,
  fieldInterests: ['Computer Science'],
  profileScore: 80,
};

const baseCourse: Course = {
  id: 'c1',
  universityId: 'uni1',
  name: 'MSc Data Science',
  nfqLevel: 9,
  fieldOfStudy: 'Computer Science',
  subField: 'Data Science',
  durationMonths: 12,
  mode: 'full_time',
  annualFeeEur: 15000,
  totalFeeEur: 15000,
  intakes: ['September'],
  minGpa: 3.0,
  minIelts: 6.5,
  workExpRequiredMonths: 0,
  modules: [],
  scholarshipAvailable: false,
  createdAt: '',
  updatedAt: '',
};

describe('computeEligibility', () => {
  it('returns "likely" for a strong match', () => {
    const r = computeEligibility(baseStudent, baseCourse);
    expect(r.matchStatus).toBe('likely');
    expect(r.matchScore).toBeGreaterThanOrEqual(75);
  });

  it('penalises GPA gap', () => {
    const full = computeEligibility(baseStudent, baseCourse);
    const gapped = computeEligibility({ ...baseStudent, normalisedGpa: 2.5 }, baseCourse);
    expect(gapped.gapAnalysis.gpaGap).toBeCloseTo(0.5, 1);
    expect(gapped.matchScore).toBeLessThan(full.matchScore);
    expect(gapped.improvementTips.some((t) => t.toLowerCase().includes('gpa'))).toBe(true);
  });

  it('returns "unlikely" when everything is below requirements', () => {
    const r = computeEligibility(
      { ...baseStudent, normalisedGpa: 1.5, englishOverall: 4.5 },
      { ...baseCourse, minGpa: 3.5, minIelts: 7.5, workExpRequiredMonths: 24 },
    );
    expect(r.matchStatus).toBe('unlikely');
  });

  it('clamps score within bounds', () => {
    const r = computeEligibility(baseStudent, baseCourse);
    expect(r.matchScore).toBeGreaterThanOrEqual(5);
    expect(r.matchScore).toBeLessThanOrEqual(98);
  });

  it('emits improvement tips for likely candidates with no gaps', () => {
    const r = computeEligibility(baseStudent, baseCourse);
    expect(r.improvementTips.length).toBeGreaterThan(0);
  });
});

describe('toIeltsEquivalent', () => {
  it('returns IELTS score as-is', () => {
    expect(toIeltsEquivalent('IELTS', 6.5)).toBe(6.5);
  });
  it('converts TOEFL', () => {
    expect(toIeltsEquivalent('TOEFL', 95)).toBeCloseTo(7.0, 0);
  });
  it('returns undefined when score is missing', () => {
    expect(toIeltsEquivalent('IELTS', undefined)).toBeUndefined();
  });
});

describe('sortByEligibility', () => {
  it('sorts highest-score first and does not mutate input', () => {
    const arr = [
      { courseId: 'a', matchScore: 60, matchStatus: 'borderline' as const, gapAnalysis: {}, improvementTips: [], computedAt: '' },
      { courseId: 'b', matchScore: 90, matchStatus: 'likely' as const, gapAnalysis: {}, improvementTips: [], computedAt: '' },
    ];
    const sorted = sortByEligibility(arr);
    expect(sorted[0].courseId).toBe('b');
    expect(arr[0].courseId).toBe('a');
  });
});
