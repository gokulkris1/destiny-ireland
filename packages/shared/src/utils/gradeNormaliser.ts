export type GradeSystem = 'percentage' | 'cgpa_10' | 'cgpa_7' | 'cgpa_4' | 'grade_letter';

export interface NormalisedGrade {
  gpa4: number;         // 0.0–4.0 scale (primary output)
  percentage: number;  // 0–100
  gradeSystem: GradeSystem;
  rawInput: number;
}

/**
 * Convert any Indian grade to normalised GPA (4.0 scale)
 * Reference: WES grade equivalency + common Irish university conversion tables
 */
export function normaliseGrade(raw: number, system: GradeSystem): NormalisedGrade {
  let gpa4: number;
  let percentage: number;

  switch (system) {
    case 'percentage': {
      percentage = Math.max(0, Math.min(100, raw));
      gpa4 = percentageToGpa4(percentage);
      break;
    }
    case 'cgpa_10': {
      // Most common: VTU, Anna University, Osmania, etc.
      const clipped = Math.max(0, Math.min(10, raw));
      percentage = clipped * 9.5; // standard Indian conversion
      gpa4 = percentageToGpa4(percentage);
      break;
    }
    case 'cgpa_7': {
      // Some institutions (BITS Pilani style)
      const clipped = Math.max(0, Math.min(7, raw));
      percentage = (clipped / 7) * 100;
      gpa4 = percentageToGpa4(percentage);
      break;
    }
    case 'cgpa_4': {
      // Already on US scale — some private colleges
      gpa4 = Math.max(0, Math.min(4, raw));
      percentage = gpa4ToPercentage(gpa4);
      break;
    }
    case 'grade_letter': {
      // Not a number — use letter grade parser
      gpa4 = 0;
      percentage = 0;
      break;
    }
    default:
      gpa4 = 0;
      percentage = 0;
  }

  return {
    gpa4: Math.round(gpa4 * 100) / 100,
    percentage: Math.round(percentage * 10) / 10,
    gradeSystem: system,
    rawInput: raw,
  };
}

function percentageToGpa4(pct: number): number {
  // Standard WES/ECTS approximation for Indian degrees
  if (pct >= 90) return 4.0;
  if (pct >= 85) return 3.7;
  if (pct >= 80) return 3.3;
  if (pct >= 75) return 3.0;
  if (pct >= 70) return 2.7;
  if (pct >= 65) return 2.3;
  if (pct >= 60) return 2.0;
  if (pct >= 55) return 1.7;
  if (pct >= 50) return 1.3;
  if (pct >= 45) return 1.0;
  return 0.0;
}

function gpa4ToPercentage(gpa: number): number {
  if (gpa >= 4.0) return 95;
  if (gpa >= 3.7) return 88;
  if (gpa >= 3.3) return 83;
  if (gpa >= 3.0) return 78;
  if (gpa >= 2.7) return 73;
  if (gpa >= 2.3) return 68;
  if (gpa >= 2.0) return 63;
  if (gpa >= 1.7) return 58;
  if (gpa >= 1.3) return 53;
  if (gpa >= 1.0) return 48;
  return 40;
}

export function detectGradeSystem(input: string): GradeSystem {
  const clean = input.trim().toLowerCase();
  if (clean.includes('%')) return 'percentage';
  const num = parseFloat(clean);
  if (isNaN(num)) return 'grade_letter';
  if (num > 10) return 'percentage';
  if (num <= 4 && clean.includes('.')) return 'cgpa_4';
  if (num <= 7 && num > 4) return 'cgpa_7';
  return 'cgpa_10'; // most common default
}

export function formatGrade(grade: NormalisedGrade): string {
  switch (grade.gradeSystem) {
    case 'percentage': return `${grade.percentage.toFixed(1)}%`;
    case 'cgpa_10': return `${grade.rawInput.toFixed(2)} / 10.0`;
    case 'cgpa_7': return `${grade.rawInput.toFixed(2)} / 7.0`;
    case 'cgpa_4': return `${grade.rawInput.toFixed(2)} / 4.0`;
    default: return String(grade.rawInput);
  }
}
