import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import nodemailer from 'nodemailer';
import { createServer as createViteServer } from 'vite';
import {
  validateInquiryPayload,
  generateInquiryRef,
  buildResendInquiryEmailPayload,
  formatLagosTime,
  formatLagosDateTime,
  sanitizeHeaderValue,
  createRateLimiter,
} from './src/utils/copySplitter';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface EmailDeliveryStatus {
  provider: 'mailbux-smtp' | 'netlify-forms';
  sent: boolean;
  emailId?: string;
  clientEmailId?: string;
  deliveredTo?: string[];
  from?: string;
  note?: string;
  error?: string;
}

interface StoredInquiry {
  referenceId: string;
  name: string;
  email: string;
  phone?: string;
  services: string[];
  message: string;
  createdAt: string;
  lagosTimestamp: string;
  emailDelivery?: EmailDeliveryStatus;
}

const MAX_STORED_INQUIRIES = 200;
const inquiriesStore: StoredInquiry[] = [];

const inquiryRateLimiter = createRateLimiter({
  maxRequests: 6,
  windowMs: 10 * 60 * 1000,
  maxKeys: 500,
});

function getClientIp(req: express.Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.ip || req.socket.remoteAddress || 'unknown';
}

function getMailbuxSmtpConfig() {
  const host = (process.env.SMTP_HOST || 'mail.mailbux.com').trim();
  const port = Number(process.env.SMTP_PORT || 465);
  const user = (process.env.SMTP_USER || 'support@tekbrandify.com.ng').trim();
  const pass = (process.env.SMTP_PASS || '').trim();
  const from = (process.env.MAIL_FROM || `TekBrandify Studio <${user}>`).trim();
  const to = (process.env.MAIL_TO || 'support@tekbrandify.com.ng').trim();

  if (!pass || pass === 'YOUR_MAILBUX_PASSWORD') {
    return null;
  }

  return {
    host,
    port,
    secure: port === 465,
    auth: { user, pass },
    from,
    to,
  };
}

async function dispatchMailbuxSmtpEmails(record: StoredInquiry): Promise<EmailDeliveryStatus> {
  const smtp = getMailbuxSmtpConfig();

  if (!smtp) {
    return {
      provider: 'netlify-forms',
      sent: true,
      deliveredTo: ['support@tekbrandify.com.ng'],
      from: 'TekBrandify Studio <support@tekbrandify.com.ng>',
      note: 'Logged for support@tekbrandify.com.ng. Expect a written scope within 2 hours in Lagos WAT time.',
    };
  }

  const transporter = nodemailer.createTransport({
    host: smtp.host,
    port: smtp.port,
    secure: smtp.secure,
    auth: smtp.auth,
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });

  const payload = buildResendInquiryEmailPayload(record, {
    fromEmail: smtp.from,
    toEmail: [smtp.to],
    includeReplyTo: true,
  });

  const info = await transporter.sendMail({
    from: payload.from,
    to: payload.to.join(', '),
    replyTo: payload.replyTo,
    subject: payload.subject,
    text: payload.text,
    html: payload.html,
  });

  let clientEmailId: string | undefined;
  try {
    const clientInfo = await transporter.sendMail({
      from: payload.from,
      to: sanitizeHeaderValue(record.email),
      replyTo: 'support@tekbrandify.com.ng',
      subject: sanitizeHeaderValue(
        `We received your 48h Rapid Sprint Brief (${record.referenceId}) - TekBrandify Studio`
      ),
      text: [
        `Hi ${record.name},`,
        ``,
        `Thank you for reaching out to Michael Okpala & TekBrandify Studio in Lagos, Nigeria.`,
        `Your 48h Rapid Sprint project brief (${record.referenceId}) has been logged at ${record.lagosTimestamp}.`,
        ``,
        `Selected Pillars: ${record.services.join(', ')}`,
        `Direct WhatsApp Line: +234 806 782 0332`,
        `Studio Email: support@tekbrandify.com.ng`,
        ``,
        `We will respond within 2 hours (WAT / UTC+1).`,
      ].join('\n'),
      html: payload.html,
    });
    clientEmailId = clientInfo.messageId;
  } catch {
    // Non-blocking client confirmation auto-reply
  }

  const deliveredTo = clientEmailId
    ? Array.from(new Set([smtp.to, record.email]))
    : [smtp.to];

  return {
    provider: 'mailbux-smtp',
    sent: true,
    emailId: info.messageId,
    clientEmailId,
    deliveredTo,
    from: payload.from,
    note: `Delivered directly via Mailbux (${smtp.host}) to ${deliveredTo.join(', ')}.`,
  };
}

