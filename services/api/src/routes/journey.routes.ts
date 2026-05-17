import { Router } from 'express';
import { JOURNEY_STAGES, type UserJourneyProgress } from '@destiny/shared';
import { db } from '../database/db';
import type { AuthenticatedRequest } from '../middleware/authenticate';
import type { NextFunction, Response } from 'express';

const router = Router();

async function ensureJourney(userId: string): Promise<UserJourneyProgress> {
  await db.query(
    `INSERT INTO user_journey_progress (user_id)
     VALUES ($1)
     ON CONFLICT (user_id) DO NOTHING`,
    [userId]
  );

  const result = await db.query(
    `SELECT user_id, current_stage, travel_date, completed_items, updated_at
     FROM user_journey_progress
     WHERE user_id = $1`,
    [userId]
  );

  const row = result.rows[0];
  return {
    userId: row.user_id,
    currentStage: row.current_stage,
    travelDate: row.travel_date?.toISOString?.() ?? row.travel_date,
    completedItems: row.completed_items ?? [],
    updatedAt: row.updated_at,
  };
}

router.get('/', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const data = await ensureJourney(req.user!.id);
    res.json({ data });
  } catch (err) {
    next(err);
  }
});

router.put('/stage', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const currentStage = Number(req.body.currentStage);
    if (!Number.isInteger(currentStage) || currentStage < 1 || currentStage > JOURNEY_STAGES.length) {
      return res.status(400).json({
        error: 'ValidationError',
        message: `currentStage must be between 1 and ${JOURNEY_STAGES.length}`,
        statusCode: 400,
      });
    }

    await ensureJourney(req.user!.id);
    await db.query(
      `UPDATE user_journey_progress SET current_stage = $2, updated_at = NOW() WHERE user_id = $1`,
      [req.user!.id, currentStage]
    );

    res.json({ data: await ensureJourney(req.user!.id) });
  } catch (err) {
    next(err);
  }
});

router.put('/travel-date', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const travelDate = req.body.travelDate ? String(req.body.travelDate) : null;
    await ensureJourney(req.user!.id);
    await db.query(
      `UPDATE user_journey_progress SET travel_date = $2, updated_at = NOW() WHERE user_id = $1`,
      [req.user!.id, travelDate]
    );

    res.json({ data: await ensureJourney(req.user!.id) });
  } catch (err) {
    next(err);
  }
});

router.put('/check', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const itemId = String(req.body.itemId ?? '').trim();
    if (!itemId) {
      return res.status(400).json({ error: 'ValidationError', message: 'itemId is required', statusCode: 400 });
    }

    const progress = await ensureJourney(req.user!.id);
    const completed = new Set(progress.completedItems);
    if (completed.has(itemId)) completed.delete(itemId);
    else completed.add(itemId);

    await db.query(
      `UPDATE user_journey_progress SET completed_items = $2::text[], updated_at = NOW() WHERE user_id = $1`,
      [req.user!.id, Array.from(completed)]
    );

    res.json({ data: await ensureJourney(req.user!.id) });
  } catch (err) {
    next(err);
  }
});

router.get('/checklist', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const progress = await ensureJourney(req.user!.id);
    const completed = new Set(progress.completedItems);

    const completionByStage = Object.fromEntries(
      JOURNEY_STAGES.map((s) => [
        s.id,
        s.checklist.reduce((acc, item) => acc + (completed.has(item.id) ? 1 : 0), 0),
      ])
    );

    res.json({
      data: {
        stages: JOURNEY_STAGES,
        progress,
        completionByStage,
      },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
