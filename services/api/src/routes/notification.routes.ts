import { Router } from 'express';
import { db } from '../database/db';
import type { AuthenticatedRequest } from '../middleware/authenticate';
import type { Response, NextFunction } from 'express';

const router = Router();

router.get('/', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const result = await db.query(
      'SELECT * FROM notifications WHERE user_id = $1 ORDER BY created_at DESC LIMIT 50',
      [req.user!.id]
    );
    res.json({
      data: result.rows.map((r: Record<string, unknown>) => ({
        id: r.id, userId: r.user_id, title: r.title, body: r.body, type: r.type,
        isRead: r.is_read, actionUrl: r.action_url, createdAt: r.created_at,
      })),
    });
  } catch (err) { next(err); }
});

router.put('/read', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    await db.query('UPDATE notifications SET is_read = true WHERE user_id = $1 AND is_read = false', [req.user!.id]);
    res.json({ message: 'All marked as read' });
  } catch (err) { next(err); }
});

router.put('/:id/read', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    await db.query('UPDATE notifications SET is_read = true WHERE id = $1 AND user_id = $2', [req.params.id, req.user!.id]);
    res.json({ message: 'Marked as read' });
  } catch (err) { next(err); }
});

export default router;
