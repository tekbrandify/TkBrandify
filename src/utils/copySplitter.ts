export interface SplitToken {
  type: 'word' | 'space' | 'br';
  text?: string;
  chars?: string[];
}

/**
 * Pure tokenizer that breaks an HTML/text line with <br> markers into words, spaces, and <br> tokens
 * so words can be wrapped in `inline-block whitespace-nowrap` with natural spaces to prevent mid-word breaks.
 */
export function tokenizeCopyText(input: string): SplitToken[] {
  const tokens: SplitToken[] = [];
  const parts = input.split(/(<br\s*\/?>)/gi);

  for (const part of parts) {
    if (!part) continue;
    if (/^<br\s*\/?>$/i.test(part)) {
      tokens.push({ type: 'br' });
      continue;
    }

    const segments = part.split(/(\s+)/);
    for (const seg of segments) {
      if (!seg) continue;
      if (/^\s+$/.test(seg)) {
        tokens.push({ type: 'space', text: ' ' });
      } else {
        tokens.push({
          type: 'word',
          text: seg,
          chars: Array.from(seg),
        });
      }
    }
  }

  return tokens;
}

/**
 * Deterministic UTC+1 (Africa/Lagos, WAT — no DST year-round) components helper.
 * Ensures exact Lagos World Clock time (6°27'N / 3°21'E, UTC+1) across all environments.
 */
export function getLagosTimeParts(date: Date = new Date()): {
  year: number;
  month: string;
  day: string;
  weekday: string;
  hours24: string;
  hours12: string;
  minutes: string;
  seconds: string;
  ampm: 'AM' | 'PM';
} {
  // Lagos, Nigeria is permanently WAT (UTC+1, +3600000ms) with no Daylight Saving Time.
  const watMs = date.getTime() + 3600 * 1000;
  const watDate = new Date(watMs);

  const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  const year = watDate.getUTCFullYear();
  const month = months[watDate.getUTCMonth()] || 'Jan';
  const day = String(watDate.getUTCDate()).padStart(2, '0');
  const weekday = weekdays[watDate.getUTCDay()] || 'Mon';

  const h24 = watDate.getUTCHours();
  const m = watDate.getUTCMinutes();
  const s = watDate.getUTCSeconds();

  const ampm: 'AM' | 'PM' = h24 >= 12 ? 'PM' : 'AM';
  const h12 = h24 % 12 === 0 ? 12 : h24 % 12;

  return {
    year,
    month,
    day,
    weekday,
    hours24: String(h24).padStart(2, '0'),
    hours12: String(h12).padStart(2, '0'),
    minutes: String(m).padStart(2, '0'),
    seconds: String(s).padStart(2, '0'),
    ampm,
  };
}

/**
 * Formats a Date object into Lagos, Nigeria (WAT / Africa/Lagos, 6°27'N / 3°21'E, UTC+1) live World Clock string.
 */
export function formatLagosTime(date: Date = new Date()): string {
  try {
    const p = getLagosTimeParts(date);
    return `Lagos, NG (6°27'N, 3°21'E) — ${p.hours12}:${p.minutes}:${p.seconds} ${p.ampm} (${p.hours24}:${p.minutes}:${p.seconds} WAT • UTC+1)`;
  } catch {
    return 'Lagos, NG — WAT (UTC+1)';
  }
}

/**
 * Formats a full date + time stamp for Lagos, Nigeria (WAT / UTC+1) used in email receipts and logs.
 */
export function formatLagosDateTime(date: Date = new Date()): string {
  const p = getLagosTimeParts(date);
  return `${p.weekday}, ${p.day} ${p.month} ${p.year} • ${p.hours12}:${p.minutes}:${p.seconds} ${p.ampm} WAT (${p.hours24}:${p.minutes} UTC+1 • Lagos, Nigeria +234)`;
}

/**
 * Builds a pre-filled WhatsApp chat URL for TekBrandify® (+2348067820332).
 */
