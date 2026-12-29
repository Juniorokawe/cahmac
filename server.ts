import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { Request, Response, NextFunction } from 'express';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Session signing key from environment, with ephemeral in-memory CSPRNG fallback
const SESSION_SECRET =
  process.env.SESSION_SECRET && process.env.SESSION_SECRET.trim().length >= 16
    ? process.env.SESSION_SECRET.trim()
    : crypto.randomBytes(32).toString('hex');

const SESSION_TTL_MS = 8 * 60 * 60 * 1000; // 8 hours
const DATA_DIR = path.resolve(__dirname, '.data');
const STORE_PATH = path.resolve(DATA_DIR, 'admin-store.json');

type QuoteStatus = 'new' | 'in_progress' | 'quoted' | 'closed';
type AgencyId = 'libreville' | 'port-gentil' | 'franceville' | 'moanda';
type TeamCity = 'Libreville' | 'Port-Gentil' | 'Franceville' | 'Moanda';

interface StoredAdmin {
  email: string;
  passwordSalt: string;
  passwordHash: string;
  createdAt: string;
}

interface StoredQuote {
  id: string;
  refCode: string;
  clientType: 'company' | 'individual';
  agencyId: AgencyId;
  agencyCity: string;
  company: string;
  contactName: string;
  email: string;
  phone: string;
  sector: string;
  volume: string;
  services: string[];
  details: string;
  status: QuoteStatus;
  internalNotes: string;
  createdAt: string;
  updatedAt: string;
}

interface StoredTeamMember {
  id: string;
  name: string;
  role: string;
  roleEn?: string;
  city: TeamCity;
  image: string;
  isActive?: boolean;
}

interface StoreData {
  admin: StoredAdmin | null;
  quotes: StoredQuote[];
  teamMembers: StoredTeamMember[] | null;
}

interface AuthenticatedRequest extends Request {
  adminSession?: {
    email: string;
    role: string;
    exp: number;
  };
}

const VALID_AGENCIES = new Set<AgencyId>(['libreville', 'port-gentil', 'franceville', 'moanda']);
const VALID_STATUSES = new Set<QuoteStatus>(['new', 'in_progress', 'quoted', 'closed']);
const VALID_CITIES = new Set<TeamCity>(['Libreville', 'Port-Gentil', 'Franceville', 'Moanda']);

// Simple in-memory rate limiter for auth endpoints
const authAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_AUTH_ATTEMPTS = 12;
const RATE_WINDOW_MS = 15 * 60 * 1000;

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = authAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    authAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_AUTH_ATTEMPTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

function resetRateLimit(ip: string): void {
  authAttempts.delete(ip);
}

// Separate in-memory rate limiter for public quote form submissions (anti-spam)
const quoteAttempts = new Map<string, { count: number; resetAt: number }>();
const MAX_QUOTE_ATTEMPTS = 10;

function checkQuoteRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = quoteAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    quoteAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= MAX_QUOTE_ATTEMPTS) {
    return false;
  }
  entry.count += 1;
  return true;
}

function getClientIp(req: Request): string {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.length > 0) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket.remoteAddress || 'unknown';
}

function loadStore(): StoreData {
  try {
    if (fs.existsSync(STORE_PATH)) {
      const raw = fs.readFileSync(STORE_PATH, 'utf8');
      const parsed = JSON.parse(raw) as Partial<StoreData>;
      return {
        admin: parsed.admin || null,
        quotes: Array.isArray(parsed.quotes) ? parsed.quotes : [],
        teamMembers: Array.isArray(parsed.teamMembers) ? parsed.teamMembers : null,
      };
    }
  } catch {
    // Fallback cleanly to empty in-memory store
  }
  return { admin: null, quotes: [], teamMembers: null };
}

let store: StoreData = loadStore();

