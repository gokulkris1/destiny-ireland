import { Router } from 'express';
import { eligibilityService } from '../services/eligibility.service';
import type { AuthenticatedRequest } from '../middleware/authenticate';
import type { Response, NextFunction } from 'express';

const router = Router();

router.post('/check', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { courseId } = req.body as { courseId: string };
    if (!courseId) return res.status(400).json({ error: 'ValidationError', message: 'courseId required', statusCode: 400 });
    const result = await eligibilityService.checkSingle(req.user!.id, courseId);
    if (!result) return res.status(404).json({ error: 'NotFound', message: 'Course or profile not found', statusCode: 404 });
    res.json({ data: result });
  } catch (err) { next(err); }
});

router.get('/results', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const { status, field } = req.query as Record<string, string>;
    const results = await eligibilityService.getForUser(req.user!.id, { status, field });
    res.json({ data: results });
  } catch (err) { next(err); }
});

export default router;