export function buildWhatsAppUrl(params: {
  name?: string;
  email?: string;
  services?: string[];
  message?: string;
}): string {
  const base = 'https://wa.me/2348067820332';
  const lines: string[] = ['Hello Michael @ TekBrandify®,'];
  if (params.name?.trim()) lines.push(`Name: ${params.name.trim()}`);
  if (params.email?.trim()) lines.push(`Email: ${params.email.trim()}`);
  if (params.services && params.services.length > 0) {
    lines.push(`Services: ${params.services.join(', ')}`);
  }
  if (params.message?.trim()) lines.push(`Project Brief: ${params.message.trim()}`);

  if (lines.length === 1) {
    return `${base}?text=${encodeURIComponent('Hello Michael @ TekBrandify®, I would like to discuss a project.')}`;
  }
  return `${base}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export interface InquiryPayload {
  name: string;
  email: string;
  phone?: string;
  services: string[];
  message: string;
}

export type InquiryFieldKey = 'name' | 'email' | 'phone' | 'message' | 'services';

export interface InquiryValidationResult {
  valid: boolean;
  error?: string;
  firstErrorField?: InquiryFieldKey;
  fieldErrors?: Partial<Record<InquiryFieldKey, string>>;
}

/**
 * Strips carriage returns, newlines, and ASCII control characters from values used in email headers.
 */
export function sanitizeHeaderValue(raw: string): string {
  return String(raw || '')
    .replace(/[\r\n\u0000-\u001F\u007F]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export const INQUIRY_FIELD_LIMITS = {
  nameMax: 120,
  emailMax: 254,
  phoneMax: 40,
  messageMax: 4000,
  servicesMaxItems: 10,
  serviceItemMax: 80,
} as const;

export interface RateLimitCheck {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
}

/**
 * Pure sliding-window rate limiter with bounded key capacity for API abuse protection.
 */
export function createRateLimiter(options: {
  maxRequests: number;
  windowMs: number;
  maxKeys?: number;
}) {
  const { maxRequests, windowMs, maxKeys = 500 } = options;
  const buckets = new Map<string, number[]>();

  return {
    check(key: string, nowMs: number = Date.now()): RateLimitCheck {
      const normalizedKey = String(key || 'unknown').slice(0, 128);
      const cutoff = nowMs - windowMs;

      if (!buckets.has(normalizedKey) && buckets.size >= maxKeys) {
        const oldestKey = buckets.keys().next().value;
        if (oldestKey !== undefined) {
          buckets.delete(oldestKey);
        }
      }

      const existing = (buckets.get(normalizedKey) || []).filter((ts) => ts > cutoff);
      if (existing.length >= maxRequests) {
        const oldestActive = existing[0] ?? nowMs;
        const retryAfterMs = Math.max(1000, oldestActive + windowMs - nowMs);
        buckets.set(normalizedKey, existing);
        return {
          allowed: false,
          remaining: 0,
          retryAfterSeconds: Math.ceil(retryAfterMs / 1000),
        };
      }

      existing.push(nowMs);
      buckets.set(normalizedKey, existing);
      return {
        allowed: true,
        remaining: Math.max(0, maxRequests - existing.length),
        retryAfterSeconds: 0,
      };
    },
    clear() {
      buckets.clear();
    },
  };
}

/**
 * Pure validator for project brief inquiries returning overall + per-field error details.
 */
export function validateInquiryPayload(payload: Partial<InquiryPayload>): InquiryValidationResult {
  const rawName = typeof payload.name === 'string' ? payload.name : '';
  const rawEmail = typeof payload.email === 'string' ? payload.email : '';
  const rawPhone = typeof payload.phone === 'string' ? payload.phone : '';
  const rawMessage = typeof payload.message === 'string' ? payload.message : '';

  const name = rawName.trim();
  const email = rawEmail.trim();
  const phone = rawPhone.trim();
  const message = rawMessage.trim();

  const fieldErrors: Partial<Record<InquiryFieldKey, string>> = {};

  if (!name) {
    fieldErrors.name = 'Please enter your full name.';
  } else if (/[\r\n]/.test(rawName)) {
    fieldErrors.name = 'Name must be a single line.';
  } else if (name.length > INQUIRY_FIELD_LIMITS.nameMax) {
    fieldErrors.name = `Name must be ${INQUIRY_FIELD_LIMITS.nameMax} characters or fewer.`;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
  if (!email) {
    fieldErrors.email = 'Please enter your email address.';
  } else if (/[\r\n]/.test(rawEmail) || email.length > INQUIRY_FIELD_LIMITS.emailMax || !emailRegex.test(email)) {
    fieldErrors.email = 'Please enter a valid email address.';
  }

  if (phone) {
    const digitCount = (phone.match(/\d/g) || []).length;
    if (phone.length > INQUIRY_FIELD_LIMITS.phoneMax) {
      fieldErrors.phone = `Phone number must be ${INQUIRY_FIELD_LIMITS.phoneMax} characters or fewer.`;
    } else if (!/^[+\d\s().-]+$/.test(phone) || digitCount < 7) {
      fieldErrors.phone = 'Please enter a valid phone or WhatsApp number.';
    }
  }

  if (!message) {
    fieldErrors.message = 'Please share a brief description of your project goals.';
  } else if (message.length > INQUIRY_FIELD_LIMITS.messageMax) {
    fieldErrors.message = `Project brief must be ${INQUIRY_FIELD_LIMITS.messageMax} characters or fewer.`;
  }

  if (Array.isArray(payload.services)) {
    if (payload.services.length > INQUIRY_FIELD_LIMITS.servicesMaxItems) {
      fieldErrors.services = `Please select up to ${INQUIRY_FIELD_LIMITS.servicesMaxItems} service pillars.`;
    } else {
      const invalidService = payload.services.some(
        (s) => typeof s !== 'string' || s.trim().length > INQUIRY_FIELD_LIMITS.serviceItemMax
      );
      if (invalidService) {
        fieldErrors.services = 'One or more selected service pillars are invalid.';
      }
    }
  }

  const order: InquiryFieldKey[] = ['name', 'email', 'phone', 'message', 'services'];
  const firstErrorField = order.find((key) => Boolean(fieldErrors[key]));

  if (firstErrorField) {
    const missingMultiple =
      (!name ? 1 : 0) + (!email ? 1 : 0) + (!message ? 1 : 0) >= 2;
    const summaryError = missingMultiple
      ? 'Please complete your name, email address, and project brief.'
      : fieldErrors[firstErrorField];

    return {
      valid: false,
      error: summaryError,
      firstErrorField,
      fieldErrors,
    };
  }

  return { valid: true };
}

/**
 * Generates a deterministic-format TekBrandify® 48h sprint reference ID.
 */
export function generateInquiryRef(timestampMs: number = Date.now()): string {
  const suffix = Math.abs(timestampMs % 1000000)
    .toString(36)
    .toUpperCase()
    .padStart(4, '0');
  return `TEK-48H-${suffix}`;
}

export interface ResendEmailPayload {
  from: string;
  to: string[];
  replyTo?: string;
  subject: string;
  text: string;
  html: string;
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Sanitizes the From header so non-ASCII symbols like ® or control chars don't trigger spam filters or header injection.
 */
export function sanitizeFromHeader(rawFrom?: string): string {
  const trimmed = sanitizeHeaderValue(rawFrom || '');
  if (!trimmed) {
    return 'TekBrandify Studio <support@tekbrandify.com.ng>';
  }
  return trimmed.replace(/®/g, '').replace(/\s+/g, ' ').trim();
}

/**
 * Encodes inquiry fields as application/x-www-form-urlencoded for native Netlify Forms (`data-netlify="true"`).
 */
export function encodeNetlifyFormPayload(fields: Record<string, string>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(fields)) {
    params.append(key, value);
  }
  return params.toString();
}

/**
 * Pure builder for transactional email payload when a new 48h Rapid Sprint brief arrives.
 */
export function buildResendInquiryEmailPayload(
  inquiry: {
    referenceId: string;
    name: string;
    email: string;
    phone?: string;
    services: string[];
    message: string;
    createdAt: string;
    lagosTimestamp?: string;
  },
  options?: {
    fromEmail?: string;
    toEmail?: string | string[];
    includeReplyTo?: boolean;
  }
): ResendEmailPayload {
  const from = sanitizeFromHeader(options?.fromEmail);
  const rawTo = options?.toEmail;
  const toList = Array.isArray(rawTo)
    ? rawTo.map((e) => sanitizeHeaderValue(e)).filter(Boolean)
    : rawTo?.trim()
      ? rawTo
          .split(',')
          .map((e) => sanitizeHeaderValue(e))
          .filter(Boolean)
      : ['support@tekbrandify.com.ng'];

  const servicesLabel =
    inquiry.services && inquiry.services.length > 0
      ? inquiry.services.join(', ')
      : 'Custom 48h Sprint';
  const subject = sanitizeHeaderValue(
    `[${inquiry.referenceId}] New 48h Rapid Sprint Brief - ${inquiry.name}`
  );

  const parsedDate = inquiry.createdAt ? new Date(inquiry.createdAt) : new Date();
  const formattedLagosTime =
    inquiry.lagosTimestamp ||
    (Number.isNaN(parsedDate.getTime())
      ? inquiry.createdAt
      : formatLagosDateTime(parsedDate));

  const text = [
    `TekBrandify Studio — New 48h Rapid Sprint Inquiry`,
    `Reference ID: ${inquiry.referenceId}`,
    `Lagos Time (WAT / UTC+1): ${formattedLagosTime}`,
    ``,
    `Client Name: ${inquiry.name}`,
    `Client Email: ${inquiry.email}`,
    ...(inquiry.phone ? [`Phone / WhatsApp: ${inquiry.phone}`] : []),
    `Selected Pillars: ${servicesLabel}`,
    ``,
    `Project Brief:`,
    inquiry.message,
    ``,
    `Direct Reply: mailto:${inquiry.email}`,
  ].join('\n');

  const safeName = escapeHtml(inquiry.name);
  const safeEmail = escapeHtml(inquiry.email);
  const safePhone = inquiry.phone ? escapeHtml(inquiry.phone) : 'Not provided';
  const safeServices = escapeHtml(servicesLabel);
  const safeMessage = escapeHtml(inquiry.message).replace(/\n/g, '<br/>');
  const safeRef = escapeHtml(inquiry.referenceId);
  const safeTime = escapeHtml(formattedLagosTime);

  const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f7f7f8; color: #111111; padding: 28px; border-radius: 12px; max-width: 640px; margin: 0 auto; border: 1px solid #e5e7eb;">
      <div style="background-color: #0d0d0d; color: #ffffff; padding: 20px 24px; border-radius: 10px; margin-bottom: 20px;">
        <div style="font-size: 12px; text-transform: uppercase; letter-spacing: 0.08em; color: #F16B0D; margin-bottom: 6px;">TekBrandify Studio • Lagos, Nigeria (+234)</div>
        <h1 style="margin: 0; font-size: 20px; font-weight: 600; color: #ffffff;">New 48h Rapid Sprint Brief (${safeRef})</h1>
        <div style="margin-top: 6px; font-size: 12px; color: #a1a1aa;">${safeTime}</div>
      </div>
      <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px; font-size: 14px; background: #ffffff; border-radius: 10px; padding: 16px; border: 1px solid #e5e7eb;">
        <tr>
          <td style="padding: 10px 14px; color: #52525b; width: 150px; border-bottom: 1px solid #f4f4f5;">Client Name</td>
          <td style="padding: 10px 14px; color: #111111; font-weight: 600; border-bottom: 1px solid #f4f4f5;">${safeName}</td>
        </tr>
        <tr>
          <td style="padding: 10px 14px; color: #52525b; border-bottom: 1px solid #f4f4f5;">Client Email</td>
          <td style="padding: 10px 14px; border-bottom: 1px solid #f4f4f5;"><a href="mailto:${safeEmail}" style="color: #F16B0D; font-weight: 600; text-decoration: none;">${safeEmail}</a></td>
        </tr>
        <tr>
          <td style="padding: 10px 14px; color: #52525b; border-bottom: 1px solid #f4f4f5;">Phone / WhatsApp</td>
          <td style="padding: 10px 14px; color: #111111; border-bottom: 1px solid #f4f4f5;">${safePhone}</td>
        </tr>
        <tr>
          <td style="padding: 10px 14px; color: #52525b;">Service Pillars</td>
          <td style="padding: 10px 14px; color: #F16B0D; font-weight: 600;">${safeServices}</td>
        </tr>
      </table>
      <div style="background: #ffffff; border: 1px solid #e5e7eb; border-radius: 10px; padding: 16px; margin-bottom: 20px;">
        <div style="font-size: 11px; text-transform: uppercase; letter-spacing: 0.08em; color: #71717a; margin-bottom: 8px;">Project Brief &amp; 48h Sprint Scope</div>
        <div style="font-size: 14px; line-height: 1.6; color: #18181b;">${safeMessage}</div>
      </div>
      <div style="margin-bottom: 20px;">
        <a href="mailto:${safeEmail}?subject=Re:%20TekBrandify%2048h%20Rapid%20Sprint%20Brief%20(${safeRef})" style="display: inline-block; background-color: #F16B0D; color: #ffffff; font-weight: 600; font-size: 13px; padding: 10px 18px; border-radius: 999px; text-decoration: none;">Reply Directly to ${safeName} (${safeEmail})</a>
      </div>
      <div style="font-size: 12px; color: #71717a; border-top: 1px solid #e5e7eb; padding-top: 12px;">
        Dispatched via TekBrandify Studio Engine • Lagos, Nigeria (6°27'N, 3°21'E • WAT UTC+1 • NGN • +234)
      </div>
    </div>
  `.trim();

  const payload: ResendEmailPayload = {
    from,
    to: toList,
    subject,
    text,
    html,
  };

  if (options?.includeReplyTo !== false) {
    payload.replyTo = sanitizeHeaderValue(inquiry.email);
  }

  return payload;
}

const BANNED_FILLER_PHRASES = [
  'revolutionize',
  'supercharge',
  'cutting edge',
  'effortless',
  'transform your workflow',
  'take it to the next level',
  'harness the power',
  'world class',
];

export interface CopyAuditIssue {
  text: string;
  reason: string;
}

/**
 * Pure validator enforcing landing-page-design copy rules:
 * no hyphens in UI prose/labels and no banned filler buzzwords.
 */
export function auditCopyCompliance(texts: string[]): CopyAuditIssue[] {
  const issues: CopyAuditIssue[] = [];
  for (const raw of texts) {
    const text = String(raw || '').trim();
    if (!text) continue;
    if (text.includes('-')) {
      issues.push({ text, reason: 'Contains hyphen character (-)' });
    }
    const lower = text.toLowerCase();
    for (const banned of BANNED_FILLER_PHRASES) {
      if (lower.includes(banned)) {
        issues.push({ text, reason: `Contains banned filler phrase: "${banned}"` });
      }
    }
  }
  return issues;
}