function saveStore(): void {
  try {
    if (!fs.existsSync(DATA_DIR)) {
      fs.mkdirSync(DATA_DIR, { recursive: true, mode: 0o700 });
    }
    const tmpPath = `${STORE_PATH}.tmp`;
    fs.writeFileSync(tmpPath, JSON.stringify(store, null, 2), { encoding: 'utf8', mode: 0o600 });
    fs.renameSync(tmpPath, STORE_PATH);
  } catch {
    // Ignore disk write failure on read-only environments; memory store remains active
  }
}

function hashPassword(password: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

function verifyPassword(password: string, salt: string, expectedHashHex: string): boolean {
  const derived = crypto.scryptSync(password, salt, 64);
  const expected = Buffer.from(expectedHashHex, 'hex');
  if (derived.length !== expected.length) return false;
  return crypto.timingSafeEqual(derived, expected);
}

function timingSafeStringEqual(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) {
    // Still run constant-time work to reduce timing leak
    crypto.timingSafeEqual(bufA, bufA);
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}

function signSessionToken(email: string, role: string): string {
  const payload = {
    email,
    role,
    exp: Date.now() + SESSION_TTL_MS,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');
  return `${encodedPayload}.${sig}`;
}

function verifySessionToken(
  token: string
): { email: string; role: string; exp: number } | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encodedPayload, providedSig] = parts;
  if (!encodedPayload || !providedSig) return null;

  const expectedSig = crypto
    .createHmac('sha256', SESSION_SECRET)
    .update(encodedPayload)
    .digest('base64url');

  if (!timingSafeStringEqual(providedSig, expectedSig)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encodedPayload, 'base64url').toString('utf8')
    ) as { email?: unknown; role?: unknown; exp?: unknown };
    if (
      typeof payload.email !== 'string' ||
      typeof payload.role !== 'string' ||
      typeof payload.exp !== 'number'
    ) {
      return null;
    }
    if (Date.now() > payload.exp) return null;
    return { email: payload.email, role: payload.role, exp: payload.exp };
  } catch {
    return null;
  }
}

function getEnvAdminCredentials(): { email: string; password: string } | null {
  const envPass = process.env.ADMIN_PASSWORD?.trim() || '';
  if (!envPass) return null;
  const envEmail = (process.env.ADMIN_EMAIL?.trim() || 'managergeneral.cahmac@gmail.com').toLowerCase();
  return { email: envEmail, password: envPass };
}

