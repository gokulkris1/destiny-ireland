import { Router } from 'express';
import { ProfileUpdateSchema, StudentProfileSchema, UploadRequestSchema } from '@destiny/shared';
import { db } from '../database/db';
import { documentService } from '../services/document.service';
import { eligibilityService } from '../services/eligibility.service';
import type { AuthenticatedRequest } from '../middleware/authenticate';
import type { Response, NextFunction } from 'express';

const router = Router();

router.get('/', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const result = await db.query(
      `SELECT u.*, sp.normalised_gpa, sp.english_score_type, sp.english_overall,
              sp.work_experience_months, sp.profile_score, sp.last_computed
       FROM users u
       LEFT JOIN student_profiles sp ON sp.user_id = u.id
       WHERE u.id = $1`,
      [userId]
    );
    if (!result.rows.length) return res.status(404).json({ error: 'NotFound', message: 'Profile not found', statusCode: 404 });
    const row = result.rows[0];
    res.json({
      data: {
        id: row.id,
        userId: row.id,
        email: row.email,
        name: row.name,
        phone: row.phone,
        dob: row.dob,
        nationality: row.nationality,
        state: row.state,
        currentLevel: row.current_level,
        targetLevel: row.target_level,
        targetYear: row.target_year,
        budgetMin: row.budget_min,
        budgetMax: row.budget_max,
        fieldInterests: row.field_interests ?? [],
        normalisedGpa: row.normalised_gpa ? parseFloat(row.normalised_gpa) : undefined,
        englishScoreType: row.english_score_type,
        englishOverall: row.english_overall ? parseFloat(row.english_overall) : undefined,
        workExperienceMonths: row.work_experience_months ?? 0,
        profileScore: row.profile_score ?? 0,
        lastComputed: row.last_computed,
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.put('/', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const profile = ProfileUpdateSchema.partial().safeParse(req.body);
    const academic = StudentProfileSchema.partial().safeParse(req.body);
    if (!profile.success && !academic.success) {
      return res.status(400).json({ error: 'ValidationError', message: 'Invalid input', statusCode: 400 });
    }

    // Update users table
    if (profile.success && Object.keys(profile.data).length > 0) {
      const p = profile.data;
      const fields: string[] = [];
      const insertColumns: string[] = [];
      const values: unknown[] = [];
      let i = 1;
      const map: Record<string, string> = {
        name: 'name', phone: 'phone', dob: 'dob', nationality: 'nationality', state: 'state',
        currentLevel: 'current_level', targetLevel: 'target_level', targetYear: 'target_year',
        budgetMin: 'budget_min', budgetMax: 'budget_max', fieldInterests: 'field_interests',
      };
      for (const [k, v] of Object.entries(p)) {
        if (v === undefined) continue;
        fields.push(`${map[k]} = $${i++}`);
        values.push(v);
      }
      if (fields.length) {
        values.push(userId);
        await db.query(`UPDATE users SET ${fields.join(', ')} WHERE id = $${i}`, values);
      }
    }

    // Update student_profiles
    if (academic.success && Object.keys(academic.data).length > 0) {
      const a = academic.data;
      const fields: string[] = [];
      const insertColumns: string[] = [];
      const values: unknown[] = [];
      let i = 1;
      const map: Record<string, string> = {
        normalisedGpa: 'normalised_gpa',
        englishScoreType: 'english_score_type',
        englishOverall: 'english_overall',
        englishSpeaking: 'english_speaking',
        englishWriting: 'english_writing',
        englishReading: 'english_reading',
        englishListening: 'english_listening',
        workExperienceMonths: 'work_experience_months',
      };
      for (const [k, v] of Object.entries(a)) {
        if (v === undefined) continue;
        const column = map[k];
        if (!column) continue;
        fields.push(`${column} = $${i++}`);
        insertColumns.push(column);
        values.push(v);
      }
      if (fields.length) {
        values.push(userId);
        await db.query(
          `INSERT INTO student_profiles (user_id, ${insertColumns.join(', ')})
           VALUES ($${i}, ${fields.map((_, idx) => `$${idx + 1}`).join(', ')})
           ON CONFLICT (user_id) DO UPDATE SET ${fields.join(', ')}`,
          values
        );
      }
    }

    res.json({ message: 'Profile updated' });
  } catch (err) {
    next(err);
  }
});

router.post('/documents', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const userId = req.user!.id;
    const parsed = UploadRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'ValidationError', message: 'Invalid input', details: parsed.error.flatten().fieldErrors, statusCode: 400 });
    }
    const result = await documentService.createUploadUrl(userId, parsed.data);
    res.status(201).json({ data: result });
  } catch (err) {
    next(err);
  }
});

router.get('/documents', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const docs = await documentService.getDocuments(req.user!.id);
    res.json({ data: docs });
  } catch (err) {
    next(err);
  }
});

router.put('/documents/:id', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    await documentService.markUploaded(req.user!.id, req.params.id);
    res.json({ message: 'Marked as uploaded — processing started' });
  } catch (err) {
    next(err);
  }
});

router.delete('/documents/:id', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const ok = await documentService.deleteDocument(req.user!.id, req.params.id);
    if (!ok) return res.status(404).json({ error: 'NotFound', message: 'Document not found', statusCode: 404 });
    res.json({ message: 'Document removed' });
  } catch (err) {
    next(err);
  }
});

router.post('/recompute', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const results = await eligibilityService.computeForUser(req.user!.id);
    res.json({ data: { count: results.length }, message: 'Recomputed eligibility' });
  } catch (err) {
    next(err);
  }
});

router.get('/score', async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
  try {
    const r = await db.query('SELECT profile_score FROM student_profiles WHERE user_id = $1', [req.user!.id]);
    const score = r.rows[0]?.profile_score ?? 0;
    const missing: string[] = [];
    const u = await db.query('SELECT field_interests, current_level, target_level FROM users WHERE id = $1', [req.user!.id]);
    if (!u.rows[0]?.current_level) missing.push('current_level');
    if (!u.rows[0]?.target_level) missing.push('target_level');
    if (!u.rows[0]?.field_interests?.length) missing.push('field_interests');
    res.json({ data: { score, missingItems: missing } });
  } catch (err) {
    next(err);
  }
});

export default router;
