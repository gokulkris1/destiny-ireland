import { Router } from 'express';
import { documentService } from '../services/document.service';
import { db } from '../database/db';

const router = Router();

router.post('/document-processor', async (req, res, next) => {
  try {
    const { documentId, extractedScore, extractedGrade, boardOrUniversity, yearOfPassing, rawText, confidence, gradeType } = req.body;
    if (!documentId) return res.status(400).json({ error: 'ValidationError', message: 'documentId required', statusCode: 400 });
    await documentService.applyOcrResult({
      documentId, extractedScore, extractedGrade, boardOrUniversity,
      yearOfPassing, rawText, confidence, gradeType,
    });
    res.json({ message: 'OCR result applied' });
  } catch (err) { next(err); }
});

router.post('/calendly', async (req, res, next) => {
  try {
    const { event, payload } = req.body ?? {};
    if (event === 'invitee.created' && payload?.email) {
      const userRes = await db.query('SELECT id FROM users WHERE email = $1', [payload.email]);
      if (userRes.rows.length) {
        await db.query(
          `INSERT INTO consultations (user_id, scheduled_at, counsellor_name, meeting_link, calendly_event_id, type)
           VALUES ($1, $2, $3, $4, $5, 'video')`,
          [userRes.rows[0].id, payload.scheduled_event?.start_time ?? new Date(),
           payload.scheduled_event?.event_memberships?.[0]?.user_name ?? 'Destiny Counsellor',
           payload.scheduled_event?.location?.join_url ?? null,
           payload.uri ?? null]
        );
      }
    }
    res.json({ ok: true });
  } catch (err) { next(err); }
});

export default router;
