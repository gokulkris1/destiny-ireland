import type { Request, Response, NextFunction } from 'express';
import { createClient } from '@supabase/supabase-js';
import WebSocket from 'ws';
import { db } from '../database/db';

if (!(globalThis as any).WebSocket) {
  (globalThis as any).WebSocket = WebSocket;
}

const supabase = createClient(
  process.env.SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export interface AuthenticatedRequest extends Request {
  user?: {
    id: string;        // internal DB user ID
    supabaseUid: string;
    email: string;
  };
}

export async function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith('Bearer ')) {
      res.status(401).json({ error: 'Unauthorized', message: 'No token provided', statusCode: 401 });
      return;
    }

    const token = authHeader.split(' ')[1];

    // Verify with Supabase
    const { data: { user }, error } = await supabase.auth.getUser(token);
    if (error || !user) {
      res.status(401).json({ error: 'Unauthorized', message: 'Invalid or expired token', statusCode: 401 });
      return;
    }

    // Get internal user record
    const result = await db.query(
      'SELECT id, email FROM users WHERE supabase_uid = $1 AND is_active = true',
      [user.id]
    );

    if (result.rows.length === 0) {
      res.status(401).json({ error: 'Unauthorized', message: 'User not found', statusCode: 401 });
      return;
    }

    req.user = {
      id: result.rows[0].id,
      supabaseUid: user.id,
      email: result.rows[0].email,
    };

    next();
  } catch (err) {
    next(err);
  }
}
