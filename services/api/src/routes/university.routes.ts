import { Router } from 'express';
import { db } from '../database/db';

const router = Router();

const DEFAULT_DISCLAIMER = 'Fees and requirements are indicative. Verify directly with the university.';

function getVerificationNote(lastVerified?: string | null): string {
  if (!lastVerified) return 'This information may be out of date. Please verify directly with the university.';
  const days = Math.floor((Date.now() - new Date(lastVerified).getTime()) / 86400000);
  return days > 90
    ? 'This information may be out of date. Please verify directly with the university.'
    : 'Information verified within the last 90 days from official university sources.';
}

function mapUniversity(row: Record<string, unknown>) {
  const lastVerified = (row.data_last_verified as string | null | undefined) ?? null;
  return {
    id: row.id,
    name: row.name,
    shortName: row.short_name,
    city: row.city,
    province: row.province,
    websiteUrl: row.website_url,
    logoUrl: row.logo_url,
    coverImageUrl: row.cover_image_url,
    qsRanking: row.qs_ranking,
    timesRanking: row.times_ranking,
    totalStudents: row.total_students,
    internationalStudentsPct: row.international_students_pct ? parseFloat(row.international_students_pct as string) : undefined,
    isQqiRecognised: row.is_qqi_recognised,
    description: row.description,
    dataDisclaimer: DEFAULT_DISCLAIMER,
    verificationNote: getVerificationNote(lastVerified),
    lastVerified,
    dataSource: row.data_source,
    courseCount: row.course_count ? parseInt(row.course_count as string) : undefined,
    createdAt: row.created_at,
  };
}

router.get('/', async (req, res, next) => {
  try {
    const { city, search, page = '1', limit = '20' } = req.query as Record<string, string>;
    const p = Math.max(1, parseInt(page));
    const l = Math.min(50, Math.max(1, parseInt(limit)));
    const offset = (p - 1) * l;
    const params: unknown[] = [];
    const where: string[] = [];
    if (city) { params.push(city); where.push(`city = $${params.length}`); }
    if (search) { params.push(`%${search}%`); where.push(`(name ILIKE $${params.length} OR short_name ILIKE $${params.length})`); }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';

    const [data, count] = await Promise.all([
      db.query(
        `SELECT u.*, (SELECT COUNT(*) FROM courses c WHERE c.university_id = u.id AND c.is_active) AS course_count
         FROM universities u ${whereSql}
         ORDER BY COALESCE(qs_ranking, 9999) ASC
         LIMIT ${l} OFFSET ${offset}`,
        params
      ),
      db.query(`SELECT COUNT(*) FROM universities ${whereSql}`, params),
    ]);
    const total = parseInt(count.rows[0].count);
    res.json({
      data: data.rows.map(mapUniversity),
      total, page: p, limit: l, hasNext: offset + data.rows.length < total, hasPrev: p > 1,
    });
  } catch (err) { next(err); }
});

router.get('/:id', async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT u.*, (SELECT COUNT(*) FROM courses c WHERE c.university_id = u.id AND c.is_active) AS course_count
       FROM universities u WHERE u.id = $1`,
      [req.params.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'NotFound', message: 'University not found', statusCode: 404 });
    res.json({ data: mapUniversity(result.rows[0]) });
  } catch (err) { next(err); }
});

router.get('/:id/courses', async (req, res, next) => {
  try {
    const result = await db.query(
      `SELECT * FROM courses WHERE university_id = $1 AND is_active = true ORDER BY name`,
      [req.params.id]
    );
    res.json({ data: result.rows });
  } catch (err) { next(err); }
});

export default router;
