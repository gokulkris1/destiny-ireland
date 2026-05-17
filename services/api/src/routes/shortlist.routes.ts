import { Router } from 'express';
import { ShortlistAddSchema } from '@destiny/shared';
import { db } from '../database/db';
import type { AuthenticatedRequest } from '../middleware/authenticate';
import type { Response, NextFunction } from 'express';

const router = Router();

router.get('/', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await db.query(
      `SELECT s.*, c.name, c.field_of_study, c.sub_field, c.annual_fee_eur, c.duration_months, c.intakes,
              u.name AS university_name, u.short_name, u.city
       FROM shortlists s
       JOIN courses c ON c.id = s.course_id
       JOIN universities u ON u.id = c.university_id
       WHERE s.user_id = $1
       ORDER BY s.added_at DESC`,
      [req.user!.id]
    );
    res.json({
      data: result.rows.map((r: Record<string, unknown>) => ({
        id: r.id,
        userId: r.user_id,
        courseId: r.course_id,
        notes: r.notes,
        addedAt: r.added_at,
        course: {
          id: r.course_id,
          name: r.name,
          fieldOfStudy: r.field_of_study,
          subField: r.sub_field,
          annualFeeEur: r.annual_fee_eur,
          durationMonths: r.duration_months,
          intakes: r.intakes,
          university: { name: r.university_name, shortName: r.short_name, city: r.city },
        },
      })),
    });
  } catch (err) { next(err); }
});

router.post('/', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const parsed = ShortlistAddSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'ValidationError', message: 'Invalid input', statusCode: 400 });
    const result = await db.query(
      `INSERT INTO shortlists (user_id, course_id, notes) VALUES ($1, $2, $3)
       ON CONFLICT (user_id, course_id) DO UPDATE SET notes = EXCLUDED.notes
       RETURNING *`,
      [req.user!.id, parsed.data.courseId, parsed.data.notes ?? null]
    );
    res.status(201).json({ data: result.rows[0] });
  } catch (err) { next(err); }
});

router.delete('/:courseId', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await db.query(
      'DELETE FROM shortlists WHERE user_id = $1 AND course_id = $2 RETURNING id',
      [req.user!.id, req.params.courseId]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'NotFound', message: 'Not in shortlist', statusCode: 404 });
    res.json({ message: 'Removed from shortlist' });
  } catch (err) { next(err); }
});

router.get('/export', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    // Minimal text-based export (PDF generation would need additional deps)
    const result = await db.query(
      `SELECT c.name, c.annual_fee_eur, u.name AS university_name FROM shortlists s
       JOIN courses c ON c.id = s.course_id JOIN universities u ON u.id = c.university_id
       WHERE s.user_id = $1`,
      [req.user!.id]
    );
    const lines = result.rows.map((r: Record<string, unknown>) => `- ${r.name} @ ${r.university_name} (€${r.annual_fee_eur}/yr)`);
    res.setHeader('Content-Type', 'text/plain');
    res.send(`Destiny Ireland — Your Shortlist\n\n${lines.join('\n')}\n`);
  } catch (err) { next(err); }
});

export default router;
