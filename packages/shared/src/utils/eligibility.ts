import type { StudentProfile } from '../types/user';
import type { Course, EligibilityResult, MatchStatus } from '../types/course';
import type { EnglishTestType } from '../types/user';

export function computeEligibility(student: StudentProfile, course: Course): EligibilityResult {
  let score = 0;
  const gaps: EligibilityResult['gapAnalysis'] = {};
  const tips: string[] = [];

  // GPA Component — 40 points
  if (student.normalisedGpa !== undefined) {
    if (student.normalisedGpa >= course.minGpa) {
      score += 40;
    } else {
      const gap = course.minGpa - student.normalisedGpa;
      gaps.gpaGap = gap;
      score += Math.max(0, 40 - (gap * 20));
      tips.push(`Your GPA is ${gap.toFixed(2)} below the minimum. Consider a preparatory course or additional qualifications.`);
    }
  } else {
    score += 20; // partial credit — not yet entered
  }

  // English Proficiency — 30 points
  const ieltsEquiv = toIeltsEquivalent(student.englishScoreType, student.englishOverall);
  if (ieltsEquiv !== undefined) {
    if (ieltsEquiv >= course.minIelts) {
      score += 30;
    } else {
      const gap = course.minIelts - ieltsEquiv;
      gaps.englishGap = gap;
      score += Math.max(0, 30 - (gap * 15));
      tips.push(`Your English score needs improvement. Retake IELTS targeting ${course.minIelts}+ overall.`);
    }
  } else {
    score += 15; // partial credit
  }

  // Work Experience — 15 points
  if (course.workExpRequiredMonths === 0) {
    score += 15;
  } else if (student.workExperienceMonths >= course.workExpRequiredMonths) {
    score += 15;
  } else {
    const gap = course.workExpRequiredMonths - student.workExperienceMonths;
    gaps.workExpGap = gap;
    score += Math.max(0, 15 - (gap / 6) * 5);
    const yearsGap = (gap / 12).toFixed(1);
    tips.push(`${yearsGap} more years of work experience needed. Consider internships or relevant roles.`);
  }

  // Field Alignment — 15 points
  const fieldMatch = student.fieldInterests.some(
    f => course.fieldOfStudy.toLowerCase().includes(f.toLowerCase()) ||
         f.toLowerCase().includes(course.fieldOfStudy.toLowerCase())
  );
  const subFieldMatch = student.fieldInterests.some(
    f => course.subField.toLowerCase().includes(f.toLowerCase())
  );
  if (fieldMatch) {
    score += 15;
  } else if (subFieldMatch) {
    score += 8;
  } else if (student.fieldInterests.length === 0) {
    score += 8; // neutral if not set
  }

  const finalScore = Math.min(98, Math.max(5, Math.round(score)));
  const matchStatus: MatchStatus = finalScore >= 75 ? 'likely' : finalScore >= 50 ? 'borderline' : 'unlikely';

  if (matchStatus === 'likely' && tips.length === 0) {
    tips.push('Strong match! Prepare a compelling SOP and apply before the deadline.');
  } else if (matchStatus === 'borderline') {
    tips.push("You're close! A strong Statement of Purpose and references can bridge the gap.");
  }

  return {
    courseId: course.id,
    matchScore: finalScore,
    matchStatus,
    gapAnalysis: gaps,
    improvementTips: tips,
    computedAt: new Date().toISOString(),
  };
}

export function toIeltsEquivalent(type: EnglishTestType | undefined, score: number | undefined): number | undefined {
  if (!type || score === undefined) return undefined;
  switch (type) {
    case 'IELTS': return score;
    case 'TOEFL': return Math.round(((score - 32) / 9) * 10) / 10;
    case 'PTE': return Math.round((score / 10) * 10) / 10;
    case 'Duolingo': return Math.round((score / 25) * 10) / 10;
    default: return undefined;
  }
}

export function sortByEligibility(results: EligibilityResult[]): EligibilityResult[] {
  return [...results].sort((a, b) => b.matchScore - a.matchScore);
}
