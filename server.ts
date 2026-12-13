import 'dotenv/config';
import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';
const DATA_DIR = path.resolve(__dirname, 'data');
const MESSAGES_FILE = path.resolve(DATA_DIR, 'contact-messages.json');

interface ContactMessageRecord {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  createdAt: string;
}

const rateBuckets = new Map<string, number[]>();
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;

function sanitizeText(value: unknown, maxLength: number): string {
  if (typeof value !== 'string') return '';
  // Strip ASCII control characters while preserving newlines in message bodies
  return value
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLength);
}

function isValidEmail(email: string): boolean {
  if (!email || email.length > 160) return false;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email);
}

function isRateLimited(clientIp: string): boolean {
  const now = Date.now();
  const recent = (rateBuckets.get(clientIp) || []).filter(
    (ts) => now - ts < RATE_WINDOW_MS,
  );
  if (recent.length >= RATE_MAX_REQUESTS) {
    rateBuckets.set(clientIp, recent);
    return true;
  }
  recent.push(now);
  rateBuckets.set(clientIp, recent);
  return false;
}

async function persistMessage(record: ContactMessageRecord): Promise<void> {
  // Enforce strict directory confinement
  if (!MESSAGES_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid storage path');
  }
  await fs.mkdir(DATA_DIR, { recursive: true });

  let existing: ContactMessageRecord[] = [];
  try {
    const raw = await fs.readFile(MESSAGES_FILE, 'utf8');
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed)) {
      existing = parsed;
    }
  } catch {
    existing = [];
  }

  const next = [record, ...existing].slice(0, 200);
  await fs.writeFile(MESSAGES_FILE, JSON.stringify(next, null, 2), 'utf8');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.post('/api/contact', async (req, res) => {
    const clientIp = req.ip || 'unknown';
    if (isRateLimited(clientIp)) {
      res.status(429).json({
        ok: false,
        error: 'Too many messages sent recently. Please try again in a few minutes.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    // Optional honeypot field for automated bots
    if (typeof (body as Record<string, unknown>).website === 'string' &&
        (body as Record<string, string>).website.trim().length > 0) {
      res.status(200).json({
        ok: true,
        id: crypto.randomUUID(),
        receivedAt: new Date().toISOString(),
        message: 'Message received. Thank you for reaching out.',
      });
      return;
    }

    const fullName = sanitizeText((body as Record<string, unknown>).fullName, 100);
    const email = sanitizeText((body as Record<string, unknown>).email, 160);
    const subject = sanitizeText((body as Record<string, unknown>).subject, 160);
    const message = sanitizeText((body as Record<string, unknown>).message, 3000);

    const fieldErrors: Record<string, string> = {};
    if (fullName.length < 2) {
      fieldErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!isValidEmail(email)) {
      fieldErrors.email = 'Please enter a valid email address.';
    }
    if (subject.length < 2) {
      fieldErrors.subject = 'Please add a short subject for your inquiry.';
    }
    if (message.length < 10) {
      fieldErrors.message = 'Please write a message of at least 10 characters.';
    }

    if (Object.keys(fieldErrors).length > 0) {
      res.status(400).json({
        ok: false,
        error: 'Please review the highlighted fields and try again.',
        fieldErrors,
      });
      return;
    }

    const record: ContactMessageRecord = {
      id: crypto.randomUUID(),
      fullName,
      email,
      subject,
      message,
      createdAt: new Date().toISOString(),
    };

    try {
      await persistMessage(record);
      res.status(201).json({
        ok: true,
        id: record.id,
        receivedAt: record.createdAt,
        message: `Thanks ${fullName}, your message has been delivered to Amit Verma.`,
      });
    } catch (err) {
      console.error('Contact persistence error:', err);
      res.status(500).json({
        ok: false,
        error: 'Unable to save your message right now. Please try again shortly.',
      });
    }
  });

  if (!IS_PROD) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
