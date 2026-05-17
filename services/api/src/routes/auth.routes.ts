import { Router } from 'express';
import { createClient } from '@supabase/supabase-js';
import WebSocket from 'ws';
import { RegisterSchema, LoginSchema } from '@destiny/shared';
import { db } from '../database/db';

const router = Router();

if (!(globalThis as any).WebSocket) {
  (globalThis as any).WebSocket = WebSocket;
}

const supabase = createClient(
  process.env.SUPABASE_URL ?? 'http://localhost',
  process.env.SUPABASE_SERVICE_ROLE_KEY ?? 'dev'
);

router.post('/register', async (req, res, next) => {
  try {
    const parsed = RegisterSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'ValidationError', message: 'Invalid input', details: parsed.error.flatten().fieldErrors, statusCode: 400 });
    }
    const { email, password, name, phone } = parsed.data;

    const { data, error } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: false,
      user_metadata: { name },
    });
    if (error || !data.user) {
      return res.status(400).json({ error: 'AuthError', message: error?.message ?? 'Registration failed', statusCode: 400 });
    }

    const result = await db.query(
      `INSERT INTO users (email, name, phone, supabase_uid, nationality)
       VALUES ($1, $2, $3, $4, 'India')
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name, supabase_uid = EXCLUDED.supabase_uid
       RETURNING id, email, name`,
      [email, name, phone ?? null, data.user.id]
    );

    // Create empty profile
    await db.query(
      `INSERT INTO student_profiles (user_id, work_experience_months, profile_score)
       VALUES ($1, 0, 10) ON CONFLICT (user_id) DO NOTHING`,
      [result.rows[0].id]
    );

    res.status(201).json({ data: result.rows[0], message: 'Registered. Check your email to verify.' });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res, next) => {
  try {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(400).json({ error: 'ValidationError', message: 'Invalid input', statusCode: 400 });
    }
    const { email, password } = parsed.data;

    const { data, error } = await supabase.auth.signInWithPassword({ email, password });
    if (error || !data.session) {
      return res.status(401).json({ error: 'AuthError', message: 'Invalid credentials', statusCode: 401 });
    }
    res.json({
      data: {
        accessToken: data.session.access_token,
        refreshToken: data.session.refresh_token,
        user: data.user,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/refresh', async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    if (!refreshToken) return res.status(400).json({ error: 'ValidationError', message: 'refreshToken required', statusCode: 400 });
    const { data, error } = await supabase.auth.refreshSession({ refresh_token: refreshToken });
    if (error) return res.status(401).json({ error: 'AuthError', message: error.message, statusCode: 401 });
    res.json({ data: { accessToken: data.session?.access_token, refreshToken: data.session?.refresh_token } });
  } catch (err) {
    next(err);
  }
});

router.delete('/logout', async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader?.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      await supabase.auth.admin.signOut(token);
    }
    res.json({ message: 'Logged out' });
  } catch (err) {
    next(err);
  }
});

export default router;
