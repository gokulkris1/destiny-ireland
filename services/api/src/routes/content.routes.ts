import { Router } from 'express';
import { VISA_STEPS, CITY_GUIDES, ForumPostSchema } from '@destiny/shared';
import { db } from '../database/db';
import { authenticate, type AuthenticatedRequest } from '../middleware/authenticate';
import type { Response, NextFunction } from 'express';

const router = Router();

router.get('/visa-guide', (_req, res) => {
  res.json({ data: { steps: VISA_STEPS } });
});

router.get('/cities', (_req, res) => {
  res.json({ data: CITY_GUIDES });
});

router.get('/cities/:slug', (req, res) => {
  const city = CITY_GUIDES.find((c) => c.slug === req.params.slug);
  if (!city) return res.status(404).json({ error: 'NotFound', message: 'City not found', statusCode: 404 });
  res.json({ data: city });
});

router.get('/community', async (_req, res, next) => {
  try {
    const result = await db.query(
      'SELECT * FROM community_groups ORDER BY sort_order ASC, members DESC NULLS LAST'
    );
    res.json({
      data: result.rows.map((r: Record<string, unknown>) => ({
        id: r.id, name: r.name, platform: r.platform, members: r.members,
        joinUrl: r.join_url, description: r.description, category: r.category,
      })),
    });
  } catch (err) { next(err); }
});

router.get('/alumni', async (req, res, next) => {
  try {
    const { university, year, field } = req.query as Record<string, string>;
    const params: unknown[] = [];
    const where: string[] = [];
    if (university) { params.push(university); where.push(`u.short_name = $${params.length}`); }
    if (year) { params.push(parseInt(year)); where.push(`a.graduation_year = $${params.length}`); }
    if (field) { params.push(`%${field}%`); where.push(`a.course ILIKE $${params.length}`); }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const result = await db.query(
      `SELECT a.*, u.name AS university_name, u.short_name
       FROM alumni a LEFT JOIN universities u ON u.id = a.university_id
       ${whereSql}
       ORDER BY a.graduation_year DESC LIMIT 100`,
      params
    );
    res.json({
      data: result.rows.map((r: Record<string, unknown>) => ({
        id: r.id, name: r.name, universityId: r.university_id, universityName: r.university_name,
        course: r.course, graduationYear: r.graduation_year, currentEmployer: r.current_employer,
        currentRole: r.current_role, currentCity: r.current_city, linkedinUrl: r.linkedin_url,
        avatarUrl: r.avatar_url, isContactable: r.is_contactable,
      })),
    });
  } catch (err) { next(err); }
});

router.get('/forum', async (req, res, next) => {
  try {
    const { topic, page = '1' } = req.query as Record<string, string>;
    const p = Math.max(1, parseInt(page));
    const limit = 20; const offset = (p - 1) * limit;
    const params: unknown[] = [];
    const where: string[] = [];
    if (topic) { params.push(topic); where.push(`topic = $${params.length}`); }
    const whereSql = where.length ? `WHERE ${where.join(' AND ')}` : '';
    const result = await db.query(
      `SELECT * FROM forum_posts ${whereSql} ORDER BY created_at DESC LIMIT ${limit} OFFSET ${offset}`,
      params
    );
    res.json({
      data: result.rows.map((r: Record<string, unknown>) => ({
        id: r.id, userId: r.user_id, authorName: r.author_name, topic: r.topic,
        question: r.question, answer: r.answer, answeredBy: r.answered_by,
        isOfficialAnswer: r.is_official, upvotes: r.upvotes, createdAt: r.created_at,
      })),
    });
  } catch (err) { next(err); }
});

router.post('/forum', authenticate, async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const parsed = ForumPostSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'ValidationError', message: 'Invalid input', statusCode: 400 });
    const userRes = await db.query('SELECT name FROM users WHERE id = $1', [req.user!.id]);
    const result = await db.query(
      `INSERT INTO forum_posts (user_id, author_name, topic, question)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [req.user!.id, userRes.rows[0]?.name ?? 'Anonymous', parsed.data.topic, parsed.data.question]
    );
    res.status(201).json({ data: result.rows[0] });
  } catch (err) { next(err); }
});

export default router;