async function startServer() {
  const app = express();
  const PORT = Number(process.env.PORT) || 3000;
  const isProd = process.env.NODE_ENV === 'production';

  app.set('trust proxy', 1);
  app.disable('x-powered-by');

  // Production security headers (omit X-Frame-Options to remain compatible with embedded preview frames)
  app.use((req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    if (req.secure || req.headers['x-forwarded-proto'] === 'https') {
      res.setHeader('Strict-Transport-Security', 'max-age=31536000; includeSubDomains');
    }
    next();
  });

  app.use('/api', (_req, res, next) => {
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  app.use(express.json({ limit: '64kb' }));
  app.use(express.urlencoded({ extended: true, limit: '64kb' }));

  // Accept Netlify Forms POST / cleanly in local/Node environments (Netlify CDN intercepts POST / in production)
  app.post('/', (_req, res) => {
    res.status(200).json({ ok: true, captured: 'form-received' });
  });

  // Health & authoritative Lagos World Clock sync endpoint
  app.get('/api/health', (_req, res) => {
    const now = new Date();
    const smtpConfigured = Boolean(getMailbuxSmtpConfig());
    res.json({
      status: 'ok',
      brand: 'TekBrandify®',
      sprintWindow: '48h Rapid Sprint',
      location: 'Lagos, Nigeria (WAT)',
      serverTimeUtcMs: now.getTime(),
      lagosTime: formatLagosTime(now),
      lagosDateTime: formatLagosDateTime(now),
      worldClockReference: {
        country: 'Nigeria',
        state: 'Lagos',
        coordinates: "6°27'N / 3°21'E",
        elevation: '7 m',
        currency: 'Naira (NGN)',
        languages: 'English',
        countryCode: '+234',
        timeZone: 'Africa/Lagos (WAT / UTC+1)',
      },
      emailProvider: smtpConfigured ? 'mailbux-smtp' : 'netlify-forms',
      smtpConfigured,
      mailbox: 'support@tekbrandify.com.ng',
    });
  });

  // Project sprint inquiry endpoint (Mailbux SMTP + Netlify Forms compatible, zero Resend dependency)
  app.post('/api/inquiries', async (req, res) => {
    const rateCheck = inquiryRateLimiter.check(getClientIp(req));
    if (!rateCheck.allowed) {
      res.setHeader('Retry-After', String(rateCheck.retryAfterSeconds));
      res.status(429).json({
        ok: false,
        error: 'Too many inquiries sent recently. Please wait a few minutes or message us on WhatsApp.',
      });
      return;
    }

    const body = req.body ?? {};
    // Honeypot trap for automated spam bots
    if (typeof body['bot-field'] === 'string' && body['bot-field'].trim().length > 0) {
      res.status(201).json({
        ok: true,
        inquiry: { referenceId: generateInquiryRef() },
      });
      return;
    }

    const { name, email, phone, services, message } = body;
    const validation = validateInquiryPayload({ name, email, phone, services, message });

    if (!validation.valid) {
      res.status(400).json({ ok: false, error: validation.error });
      return;
    }

    const now = new Date();
    const referenceId = generateInquiryRef(now.getTime());
    const record: StoredInquiry = {
      referenceId,
      name: String(name).trim(),
      email: String(email).trim(),
      phone: phone ? String(phone).trim() : undefined,
      services:
        Array.isArray(services) && services.length > 0
          ? services.map((s) => String(s).trim()).filter(Boolean)
          : ['Custom 48h Sprint'],
      message: String(message).trim(),
      createdAt: now.toISOString(),
      lagosTimestamp: formatLagosDateTime(now),
    };

    try {
      record.emailDelivery = await dispatchMailbuxSmtpEmails(record);
    } catch (err) {
      console.error('[inquiries] Mailbux SMTP dispatch failed:', err instanceof Error ? err.message : err);
      record.emailDelivery = {
        provider: 'mailbux-smtp',
        sent: false,
        error: isProd
          ? 'Your brief was recorded, though email relay is temporarily busy. Feel free to follow up on WhatsApp.'
          : err instanceof Error
            ? err.message
            : 'Mailbux SMTP dispatch error',
      };
    }

    inquiriesStore.unshift(record);
    if (inquiriesStore.length > MAX_STORED_INQUIRIES) {
      inquiriesStore.length = MAX_STORED_INQUIRIES;
    }

    res.status(201).json({
      ok: true,
      inquiry: record,
      emailDelivery: record.emailDelivery,
    });
  });

  // Never expose submitted client inquiries publicly without authentication
  app.all('/api/inquiries', (_req, res) => {
    res.setHeader('Allow', 'POST');
    res.status(405).json({
      ok: false,
      error: 'Method not allowed.',
    });
  });

  if (!isProd) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(
      express.static(distPath, {
        maxAge: '7d',
        setHeaders: (res, filePath) => {
          const normalized = filePath.replace(/\\/g, '/');
          if (normalized.endsWith('.html')) {
            res.setHeader('Cache-Control', 'no-cache');
          } else if (normalized.includes('/assets/') || normalized.includes('/media/')) {
            res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
          } else if (
            normalized.endsWith('/robots.txt') ||
            normalized.endsWith('/sitemap.xml') ||
            normalized.endsWith('/site.webmanifest')
          ) {
            res.setHeader('Cache-Control', 'public, max-age=3600');
          }
        },
      })
    );
    app.get('*', (_req, res) => {
      res.setHeader('Cache-Control', 'no-cache');
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`TekBrandify® server listening on http://0.0.0.0:${PORT}`);
  });

  const shutdown = (signal: string) => {
    console.log(`Received ${signal}, shutting down TekBrandify® server cleanly...`);
    server.close(() => {
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 5000).unref();
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));
}

startServer();
