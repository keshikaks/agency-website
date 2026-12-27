const ALLOWED_SERVICES = new Set([
  'Help choosing a service',
  'CRM Solutions',
  'Software Development',
  'Web Development',
  'Graphic Design',
]);

const MAX_BODY_BYTES = 16 * 1024;
const REQUEST_TIMEOUT_MS = 12000;
const RATE_WINDOW_MS = 10 * 60 * 1000;
const RATE_MAX_REQUESTS = 5;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const URL_RE = /https?:\/\/|www\./gi;

const rateBuckets = new Map();

function sanitizeSingleLine(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

function sanitizeMultiline(value, maxLen) {
  if (typeof value !== 'string') return '';
  return value
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

function getClientIp(req) {
  const forwarded = req.headers?.['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function isRateLimited(ip, now = Date.now()) {
  if (rateBuckets.size > 500) {
    for (const [key, entry] of rateBuckets) {
      if (now > entry.resetAt) rateBuckets.delete(key);
    }
  }
  const current = rateBuckets.get(ip);
  if (!current || now > current.resetAt) {
    rateBuckets.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return false;
  }
  current.count += 1;
  return current.count > RATE_MAX_REQUESTS;
}

async function readJsonBody(req) {
  const contentLength = Number(req.headers?.['content-length'] || 0);
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    const err = new Error('Payload too large');
    err.status = 413;
    throw err;
  }

  if (req.body !== undefined && req.body !== null) {
    if (typeof req.body === 'string') {
      if (Buffer.byteLength(req.body, 'utf8') > MAX_BODY_BYTES) {
        const err = new Error('Payload too large');
        err.status = 413;
        throw err;
      }
      return JSON.parse(req.body);
    }
    if (typeof req.body === 'object' && !Buffer.isBuffer(req.body)) {
      if (Buffer.byteLength(JSON.stringify(req.body), 'utf8') > MAX_BODY_BYTES) {
        const err = new Error('Payload too large');
        err.status = 413;
        throw err;
      }
      return req.body;
    }
  }

  const chunks = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > MAX_BODY_BYTES) {
      const err = new Error('Payload too large');
      err.status = 413;
      throw err;
    }
    chunks.push(buf);
  }
  const raw = Buffer.concat(chunks).toString('utf8');
  return raw ? JSON.parse(raw) : null;
}

function sendJson(res, statusCode, body) {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(body));
}

async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return sendJson(res, 405, { success: false, message: 'Method not allowed' });
  }

  const apiSecret = process.env.API_SECRET;
  const scriptUrl = process.env.GOOGLE_SCRIPT_URL;
  let parsedScriptUrl = null;
  try {
    if (scriptUrl) parsedScriptUrl = new URL(scriptUrl);
  } catch {
    parsedScriptUrl = null;
  }

  if (!apiSecret || !parsedScriptUrl || parsedScriptUrl.protocol !== 'https:') {
    return sendJson(res, 500, { success: false, message: 'Server configuration error' });
  }

  const ip = getClientIp(req);
  if (isRateLimited(ip)) {
    return sendJson(res, 429, { success: false, message: 'Too many requests' });
  }

  const contentType = String(req.headers?.['content-type'] || '');
  if (contentType && !contentType.toLowerCase().includes('application/json')) {
    return sendJson(res, 415, { success: false, message: 'Unsupported content type' });
  }

  let body;
  try {
    body = await readJsonBody(req);
  } catch (err) {
    const status = err && err.status === 413 ? 413 : 400;
    return sendJson(res, status, {
      success: false,
      message: status === 413 ? 'Submission is too large' : 'Invalid request payload',
    });
  }

  if (!body || typeof body !== 'object' || Array.isArray(body)) {
    return sendJson(res, 400, { success: false, message: 'Invalid request payload' });
  }

  // Honeypot check (silent rejection without forwarding spam)
  const honeypot = sanitizeSingleLine(body.website || body._honey || '', 200);
  if (honeypot) {
    return sendJson(res, 400, { success: false, message: 'Invalid submission' });
  }

  const name = sanitizeSingleLine(body.name, 100);
  const business = sanitizeSingleLine(body.business || '', 120);
  const email = sanitizeSingleLine(body.email, 254);
  const whatsapp = sanitizeSingleLine(body.whatsapp || '', 25);
  const service = sanitizeSingleLine(body.service, 80);
  const budget = sanitizeSingleLine(body.budget || '', 60);
  const details = sanitizeMultiline(body.details ?? body.message ?? '', 1800);

  if (!name || !email || !service || !details) {
    return sendJson(res, 400, { success: false, message: 'Missing required fields' });
  }

  if (!EMAIL_RE.test(email)) {
    return sendJson(res, 400, { success: false, message: 'Invalid email address' });
  }

  if (!ALLOWED_SERVICES.has(service)) {
    return sendJson(res, 400, { success: false, message: 'Invalid service selection' });
  }

  const linkMatches = details.match(URL_RE);
  if (linkMatches && linkMatches.length > 3) {
    return sendJson(res, 400, { success: false, message: 'Invalid submission' });
  }

  const upstreamPayload = {
    secret: apiSecret,
    name,
    business,
    email,
    whatsapp,
    service,
    budget,
    details,
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);

  try {
    const upstreamRes = await fetch(parsedScriptUrl.toString(), {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify(upstreamPayload),
      redirect: 'follow',
      signal: controller.signal,
    });

    const rawText = await upstreamRes.text();
    let result = null;
    try {
      result = rawText ? JSON.parse(rawText) : null;
    } catch {
      result = null;
    }

    if (!upstreamRes.ok || !result || result.success !== true) {
      return sendJson(res, 502, { success: false, message: 'Failed to deliver enquiry' });
    }

    return sendJson(res, 200, {
      success: true,
      message: typeof result.message === 'string' && result.message ? result.message : 'Enquiry received successfully',
    });
  } catch (err) {
    const isTimeout = err && err.name === 'AbortError';
    return sendJson(res, isTimeout ? 504 : 502, {
      success: false,
      message: isTimeout ? 'Request timed out' : 'Failed to deliver enquiry',
    });
  } finally {
    clearTimeout(timeoutId);
  }
}

handler._resetRateLimitsForTest = () => rateBuckets.clear();
module.exports = handler;
