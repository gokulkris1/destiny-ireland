import { Router } from 'express';
import { ConsultationBookingSchema } from '@destiny/shared';
import { db } from '../database/db';
import type { AuthenticatedRequest } from '../middleware/authenticate';
import type { Response, NextFunction } from 'express';

const router = Router();

router.get('/slots', async (req, res) => {
  const { date } = req.query as Record<string, string>;
  if (!date) return res.status(400).json({ error: 'ValidationError', message: 'date required (YYYY-MM-DD)', statusCode: 400 });
  // Static slots 09:00–17:00 every 30 minutes IST-friendly
  const slots: { date: string; time: string; available: boolean }[] = [];
  for (let h = 9; h <= 17; h++) {
    for (const m of [0, 30]) {
      slots.push({ date, time: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`, available: true });
    }
  }
  // Mark booked slots as unavailable
  try {
    const booked = await db.query(
      `SELECT to_char(scheduled_at, 'HH24:MI') AS t FROM consultations
       WHERE DATE(scheduled_at) = $1 AND status = 'scheduled'`,
      [date]
    );
    const taken = new Set(booked.rows.map((r: { t: string }) => r.t));
    res.json({ data: slots.map((s) => ({ ...s, available: !taken.has(s.time) })) });
  } catch {
    res.json({ data: slots });
  }
});

router.post('/book', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const parsed = ConsultationBookingSchema.safeParse(req.body);
    if (!parsed.success) return res.status(400).json({ error: 'ValidationError', message: 'Invalid input', statusCode: 400 });
    const { date, time, type, notes } = parsed.data;
    const scheduledAt = `${date}T${time}:00Z`;
    const result = await db.query(
      `INSERT INTO consultations (user_id, scheduled_at, type, notes, counsellor_name)
       VALUES ($1, $2, $3, $4, 'Destiny Counsellor') RETURNING *`,
      [req.user!.id, scheduledAt, type, notes ?? null]
    );
    res.status(201).json({ data: result.rows[0] });
  } catch (err) { next(err); }
});

router.put('/:id/cancel', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await db.query(
      `UPDATE consultations SET status = 'cancelled' WHERE id = $1 AND user_id = $2 RETURNING *`,
      [req.params.id, req.user!.id]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'NotFound', message: 'Consultation not found', statusCode: 404 });
    res.json({ data: result.rows[0] });
  } catch (err) { next(err); }
});

router.get('/', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await db.query(
      'SELECT * FROM consultations WHERE user_id = $1 ORDER BY scheduled_at DESC',
      [req.user!.id]
    );
    res.json({ data: result.rows });
  } catch (err) { next(err); }
});

export default router;
