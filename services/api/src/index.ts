import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { rateLimit } from 'express-rate-limit';

// Routes
import authRoutes from './routes/auth.routes';
import profileRoutes from './routes/profile.routes';
import universityRoutes from './routes/university.routes';
import courseRoutes from './routes/course.routes';
import eligibilityRoutes from './routes/eligibility.routes';
import shortlistRoutes from './routes/shortlist.routes';
import contentRoutes from './routes/content.routes';
import consultationRoutes from './routes/consultation.routes';
import webhookRoutes from './routes/webhook.routes';
import notificationRoutes from './routes/notification.routes';

// Middleware
import { errorHandler } from './middleware/errorHandler';
import { notFound } from './middleware/notFound';
import { authenticate } from './middleware/authenticate';

const app = express();
const PORT = process.env.PORT || 3001;

// ─── Security ───────────────────────────────────────────
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGINS?.split(',') ?? ['http://localhost:5173'],
  credentials: true,
}));

// ─── Rate Limiting ───────────────────────────────────────
const globalLimiter = rateLimit({ windowMs: 15 * 60 * 1000, max: 200 });
const authLimiter = rateLimit({ windowMs: 60 * 1000, max: 5, message: 'Too many auth attempts, please try again in 1 minute.' });

app.use('/api/v1/auth', authLimiter);
app.use(globalLimiter);

// ─── Parsing ─────────────────────────────────────────────
app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ─── Logging ─────────────────────────────────────────────
if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('combined'));
}

// ─── Health Check ────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    version: '1.0.0',
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV,
  });
});

// ─── Public Routes ───────────────────────────────────────
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/universities', universityRoutes);
app.use('/api/v1/courses', courseRoutes);
app.use('/api/v1/content', contentRoutes);
app.use('/api/v1/webhooks', webhookRoutes);

// ─── Protected Routes ────────────────────────────────────
app.use('/api/v1/profile', authenticate, profileRoutes);
app.use('/api/v1/eligibility', authenticate, eligibilityRoutes);
app.use('/api/v1/shortlist', authenticate, shortlistRoutes);
app.use('/api/v1/consultations', authenticate, consultationRoutes);
app.use('/api/v1/notifications', authenticate, notificationRoutes);

// ─── Error Handling ──────────────────────────────────────
app.use(notFound);
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`✅ Destiny Ireland API running on port ${PORT}`);
  console.log(`   Environment: ${process.env.NODE_ENV}`);
});

export default app;
