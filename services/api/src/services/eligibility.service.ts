import { computeEligibility } from '@destiny/shared';
import type { StudentProfile, Course, EligibilityResult } from '@destiny/shared';
import { db } from '../database/db';

export class EligibilityService {

  /**
   * Compute eligibility for all active courses for a given user.
   * Stores results in DB and returns sorted list.
   */
  async computeForUser(userId: string): Promise<EligibilityResult[]> {
    // 1. Load student profile
    const profileResult = await db.query(
      `SELECT sp.*, array_agg(DISTINCT f) as field_interests
       FROM student_profiles sp
       LEFT JOIN users u ON u.id = sp.user_id, unnest(u.field_interests) f
       WHERE sp.user_id = $1
       GROUP BY sp.id`,
      [userId]
    );

    if (profileResult.rows.length === 0) {
      return [];
    }

    const profileRow = profileResult.rows[0];
    const student: StudentProfile = {
      id: profileRow.id,
      userId: profileRow.user_id,
      normalisedGpa: profileRow.normalised_gpa ? parseFloat(profileRow.normalised_gpa) : undefined,
      englishScoreType: profileRow.english_score_type,
      englishOverall: profileRow.english_overall ? parseFloat(profileRow.english_overall) : undefined,
      workExperienceMonths: profileRow.work_experience_months ?? 0,
      fieldInterests: profileRow.field_interests?.filter(Boolean) ?? [],
      profileScore: profileRow.profile_score ?? 0,
    };

    // 2. Load all active courses
    const coursesResult = await db.query(
      `SELECT c.*, u.name as university_name, u.short_name, u.city
       FROM courses c
       JOIN universities u ON u.id = c.university_id
       WHERE c.is_active = true
       ORDER BY c.annual_fee_eur ASC`
    );

    const results: EligibilityResult[] = [];

    // 3. Compute and upsert each result
    for (const row of coursesResult.rows) {
      const course: Course = mapRowToCourse(row);
      const result = computeEligibility(student, course);

      await db.query(
        `INSERT INTO eligibility_results (user_id, course_id, match_score, match_status, gap_analysis, improvement_tips, computed_at)
         VALUES ($1, $2, $3, $4, $5, $6, NOW())
         ON CONFLICT (user_id, course_id) DO UPDATE
         SET match_score = $3, match_status = $4, gap_analysis = $5, improvement_tips = $6, computed_at = NOW()`,
        [userId, course.id, result.matchScore, result.matchStatus, JSON.stringify(result.gapAnalysis), result.improvementTips]
      );

      results.push({ ...result, course });
    }

    return results.sort((a, b) => b.matchScore - a.matchScore);
  }

  /**
   * Get cached eligibility results for a user, with optional filters
   */
  async getForUser(userId: string, filters?: { status?: string; field?: string }): Promise<EligibilityResult[]> {
    let query = `
      SELECT er.*, 
        c.id as course_id, c.name, c.nfq_level, c.field_of_study, c.sub_field,
        c.duration_months, c.annual_fee_eur, c.total_fee_eur, c.intakes,
        c.min_gpa, c.min_ielts, c.scholarship_available, c.employment_rate,
        c.avg_graduate_salary_eur, c.modules,
        u.id as university_id, u.name as university_name, u.short_name, u.city
      FROM eligibility_results er
      JOIN courses c ON c.id = er.course_id
      JOIN universities u ON u.id = c.university_id
      WHERE er.user_id = $1
    `;
    const params: (string | number)[] = [userId];
    let paramCount = 2;

    if (filters?.status) {
      query += ` AND er.match_status = $${paramCount++}`;
      params.push(filters.status);
    }
    if (filters?.field) {
      query += ` AND c.field_of_study = $${paramCount++}`;
      params.push(filters.field);
    }

    query += ' ORDER BY er.match_score DESC';

    const result = await db.query(query, params);
    return result.rows.map(row => ({
      courseId: row.course_id,
      matchScore: parseFloat(row.match_score),
      matchStatus: row.match_status,
      gapAnalysis: row.gap_analysis,
      improvementTips: row.improvement_tips,
      computedAt: row.computed_at,
      course: mapRowToCourse(row),
    }));
  }

  /**
   * Check eligibility for a single course (real-time, not cached)
   */
  async checkSingle(userId: string, courseId: string): Promise<EligibilityResult | null> {
    const [profileResult, courseResult] = await Promise.all([
      db.query('SELECT * FROM student_profiles WHERE user_id = $1', [userId]),
      db.query(
        `SELECT c.*, u.name as university_name, u.short_name, u.city
         FROM courses c JOIN universities u ON u.id = c.university_id
         WHERE c.id = $1`, [courseId]
      ),
    ]);

    if (!profileResult.rows.length || !courseResult.rows.length) return null;

    const userResult = await db.query('SELECT field_interests FROM users WHERE id = $1', [userId]);
    const profile: StudentProfile = {
      id: profileResult.rows[0].id,
      userId,
      normalisedGpa: profileResult.rows[0].normalised_gpa ? parseFloat(profileResult.rows[0].normalised_gpa) : undefined,
      englishScoreType: profileResult.rows[0].english_score_type,
      englishOverall: profileResult.rows[0].english_overall ? parseFloat(profileResult.rows[0].english_overall) : undefined,
      workExperienceMonths: profileResult.rows[0].work_experience_months ?? 0,
      fieldInterests: userResult.rows[0]?.field_interests ?? [],
      profileScore: profileResult.rows[0].profile_score ?? 0,
    };

    const course = mapRowToCourse(courseResult.rows[0]);
    return computeEligibility(profile, course);
  }
}

function mapRowToCourse(row: Record<string, unknown>): Course {
  return {
    id: row.course_id as string || row.id as string,
    universityId: row.university_id as string,
    name: row.name as string,
    nfqLevel: row.nfq_level as number,
    fieldOfStudy: row.field_of_study as string,
    subField: row.sub_field as string,
    durationMonths: row.duration_months as number,
    mode: (row.mode as 'full_time') ?? 'full_time',
    annualFeeEur: row.annual_fee_eur as number,
    totalFeeEur: row.total_fee_eur as number,
    intakes: ((row.intakes as string[]) ?? []) as Course['intakes'],
    minGpa: parseFloat(row.min_gpa as string),
    minIelts: parseFloat(row.min_ielts as string),
    workExpRequiredMonths: (row.work_exp_required_months as number) ?? 0,
    modules: typeof row.modules === 'string' ? JSON.parse(row.modules as string) : (row.modules as []) ?? [],
    employmentRate: row.employment_rate ? parseFloat(row.employment_rate as string) : undefined,
    avgGraduateSalaryEur: row.avg_graduate_salary_eur as number,
    scholarshipAvailable: row.scholarship_available as boolean,
    scholarshipDetails: row.scholarship_details as string,
    courseUrl: row.course_url as string,
    createdAt: (row.created_at as Date)?.toISOString() ?? '',
    updatedAt: (row.updated_at as Date)?.toISOString() ?? '',
    university: row.university_name ? {
      id: row.university_id as string,
      name: row.university_name as string,
      shortName: row.short_name as string,
      city: row.city as string,
      websiteUrl: '',
      isQqiRecognised: true,
      createdAt: '',
    } : undefined,
  };
}

export const eligibilityService = new EligibilityService();
