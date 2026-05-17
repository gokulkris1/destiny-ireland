import { Router } from 'express';
import type { AuthenticatedRequest } from '../middleware/authenticate';
import type { NextFunction, Response } from 'express';
import { escalateUnansweredQuery } from '../services/escalation.service';

const router = Router();

router.post('/escalate', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    await escalateUnansweredQuery({
      userId: req.user!.id,
      userEmail: req.user!.email,
      userName: req.user!.name ?? 'Student',
      query: String(req.body.query ?? ''),
      context: String(req.body.context ?? 'ai_chat'),
      aiResponse: req.body.aiResponse ? String(req.body.aiResponse) : undefined,
    });

    res.json({ message: 'Query sent to team. Expect a reply within 24 hours.' });
  } catch (err) {
    next(err);
  }
});

export default router;
