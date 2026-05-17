import { describe, it, expect } from 'vitest';
import { normaliseGrade, detectGradeSystem, formatGrade } from './gradeNormaliser';

describe('normaliseGrade', () => {
  it('converts 75% to 3.0 GPA', () => {
    const r = normaliseGrade(75, 'percentage');
    expect(r.gpa4).toBeCloseTo(3.0, 1);
    expect(r.percentage).toBe(75);
  });

  it('converts 8.5 CGPA (10-scale) → ~80% → ~3.3 GPA', () => {
    const r = normaliseGrade(8.5, 'cgpa_10');
    expect(r.percentage).toBeCloseTo(80.75, 1);
    expect(r.gpa4).toBeCloseTo(3.3, 1);
  });

  it('clips percentage above 100', () => {
    expect(normaliseGrade(110, 'percentage').percentage).toBe(100);
  });

  it('handles CGPA on 4 scale directly', () => {
    expect(normaliseGrade(3.5, 'cgpa_4').gpa4).toBe(3.5);
  });
});

describe('detectGradeSystem', () => {
  it('detects percentage when "%" present', () => {
    expect(detectGradeSystem('78%')).toBe('percentage');
  });
  it('detects percentage when > 10', () => {
    expect(detectGradeSystem('72')).toBe('percentage');
  });
  it('detects 4-scale when number ≤ 4 with decimal', () => {
    expect(detectGradeSystem('3.5')).toBe('cgpa_4');
  });
  it('defaults to 10-scale', () => {
    expect(detectGradeSystem('8.5')).toBe('cgpa_10');
  });
  it('detects letter grade for non-numeric', () => {
    expect(detectGradeSystem('A+')).toBe('grade_letter');
  });
});

describe('formatGrade', () => {
  it('formats percentage', () => {
    const r = normaliseGrade(75, 'percentage');
    expect(formatGrade(r)).toBe('75.0%');
  });
  it('formats CGPA-10', () => {
    const r = normaliseGrade(8.5, 'cgpa_10');
    expect(formatGrade(r)).toBe('8.50 / 10.0');
  });
});
