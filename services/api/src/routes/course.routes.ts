import { Router } from 'express';
import { db } from '../database/db';
import { eligibilityService } from '../services/eligibility.service';
import type { AuthenticatedRequest } from '../middleware/authenticate';
import type { Response, NextFunction } from 'express';

const router = Router();

const DEFAULT_DISCLAIMER = 'Fees and requirements are indicative. Verify directly with the university.';

function getVerificationNote(lastVerified?: string | null): string {
  if (!lastVerified) return 'This information may be out of date. Please verify directly with the university.';
  const days = Math.floor((Date.now() - new Date(lastVerified).getTime()) / 86400000);
  return days > 90
    ? 'This information may be out of date. Please verify directly with the university.'
    : 'Information verified within the last 90 days from official university sources.';
}

function mapCourse(row: Record<string, unknown>) {
  const lastVerified = (row.data_last_verified as string | null | undefined) ?? null;
  return {
    id: row.id,
    universityId: row.university_id,
    name: row.name,
    nfqLevel: row.nfq_level,
    fieldOfStudy: row.field_of_study,
    subField: row.sub_field,
    durationMonths: row.duration_months,
    mode: row.mode,
    annualFeeEur: row.annual_fee_eur,
    totalFeeEur: row.total_fee_eur,
    intakes: row.intakes ?? [],
    minGpa: parseFloat(row.min_gpa as string),
    minIelts: parseFloat(row.min_ielts as string),
    minPte: row.min_pte,
    minToefl: row.min_toefl,
    workExpRequiredMonths: row.work_exp_required_months ?? 0,
    modules: typeof row.modules === 'string' ? JSON.parse(row.modules as string) : (row.modules ?? []),
    employmentRate: row.employment_rate ? parseFloat(row.employment_rate as string) : undefined,
    avgGraduateSalaryEur: row.avg_graduate_salary_eur,
    scholarshipAvailable: row.scholarship_available,
    scholarshipDetails: row.scholarship_details,
    applicationDeadlineJan: row.application_deadline_jan,
    applicationDeadlineApr: row.application_deadline_apr,
    applicationDeadlineSept: row.application_deadline_sept,
    courseUrl: row.course_url,
    dataDisclaimer: DEFAULT_DISCLAIMER,
    verificationNote: getVerificationNote(lastVerified),
    lastVerified,
    dataSource: row.data_source,
    universityUrl: row.university_website,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    university: row.university_name ? {
      id: row.university_id,
      name: row.university_name,
      shortName: row.short_name,
      city: row.city,
      logoUrl: row.logo_url,
      websiteUrl: row.university_website,
    } : undefined,
  };
}

// /courses/matched MUST be declared before /courses/:id
router.get('/matched', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized', message: 'Auth required', statusCode: 401 });
    const results = await eligibilityService.getForUser(req.user.id);
    res.json({ data: results });
  } catch (err) { next(err); }
});

router.post('/compare', async (req, res, next) => {
  try {
    const { courseIds } = req.body as { courseIds: string[] };
    if (!Array.isArray(courseIds) || courseIds.length === 0) {
      return res.status(400).json({ error: 'ValidationError', message: 'courseIds required', statusCode: 400 });
    }
    const result = await db.query(
      `SELECT c.*, u.name AS university_name, u.short_name, u.city, u.logo_url, u.website_url AS university_website
       FROM courses c JOIN universities u ON u.id = c.university_id
       WHERE c.id = ANY($1::uuid[])`,
      [courseIds]
    );
    res.json({ data: { courses: result.rows.map(mapCourse), eligibility: {} } });
  } catch (err) { next(err); }
});

router.get('/', async (req, res, next) => {
  try {
    const {
      field, subField, level, intake, feeMax, feeMin, search, uniId,
      city, scholarshipOnly, mode, page = '1', limit = '20',
    } = req.query as Record<string, string>;
    const p = Math.max(1, parseInt(page));
    const l = Math.min(50, Math.max(1, parseInt(limit)));
    const offset = (p - 1) * l;
    const params: unknown[] = [];
    const where: string[] = ['c.is_active = true'];
    if (field) { params.push(field); where.push(`c.field_of_study = $${params.length}`); }
    if (subField) { params.push(subField); where.push(`c.sub_field = $${params.length}`); }
    if (level) { params.push(parseInt(level)); where.push(`c.nfq_level = $${params.length}`); }
    if (intake) { params.push(intake); where.push(`$${params.length} = ANY(c.intakes)`); }
    if (feeMax) { params.push(parseInt(feeMax)); where.push(`c.annual_fee_eur <= $${params.length}`); }
    if (feeMin) { params.push(parseInt(feeMin)); where.push(`c.annual_fee_eur >= $${params.length}`); }
    if (uniId) { params.push(uniId); where.push(`c.university_id = $${params.length}`); }
    if (city) { params.push(city); where.push(`u.city = $${params.length}`); }
    if (scholarshipOnly === 'true') where.push('c.scholarship_available = true');
    if (mode) { params.push(mode); where.push(`c.mode = $${params.length}`); }
    if (search) {
      params.push(`%${search}%`);
      where.push(`(c.name ILIKE $${params.length} OR c.sub_field ILIKE $${params.length})`);
    }
    const whereSql = `WHERE ${where.join(' AND ')}`;

    const [data, count] = await Promise.all([
      db.query(
        `SELECT c.*, u.name AS university_name, u.short_name, u.city, u.logo_url, u.website_url AS university_website
         FROM courses c JOIN universities u ON u.id = c.university_id
         ${whereSql}
         ORDER BY c.annual_fee_eur ASC
         LIMIT ${l} OFFSET ${offset}`,
        params
      ),
      db.query(`SELECT COUNT(*) FROM courses c JOIN universities u ON u.id = c.university_id ${whereSql}`, params),
    ]);
    const total = parseInt(count.rows[0].count);
    res.json({
      data: data.rows.map(mapCourse),
      total, page: p, limit: l, hasNext: offset + data.rows.length < total, hasPrev: p > 1,
    });
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT c.*, u.name AS university_name, u.short_name, u.city, u.logo_url, u.website_url AS university_website
       FROM courses c JOIN universities u ON u.id = c.university_id
       WHERE c.id = $1`,
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'NotFound', message: 'Course not found', statusCode: 404 });
    res.json({ data: mapCourse(result.rows[0]) });
  } catch (err) { next(err); }
});

export default router;