function cleanText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  return value.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return email.length >= 5 && email.length <= 160 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function isSafeImageUrl(url: string): boolean {
  if (!url) return true;
  if (url.startsWith('/') && !url.startsWith('//')) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

function requireAdminAuth(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentification administrateur requise.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const session = verifySessionToken(token);
  if (!session) {
    res.status(401).json({ error: 'Session expirée ou invalide. Veuillez vous reconnecter.' });
    return;
  }
  req.adminSession = session;
  next();
}

function createApiRouter(): express.Router {
  const router = express.Router();

  // Security headers for API responses
  router.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Cache-Control', 'no-store');
    next();
  });

  // Public: Submit a quote request from the website (with rate limit + anti-spam)
  router.post('/quotes', (req, res) => {
    const ip = getClientIp(req);
    if (!checkQuoteRateLimit(ip)) {
      res.status(429).json({
        error: 'Trop de demandes envoyées depuis cette connexion. Veuillez réessayer plus tard.',
      });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;

    // Silent honeypot rejection for bots
    if (typeof body.website === 'string' && body.website.trim().length > 0) {
      res.status(200).json({ ok: true, refCode: 'CAHMAC-OK' });
      return;
    }

    // Timing check: reject instant automated submissions (< 1.2s)
    if (typeof body.startedAt === 'number' && Number.isFinite(body.startedAt)) {
      const elapsed = Date.now() - body.startedAt;
      if (elapsed >= 0 && elapsed < 1200) {
        res.status(200).json({ ok: true, refCode: 'CAHMAC-OK' });
        return;
      }
    }

    const clientType = body.clientType === 'individual' ? 'individual' : 'company';
    const agencyIdRaw = cleanText(body.agencyId, 32) as AgencyId;
    const agencyId: AgencyId = VALID_AGENCIES.has(agencyIdRaw) ? agencyIdRaw : 'libreville';
    const agencyCity = cleanText(body.agencyCity, 80) || 'Libreville';
    const company = cleanText(body.company, 160);
    const contactName = cleanText(body.contactName, 160);
    const email = cleanText(body.email, 160).toLowerCase();
    const phone = cleanText(body.phone, 40);
    const sector = cleanText(body.sector, 160);
    const volume = cleanText(body.volume, 160);
    const details = cleanText(body.details, 3000);
    const rawRef = cleanText(body.refCode, 40);
    const refCode = rawRef || `CAHMAC-${new Date().getFullYear()}-${crypto.randomInt(1000, 9999)}`;

    const services = Array.isArray(body.services)
      ? body.services
          .map((item) => cleanText(item, 140))
          .filter(Boolean)
          .slice(0, 20)
      : [];

    if (!contactName) {
      res.status(400).json({ error: 'Le nom du demandeur est requis.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Adresse e-mail invalide.' });
      return;
    }
    if (!/^[+\d\s().-]{7,25}$/.test(phone)) {
      res.status(400).json({ error: 'Numéro de téléphone invalide.' });
      return;
    }

    const now = new Date().toISOString();
    const quote: StoredQuote = {
      id: crypto.randomUUID(),
      refCode,
      clientType,
      agencyId,
      agencyCity,
      company: clientType === 'individual' ? '' : company,
      contactName,
      email,
      phone,
      sector: clientType === 'individual' ? '' : sector,
      volume,
      services,
      details,
      status: 'new',
      internalNotes: '',
      createdAt: now,
      updatedAt: now,
    };

    store.quotes.unshift(quote);
    if (store.quotes.length > 500) {
      store.quotes = store.quotes.slice(0, 500);
    }
    saveStore();

    res.status(201).json({ id: quote.id, refCode: quote.refCode });
  });

  // Public: Optionally return admin-customized team members
  router.get('/public/team', (_req, res) => {
    if (!store.teamMembers) {
      res.json({ members: null });
      return;
    }
    res.json({
      members: store.teamMembers.filter((m) => m.isActive !== false),
    });
  });

  // Public: Check admin setup status (never exposes credentials)
  router.get('/admin/status', (_req, res) => {
    const envAdmin = getEnvAdminCredentials();
    if (envAdmin) {
      res.json({
        backend: 'server',
        configured: true,
        envManaged: true,
        setupRequired: false,
      });
      return;
    }
    if (store.admin) {
      res.json({
        backend: 'server',
        configured: true,
        envManaged: false,
        setupRequired: false,
      });
      return;
    }
    res.json({
      backend: 'server',
      configured: false,
      envManaged: false,
      setupRequired: true,
    });
  });

  // One-time first-run admin account setup (locked once claimed or when ADMIN_PASSWORD is set)
  router.post('/admin/setup', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'Trop de tentatives. Veuillez réessayer dans quelques minutes.' });
      return;
    }

    if (getEnvAdminCredentials() || store.admin) {
      res.status(409).json({ error: 'Un compte administrateur est déjà configuré.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const email = cleanText(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Veuillez renseigner une adresse e-mail valide.' });
      return;
    }
    if (password.length < 8 || password.length > 128) {
      res.status(400).json({
        error: 'Le mot de passe administrateur doit contenir au moins 8 caractères.',
      });
      return;
    }

    const { salt, hash } = hashPassword(password);
    store.admin = {
      email,
      passwordSalt: salt,
      passwordHash: hash,
      createdAt: new Date().toISOString(),
    };
    saveStore();
    resetRateLimit(ip);

    const token = signSessionToken(email, 'super_admin');
    res.status(201).json({ token, email, role: 'super_admin' });
  });

  // Admin login
  router.post('/admin/login', (req, res) => {
    const ip = getClientIp(req);
    if (!checkRateLimit(ip)) {
      res.status(429).json({ error: 'Trop de tentatives. Veuillez réessayer dans quelques minutes.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const email = cleanText(body.email, 160).toLowerCase();
    const password = typeof body.password === 'string' ? body.password : '';

    if (!email || !password) {
      res.status(400).json({ error: 'E-mail et mot de passe requis.' });
      return;
    }

    const envAdmin = getEnvAdminCredentials();
    if (envAdmin) {
      const emailOk = timingSafeStringEqual(email, envAdmin.email);
      const passOk = timingSafeStringEqual(password, envAdmin.password);
      if (!emailOk || !passOk) {
        res.status(401).json({ error: 'Identifiants administrateur invalides.' });
        return;
      }
      resetRateLimit(ip);
      const token = signSessionToken(envAdmin.email, 'super_admin');
      res.json({ token, email: envAdmin.email, role: 'super_admin' });
      return;
    }

    if (!store.admin) {
      res.status(403).json({
        error: 'Aucun compte administrateur initialisé. Veuillez créer votre accès.',
      });
      return;
    }

    const emailOk = timingSafeStringEqual(email, store.admin.email);
    const passOk = verifyPassword(password, store.admin.passwordSalt, store.admin.passwordHash);
    if (!emailOk || !passOk) {
      res.status(401).json({ error: 'Identifiants administrateur invalides.' });
      return;
    }

    resetRateLimit(ip);
    const token = signSessionToken(store.admin.email, 'super_admin');
    res.json({ token, email: store.admin.email, role: 'super_admin' });
  });

  // Protected: Verify current session
  router.get('/admin/session', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    res.json({
      email: req.adminSession?.email,
      role: req.adminSession?.role,
      envManaged: Boolean(getEnvAdminCredentials()),
    });
  });

  // Protected: Change password (only when not managed by ADMIN_PASSWORD env var)
  router.post('/admin/change-password', requireAdminAuth, (req: AuthenticatedRequest, res) => {
    if (getEnvAdminCredentials()) {
      res.status(400).json({
        error: 'Le mot de passe est défini via la variable serveur ADMIN_PASSWORD.',
      });
      return;
    }
    if (!store.admin) {
      res.status(404).json({ error: 'Compte administrateur introuvable.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : '';
    const newPassword = typeof body.newPassword === 'string' ? body.newPassword : '';

    if (!verifyPassword(currentPassword, store.admin.passwordSalt, store.admin.passwordHash)) {
      res.status(401).json({ error: 'Mot de passe actuel incorrect.' });
      return;
    }
    if (newPassword.length < 8 || newPassword.length > 128) {
      res.status(400).json({ error: 'Le nouveau mot de passe doit contenir au moins 8 caractères.' });
      return;
    }

    const { salt, hash } = hashPassword(newPassword);
    store.admin.passwordSalt = salt;
    store.admin.passwordHash = hash;
    saveStore();

    res.json({ ok: true });
  });

  // Protected: List all quote requests
  router.get('/admin/quotes', requireAdminAuth, (_req, res) => {
    res.json({ quotes: store.quotes });
  });

  // Protected: Update quote status / internal notes
  router.patch('/admin/quotes/:id', requireAdminAuth, (req, res) => {
    const id = cleanText(req.params.id, 80);
    const quote = store.quotes.find((q) => q.id === id);
    if (!quote) {
      res.status(404).json({ error: 'Demande de devis introuvable.' });
      return;
    }

    const body = (req.body || {}) as Record<string, unknown>;
    if (typeof body.status === 'string') {
      const nextStatus = body.status as QuoteStatus;
      if (!VALID_STATUSES.has(nextStatus)) {
        res.status(400).json({ error: 'Statut invalide.' });
        return;
      }
      quote.status = nextStatus;
    }
    if (typeof body.internalNotes === 'string') {
      quote.internalNotes = body.internalNotes.slice(0, 3000);
    }
    quote.updatedAt = new Date().toISOString();
    saveStore();

    res.json({ quote });
  });

  // Protected: Delete quote request
  router.delete('/admin/quotes/:id', requireAdminAuth, (req, res) => {
    const id = cleanText(req.params.id, 80);
    const initialLen = store.quotes.length;
    store.quotes = store.quotes.filter((q) => q.id !== id);
    if (store.quotes.length === initialLen) {
      res.status(404).json({ error: 'Demande de devis introuvable.' });
      return;
    }
    saveStore();
    res.json({ ok: true });
  });

  // Protected: Get managed team members
  router.get('/admin/team', requireAdminAuth, (_req, res) => {
    res.json({ members: store.teamMembers });
  });

  // Protected: Save full managed team list
  router.put('/admin/team', requireAdminAuth, (req, res) => {
    const body = (req.body || {}) as Record<string, unknown>;
    if (!Array.isArray(body.members)) {
      res.status(400).json({ error: 'Liste des membres invalide.' });
      return;
    }

    const sanitized: StoredTeamMember[] = [];
    for (const raw of body.members.slice(0, 100)) {
      if (!raw || typeof raw !== 'object') continue;
      const item = raw as Record<string, unknown>;
      const id = cleanText(item.id, 80) || crypto.randomUUID();
      const name = cleanText(item.name, 140);
      const role = cleanText(item.role, 180);
      const roleEn = cleanText(item.roleEn, 180);
      const cityRaw = cleanText(item.city, 40) as TeamCity;
      const city: TeamCity = VALID_CITIES.has(cityRaw) ? cityRaw : 'Libreville';
      const image = cleanText(item.image, 500);
      const isActive = item.isActive !== false;

      if (!name || !role) continue;
      if (!isSafeImageUrl(image)) {
        res.status(400).json({ error: 'URL de photo non autorisée.' });
        return;
      }

      sanitized.push({
        id,
        name,
        role,
        roleEn: roleEn || role,
        city,
        image,
        isActive,
      });
    }

    store.teamMembers = sanitized;
    saveStore();
    res.json({ members: store.teamMembers });
  });

  return router;
}

async function startServer(): Promise<void> {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', 1);
  app.use(express.json({ limit: '100kb' }));

  // Enforce HTTPS behind proxy in production + baseline security headers
  app.use((req, res, next) => {
    const host = (req.headers.host || '').toLowerCase();
    const isLocalHost =
      host.startsWith('localhost') || host.startsWith('127.0.0.1') || host.startsWith('[::1]');
    const proto = req.headers['x-forwarded-proto'];
    if (IS_PROD && !isLocalHost && proto === 'http') {
      res.redirect(301, `https://${req.headers.host}${req.originalUrl}`);
      return;
    }

    res.setHeader('Strict-Transport-Security', 'max-age=63072000; includeSubDomains; preload');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');

    if (req.path === '/admin' || req.path.startsWith('/admin/')) {
      res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
      res.setHeader('Cache-Control', 'no-store');
    }
    next();
  });

  // Mount API routes
  app.use('/api', createApiRouter());

  // 404 for unknown API paths
  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'Route API introuvable.' });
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
    const indexPath = path.resolve(distDir, 'index.html');

    app.use(express.static(distDir, { index: false }));

    app.use((req, res, next) => {
      if (req.method !== 'GET') {
        next();
        return;
      }
      if (fs.existsSync(indexPath) && indexPath.startsWith(distDir + path.sep)) {
        res.sendFile(indexPath);
      } else {
        res.status(404).send('Build not found. Run npm run build first.');
      }
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`CAHMAC server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start CAHMAC server:', err);
  process.exit(1);
});
