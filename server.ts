import 'dotenv/config';
import crypto from 'crypto';
import express, { type Request, type Response } from 'express';
import { cert, initializeApp, type ServiceAccount } from 'firebase-admin/app';
import { getFirestore, type Firestore } from 'firebase-admin/firestore';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

// Load public Firebase web API key solely for verifying incoming Admin Bearer ID tokens
let firebaseWebApiKey = '';
let firestoreDatabaseId = '';
try {
  const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
    if (typeof parsed.apiKey === 'string') {
      firebaseWebApiKey = parsed.apiKey;
    }
    if (typeof parsed.firestoreDatabaseId === 'string') {
      firestoreDatabaseId = parsed.firestoreDatabaseId;
    }
  }
} catch {
  // Handled gracefully if config is absent
}

// Non-PII server-side dispatch history ring buffer
interface DispatchRecord {
  id: string;
  timestamp: string;
  funnel: 'real_estate' | 'recruitment' | 'contact';
  conversionIdentifier: string;
  destination: string;
  status: 'sent' | 'not_configured' | 'error' | 'saved_pending';
  httpStatus?: number;
  message: string;
  pagePath: string;
  utmSource: string;
  utmCampaign: string;
}

const dispatchHistory: DispatchRecord[] = [];
const MAX_DISPATCH_HISTORY = 80;

function recordDispatch(entry: Omit<DispatchRecord, 'id' | 'timestamp'>) {
  dispatchHistory.unshift({
    id: `dsp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    timestamp: new Date().toISOString(),
    ...entry,
  });
  if (dispatchHistory.length > MAX_DISPATCH_HISTORY) {
    dispatchHistory.length = MAX_DISPATCH_HISTORY;
  }
}

// Per-IP sliding-window rate limiter for public lead intake
const RATE_WINDOW_MS = 15 * 60 * 1000;
const RATE_MAX_REQUESTS = 15;
const rateStore = new Map<string, number[]>();

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (rateStore.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= RATE_MAX_REQUESTS) {
    rateStore.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  rateStore.set(ip, timestamps);
  return false;
}

// =========================================================
// SOL EDITORIAL INBOX (Authenticated Webhook Queue for BARUK NEWS)
// =========================================================
interface SolInboxItem {
  id: string;
  title: string;
  subtitle: string;
  slug: string;
  authorName: string;
  categorySlug: string;
  categoryName: string;
  coverImageUrl: string;
  coverImageCredit: string;
  summary: string;
  content: string;
  sources: string[];
  tags: string[];
  scheduledDate: string;
  receivedAt: string;
  sourceAgent: string;
}

const SOL_DATA_DIR = path.resolve(__dirname, '.data');
const SOL_INBOX_FILE = path.resolve(SOL_DATA_DIR, 'sol_inbox.json');
const MAX_SOL_INBOX = 60;

const SOL_CATEGORIES: Record<string, string> = {
  'mercado-imobiliario': 'Mercado Imobiliário',
  'minha-casa-minha-vida': 'Minha Casa Minha Vida',
  'financiamento-habitacional': 'Financiamento Habitacional',
  fgts: 'FGTS',
  'documentacao-imobiliaria': 'Documentação Imobiliária',
  'economia-e-habitacao': 'Economia e Habitação',
  'desenvolvimento-regional': 'Desenvolvimento Regional',
  'arquitetura-e-construcao': 'Arquitetura e Construção',
  empreendimentos: 'Empreendimentos',
  'carreira-imobiliaria': 'Carreira Imobiliária',
  'noticias-baruk-tigers': 'Notícias BARUK TIGERS',
};

function loadSolInbox(): SolInboxItem[] {
  try {
    if (!fs.existsSync(SOL_INBOX_FILE)) return [];
    const raw = fs.readFileSync(SOL_INBOX_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as SolInboxItem[]).slice(0, MAX_SOL_INBOX) : [];
  } catch {
    return [];
  }
}

function saveSolInbox(items: SolInboxItem[]): void {
  try {
    if (!fs.existsSync(SOL_DATA_DIR)) {
      fs.mkdirSync(SOL_DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(SOL_INBOX_FILE, JSON.stringify(items.slice(0, MAX_SOL_INBOX), null, 2), 'utf-8');
  } catch {
    // Fallback gracefully to in-memory queue if filesystem is read-only
  }
}

let solInbox: SolInboxItem[] = loadSolInbox();

// =========================================================
// FIRESTORE INBOX (correção Sol, 09/12/2026)
// A Fila da Sol vivia só num arquivo local (.data/sol_inbox.json) e
// na memória do servidor. O plano gratuito do Render apaga esse
// arquivo a cada reinício/sono do servidor — foi assim que as
// matérias 01 e 02 se perderam. Agora a fila vive no Firestore
// (banco nomeado do projeto), que é permanente. O arquivo local
// continua como reserva: se o Firestore não estiver configurado ou
// falhar, o servidor segue usando o arquivo, sem quebrar o envio.
// Credencial: conta de serviço do Firebase, em base64, na variável
// FIREBASE_SERVICE_ACCOUNT_B64 do Render (nunca commitar a chave).
// =========================================================
const SOL_INBOX_COLLECTION = 'sol_inbox';
let firestoreDb: Firestore | null = null;

function initFirestoreInbox(): void {
  try {
    const b64 = process.env.FIREBASE_SERVICE_ACCOUNT_B64?.trim();
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
    if (!b64 && !raw) {
      console.log('[sol-inbox] Firestore not configured; using local file fallback');
      return;
    }
    const jsonText = b64 ? Buffer.from(b64, 'base64').toString('utf-8') : raw!;
    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    if (
      typeof parsed.project_id !== 'string' ||
      typeof parsed.private_key !== 'string' ||
      typeof parsed.client_email !== 'string'
    ) {
      console.log('[sol-inbox] Service account key incomplete; using local file fallback');
      return;
    }
    const app = initializeApp({
      credential: cert(parsed as unknown as ServiceAccount),
    });
    firestoreDb = getFirestore(app, firestoreDatabaseId || '(default)');
    console.log('[sol-inbox] Firestore persistence enabled (database: ' + (firestoreDatabaseId || '(default)') + ')');
  } catch {
    firestoreDb = null;
    console.log('[sol-inbox] Firestore init failed; using local file fallback');
  }
}

initFirestoreInbox();

function solInboxFromDoc(data: Record<string, unknown>): SolInboxItem | null {
  if (typeof data.id !== 'string' || typeof data.title !== 'string') return null;
  return data as unknown as SolInboxItem;
}

async function firestoreSaveInboxItem(item: SolInboxItem): Promise<boolean> {
  if (!firestoreDb) return false;
  try {
    await firestoreDb.collection(SOL_INBOX_COLLECTION).doc(item.id).set({ ...item });
    await firestorePruneInbox();
    return true;
  } catch {
    return false;
  }
}

async function firestorePruneInbox(): Promise<void> {
  if (!firestoreDb) return;
  try {
    const snap = await firestoreDb
      .collection(SOL_INBOX_COLLECTION)
      .orderBy('receivedAt', 'desc')
      .offset(MAX_SOL_INBOX)
      .limit(MAX_SOL_INBOX)
      .get();
    if (snap.empty) return;
    const batch = firestoreDb.batch();
    snap.docs.forEach((d) => batch.delete(d.ref));
    await batch.commit();
  } catch {
    // Best effort: pruning never breaks the submission
  }
}

async function firestoreListInbox(): Promise<SolInboxItem[] | null> {
  if (!firestoreDb) return null;
  try {
    const snap = await firestoreDb
      .collection(SOL_INBOX_COLLECTION)
      .orderBy('receivedAt', 'desc')
      .limit(MAX_SOL_INBOX)
      .get();
    const items: SolInboxItem[] = [];
    snap.forEach((d) => {
      const item = solInboxFromDoc(d.data());
      if (item) items.push(item);
    });
    return items;
  } catch {
    return null;
  }
}

async function firestoreDeleteInboxItem(id: string): Promise<boolean> {
  if (!firestoreDb) return false;
  try {
    await firestoreDb.collection(SOL_INBOX_COLLECTION).doc(id).delete();
    return true;
  } catch {
    return false;
  }
}

// Lê a fila: Firestore primeiro (fonte permanente); o arquivo local
// entra como reserva e completa itens que ainda não chegaram ao
// Firestore (por exemplo, se a gravação remota falhou uma vez).
async function readSolInbox(): Promise<SolInboxItem[]> {
  const fromFirestore = await firestoreListInbox();
  if (fromFirestore === null) return solInbox.slice(0, MAX_SOL_INBOX);
  const seen = new Set(fromFirestore.map((i) => i.id));
  const merged = [...fromFirestore];
  for (const item of solInbox) {
    if (!seen.has(item.id)) {
      merged.push(item);
      seen.add(item.id);
    }
  }
  merged.sort((a, b) => (a.receivedAt < b.receivedAt ? 1 : a.receivedAt > b.receivedAt ? -1 : 0));
  return merged.slice(0, MAX_SOL_INBOX);
}

// =========================================================
// PENDING LEADS QUEUE (Safety net when RD Station is down
// or not configured — leads are NEVER lost, only queued)
// =========================================================
interface PendingLead {
  id: string;
  timestamp: string;
  reason: 'not_configured' | 'rd_error' | 'webhook_error';
  destination: string;
  funnel: 'real_estate' | 'recruitment' | 'contact';
  conversionIdentifier: string;
  name: string;
  email: string;
  whatsapp: string;
  city: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
  utmContent: string;
  utmTerm: string;
  pagePath: string;
  developmentName: string;
  campaignTag: string;
  message: string;
  interestType: string;
  experience: string;
  availability: string;
  presentation: string;
}

const PENDING_LEADS_FILE = path.resolve(SOL_DATA_DIR, 'pending_leads.json');
const MAX_PENDING_LEADS = 200;

function loadPendingLeads(): PendingLead[] {
  try {
    if (!fs.existsSync(PENDING_LEADS_FILE)) return [];
    const raw = fs.readFileSync(PENDING_LEADS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as PendingLead[]).slice(0, MAX_PENDING_LEADS) : [];
  } catch {
    return [];
  }
}

function savePendingLeads(items: PendingLead[]): void {
  try {
    if (!fs.existsSync(SOL_DATA_DIR)) {
      fs.mkdirSync(SOL_DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(PENDING_LEADS_FILE, JSON.stringify(items.slice(0, MAX_PENDING_LEADS), null, 2), 'utf-8');
  } catch {
    // Fallback gracefully to in-memory queue if filesystem is read-only
  }
}

let pendingLeads: PendingLead[] = loadPendingLeads();

function queuePendingLead(
  lead: Omit<PendingLead, 'id' | 'timestamp'>
): PendingLead {
  const item: PendingLead = {
    id: `lead_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
    timestamp: new Date().toISOString(),
    ...lead,
  };
  pendingLeads.unshift(item);
  if (pendingLeads.length > MAX_PENDING_LEADS) pendingLeads.length = MAX_PENDING_LEADS;
  savePendingLeads(pendingLeads);
  return item;
}

// =========================================================
// LEAD BACKUP LOCAL (correção Sol, 08/12/2026)
// Todo lead validado é registrado em .data/leads_backup.json ANTES do
// envio ao RD Station, para que nenhum contato se perca quando a
// integração ainda não estiver configurada. O arquivo é ignorado pelo
// git (.gitignore) e só é legível pela rota autenticada /api/leads/backup.
// =========================================================
interface LeadBackupRecord {
  id: string;
  receivedAt: string;
  funnel: 'real_estate' | 'recruitment' | 'contact';
  name: string;
  email: string;
  whatsapp: string;
  city: string;
  pagePath: string;
  developmentName: string;
  campaignTag: string;
  message: string;
  utmSource: string;
  utmMedium: string;
  utmCampaign: string;
}

const LEADS_BACKUP_FILE = path.resolve(SOL_DATA_DIR, 'leads_backup.json');
const MAX_LEAD_BACKUP = 1000;

function loadLeadBackup(): LeadBackupRecord[] {
  try {
    if (!fs.existsSync(LEADS_BACKUP_FILE)) return [];
    const parsed = JSON.parse(fs.readFileSync(LEADS_BACKUP_FILE, 'utf-8'));
    return Array.isArray(parsed) ? (parsed as LeadBackupRecord[]).slice(0, MAX_LEAD_BACKUP) : [];
  } catch {
    return [];
  }
}

function saveLeadBackup(entry: Omit<LeadBackupRecord, 'id' | 'receivedAt'>): void {
  try {
    const items = loadLeadBackup();
    items.unshift({
      id: `lead_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      receivedAt: new Date().toISOString(),
      ...entry,
    });
    if (items.length > MAX_LEAD_BACKUP) items.length = MAX_LEAD_BACKUP;
    if (!fs.existsSync(SOL_DATA_DIR)) {
      fs.mkdirSync(SOL_DATA_DIR, { recursive: true });
    }
    fs.writeFileSync(LEADS_BACKUP_FILE, JSON.stringify(items, null, 2), 'utf-8');
  } catch {
    // Nunca bloquear o envio do lead por falha no backup local
  }
}

const solRateStore = new Map<string, number[]>();
function isSolRateLimited(ip: string): boolean {
  const now = Date.now();
  const timestamps = (solRateStore.get(ip) || []).filter((t) => now - t < RATE_WINDOW_MS);
  if (timestamps.length >= 30) {
    solRateStore.set(ip, timestamps);
    return true;
  }
  timestamps.push(now);
  solRateStore.set(ip, timestamps);
  return false;
}

function verifySolWebhookSecret(req: Request): boolean {
  const expected = process.env.SOL_WEBHOOK_SECRET?.trim() || '';
  if (!expected) return false;
  const headerKey = (req.headers['x-sol-api-key'] as string | undefined)?.trim() || '';
  const authHeader = (req.headers.authorization || '').trim();
  const bearerKey = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  const provided = headerKey || bearerKey;
  if (!provided) return false;
  const a = Buffer.from(provided, 'utf8');
  const b = Buffer.from(expected, 'utf8');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function slugifyServer(input: string): string {
  return (
    input
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 120) || `pauta-sol-${Date.now()}`
  );
}

function sanitizeCoverImageUrl(raw: unknown): string {
  const val = cleanStr(raw, 600);
  if (!val) return '/src/assets/images/news_mercado_imobiliario_1796766159296.jpg';
  if (val.startsWith('/src/assets/') && !val.includes('..')) return val;
  if (isSafeExternalHttpsUrl(val)) return val;
  return '/src/assets/images/news_mercado_imobiliario_1796766159296.jpg';
}

function sanitizeStringList(val: unknown, maxItems: number, maxItemLen: number): string[] {
  if (!Array.isArray(val)) return [];
  return val
    .map((item) => cleanStr(item, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function sanitizeIsoDate(val: unknown): string {
  const s = cleanStr(val, 20);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  return new Date().toISOString().split('T')[0];
}

// Strict SSRF protection for optional custom RD webhook URL
function isSafeExternalHttpsUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '0.0.0.0' ||
      host === '169.254.169.254' ||
      host.endsWith('.local') ||
      host.endsWith('.internal') ||
      /^10\./.test(host) ||
      /^192\.168\./.test(host) ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      /^fc00:|^fe80:/i.test(host)
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

function cleanStr(val: unknown, maxLen: number): string {
  if (typeof val !== 'string') return '';
  return val.trim().slice(0, maxLen);
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) && email.length <= 180;
}

function isValidPhone(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

async function verifyFirebaseIdToken(req: Request): Promise<{ email: string; uid: string } | null> {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ') || !firebaseWebApiKey) {
    return null;
  }
  const idToken = authHeader.slice(7).trim();
  if (!idToken || idToken.length > 4096) return null;

  try {
    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(firebaseWebApiKey)}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ idToken }),
      }
    );
    if (!response.ok) return null;
    const data = (await response.json()) as {
      users?: Array<{ localId?: string; email?: string; emailVerified?: boolean }>;
    };
    const user = data.users?.[0];
    if (!user?.localId || !user?.email || !user.emailVerified) return null;
    return { uid: user.localId, email: user.email };
  } catch {
    return null;
  }
}

function getBaseUrl(req: Request): string {
  const configured = process.env.APP_URL?.trim();
  if (configured && /^https?:\/\//i.test(configured)) {
    return configured.replace(/\/+$/, '');
  }
  const proto = (req.headers['x-forwarded-proto'] as string) || req.protocol || 'https';
  const host = (req.headers['x-forwarded-host'] as string) || req.get('host') || `localhost:${PORT}`;
  return `${proto}://${host}`.replace(/\/+$/, '');
}

async function startServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '64kb' }));

  // Basic security headers compatible with iframe preview
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Health check
  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ status: 'ok', service: 'baruk-tigers-portal' });
  });

  // Read-only integration environment readiness status (NEVER exposes secret values)
  app.get('/api/integrations/status', (_req: Request, res: Response) => {
    const hasRdApiKey = Boolean(process.env.RD_STATION_API_KEY?.trim());
    const webhookUrl = process.env.RD_STATION_WEBHOOK_URL?.trim() || '';
    const hasSafeWebhook = Boolean(webhookUrl && isSafeExternalHttpsUrl(webhookUrl));
    const rdStationConfigured = hasRdApiKey || hasSafeWebhook;
    const rdStationMode = hasRdApiKey
      ? 'conversions_api'
      : hasSafeWebhook
      ? 'webhook'
      : 'not_configured';

    res.json({
      rdStationConfigured,
      rdStationMode,
      metaCapiConfigured: Boolean(
        process.env.META_CONVERSIONS_API_TOKEN?.trim() && process.env.META_PIXEL_ID_SERVER?.trim()
      ),
      appUrlConfigured: Boolean(process.env.APP_URL?.trim()),
      solWebhookConfigured: Boolean(process.env.SOL_WEBHOOK_SECRET?.trim()),
    });
  });

  // Authenticated operational dispatch logs (non-PII only)
  app.get('/api/integrations/dispatch-logs', async (req: Request, res: Response) => {
    const verified = await verifyFirebaseIdToken(req);
    if (!verified) {
      res.status(401).json({ error: 'Autenticação administrativa necessária.' });
      return;
    }
    res.json({ logs: dispatchHistory });
  });

  // Authenticated lead backup (correção Sol, 08/12/2026): lista os leads
  // validados que foram registrados localmente, inclusive os recebidos
  // enquanto o RD Station ainda não estava configurado.
  app.get('/api/leads/backup', async (req: Request, res: Response) => {
    const verified = await verifyFirebaseIdToken(req);
    if (!verified) {
      res.status(401).json({ error: 'Autenticação administrativa necessária.' });
      return;
    }
    const items = loadLeadBackup();
    res.json({ count: items.length, items });
  });

  // =========================================================
  // SOL EDITORIAL WEBHOOK & ADMIN INBOX ENDPOINTS
  // =========================================================
  app.post('/api/sol/articles', async (req: Request, res: Response) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (isSolRateLimited(ip)) {
      res.status(429).json({
        ok: false,
        error: 'Limite temporário de envios atingido. Tente novamente em alguns minutos.',
      });
      return;
    }

    if (!process.env.SOL_WEBHOOK_SECRET?.trim()) {
      res.status(503).json({
        ok: false,
        error:
          'SOL_WEBHOOK_SECRET não está configurado nas variáveis de ambiente do servidor. Configure o segredo antes de enviar pautas automatizadas.',
      });
      return;
    }

    if (!verifySolWebhookSecret(req)) {
      res.status(401).json({ ok: false, error: 'Chave de autenticação da Sol inválida ou ausente.' });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const title = cleanStr(body.title, 180);
    const subtitle = cleanStr(body.subtitle, 280);
    const summary = cleanStr(body.summary, 600);
    const content = cleanStr(body.content, 30000);

    if (title.length < 5) {
      res.status(400).json({ ok: false, error: 'O campo title deve ter ao menos 5 caracteres.' });
      return;
    }
    if (summary.length < 15) {
      res.status(400).json({ ok: false, error: 'O campo summary deve ter ao menos 15 caracteres.' });
      return;
    }
    if (content.length < 50) {
      res.status(400).json({ ok: false, error: 'O campo content deve ter ao menos 50 caracteres.' });
      return;
    }

    const rawCat = slugifyServer(cleanStr(body.categorySlug || 'mercado-imobiliario', 80));
    const categorySlug = SOL_CATEGORIES[rawCat] ? rawCat : 'mercado-imobiliario';
    const categoryName = SOL_CATEGORIES[categorySlug];

    const item: SolInboxItem = {
      id: `sol_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      title,
      subtitle,
      slug: slugifyServer(cleanStr(body.slug, 140) || title),
      authorName: cleanStr(body.authorName, 120) || 'Redação BARUK TIGERS (Sol)',
      categorySlug,
      categoryName,
      coverImageUrl: sanitizeCoverImageUrl(body.coverImageUrl),
      coverImageCredit: cleanStr(body.coverImageCredit, 200) || 'Acervo Editorial BARUK TIGERS',
      summary,
      content,
      sources: sanitizeStringList(body.sources, 10, 260),
      tags: sanitizeStringList(body.tags, 10, 60),
      scheduledDate: sanitizeIsoDate(body.scheduledDate),
      receivedAt: new Date().toISOString(),
      sourceAgent: cleanStr(body.sourceAgent, 60) || 'Sol',
    };

    solInbox.unshift(item);
    if (solInbox.length > MAX_SOL_INBOX) solInbox.length = MAX_SOL_INBOX;
    saveSolInbox(solInbox);
    if (firestoreDb && !(await firestoreSaveInboxItem(item))) {
      console.warn('[sol-inbox] Firestore save failed, item kept in local file only:', item.id);
    }

    res.status(201).json({
      ok: true,
      id: item.id,
      slug: item.slug,
      scheduledDate: item.scheduledDate,
      status: 'pending_review',
      message: 'Matéria recebida na Fila da Sol no BARUK ADMIN para revisão e publicação.',
    });
  });

  app.get('/api/sol/inbox', async (req: Request, res: Response) => {
    const verified = await verifyFirebaseIdToken(req);
    if (!verified) {
      res.status(401).json({ error: 'Autenticação administrativa necessária.' });
      return;
    }
    res.json({ items: await readSolInbox() });
  });

  app.post('/api/sol/test-submission', async (req: Request, res: Response) => {
    const verified = await verifyFirebaseIdToken(req);
    if (!verified) {
      res.status(401).json({ error: 'Autenticação administrativa necessária.' });
      return;
    }
    const body = req.body && typeof req.body === 'object' ? req.body : {};
    const scheduledDate = sanitizeIsoDate(body.scheduledDate);
    const item: SolInboxItem = {
      id: `sol_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`,
      title: `Panorama Semanal do Mercado Imobiliário (${scheduledDate})`,
      subtitle:
        'Pauta de teste gerada para validar o recebimento da Sol e o fluxo de aprovação em 1 clique no BARUK ADMIN.',
      slug: slugifyServer(`panorama-semanal-mercado-imobiliario-${scheduledDate}-${Date.now().toString().slice(-4)}`),
      authorName: 'Redação BARUK TIGERS (Sol)',
      categorySlug: 'mercado-imobiliario',
      categoryName: 'Mercado Imobiliário',
      coverImageUrl: '/src/assets/images/news_mercado_imobiliario_1796766159296.jpg',
      coverImageCredit: 'Acervo Editorial BARUK TIGERS',
      summary:
        'Resumo orientativo sobre planejamento financeiro, financiamento habitacional e oportunidades da semana para clientes da equipe BARUK TIGERS.',
      content: `O planejamento antecipado continua sendo o principal diferencial de quem busca adquirir um imóvel residencial com segurança e previsibilidade financeira.

## O que observar nesta semana
Famílias que organizam a comprovação de renda, verificam o saldo atualizado do FGTS e conhecem antecipadamente as tipologias disponíveis conseguem tomar decisões mais claras ao conversar com nossa equipe de corretores.

## Atendimento consultivo integrado
Para receber orientações atualizadas sobre os empreendimentos da VIC Engenharia atendidos pela equipe BARUK TIGERS, utilize os canais oficiais de atendimento deste portal.

Nota: pauta demonstrativa enviada para testar a integração da Fila da Sol.`,
      sources: [
        'Conteúdo de teste da Fila da Sol — substitua por fontes oficiais antes da publicação.',
      ],
      tags: ['mercado imobiliário', 'planejamento', 'BARUK NEWS', 'Sol'],
      scheduledDate,
      receivedAt: new Date().toISOString(),
      sourceAgent: 'Sol (Teste BARUK ADMIN)',
    };

    solInbox.unshift(item);
    if (solInbox.length > MAX_SOL_INBOX) solInbox.length = MAX_SOL_INBOX;
    saveSolInbox(solInbox);
    if (firestoreDb) await firestoreSaveInboxItem(item);

    res.status(201).json({ ok: true, item });
  });

  app.delete('/api/sol/inbox/:id', async (req: Request, res: Response) => {
    const verified = await verifyFirebaseIdToken(req);
    if (!verified) {
      res.status(401).json({ error: 'Autenticação administrativa necessária.' });
      return;
    }
    const id = cleanStr(req.params.id, 80);
    if (!/^sol_[a-zA-Z0-9_]+$/.test(id)) {
      res.status(400).json({ error: 'Identificador inválido.' });
      return;
    }
    const prevLen = solInbox.length;
    solInbox = solInbox.filter((i) => i.id !== id);
    if (solInbox.length !== prevLen) {
      saveSolInbox(solInbox);
    }
    await firestoreDeleteInboxItem(id);
    res.json({ ok: true });
  });

  // Unified, funnel-separated lead submission endpoint -> forwards server-side to RD Station
  app.post('/api/leads/submit', async (req: Request, res: Response) => {
    const ip = req.ip || req.socket.remoteAddress || 'unknown';
    if (isRateLimited(ip)) {
      res.status(429).json({
        ok: false,
        error: 'Muitas tentativas em sequência. Aguarde alguns minutos e tente novamente.',
      });
      return;
    }

    const body = req.body && typeof req.body === 'object' ? req.body : {};

    // Honeypot anti-spam trap
    if (cleanStr(body.website_hp, 100).length > 0) {
      res.status(400).json({ ok: false, error: 'Requisição inválida.' });
      return;
    }

    const funnel = cleanStr(body.funnel, 32) as 'real_estate' | 'recruitment' | 'contact';
    if (!['real_estate', 'recruitment', 'contact'].includes(funnel)) {
      res.status(400).json({ ok: false, error: 'Funil comercial inválido.' });
      return;
    }

    const name = cleanStr(body.name, 120);
    const email = cleanStr(body.email, 180).toLowerCase();
    const whatsapp = cleanStr(body.whatsapp, 30);
    const city = cleanStr(body.city, 100);
    const privacyAccepted = body.privacyAccepted === true;

    if (name.length < 2) {
      res.status(400).json({ ok: false, error: 'Informe seu nome completo.' });
      return;
    }
    if (!isValidEmail(email)) {
      res.status(400).json({ ok: false, error: 'Informe um e-mail válido.' });
      return;
    }
    if (!isValidPhone(whatsapp)) {
      res.status(400).json({ ok: false, error: 'Informe um número de WhatsApp válido com DDD.' });
      return;
    }
    if (!privacyAccepted) {
      res.status(400).json({
        ok: false,
        error: 'É necessário confirmar a ciência da Política de Privacidade.',
      });
      return;
    }

    // Backup local de segurança (correção Sol, 08/12/2026): registra o lead
    // validado antes de qualquer tentativa de envio ao RD Station.
    saveLeadBackup({
      funnel,
      name,
      email,
      whatsapp,
      city,
      pagePath: cleanStr(body.pagePath, 240) || '/',
      developmentName: cleanStr(body.developmentName, 160),
      campaignTag: cleanStr(body.campaignTag, 100),
      message: cleanStr(body.message, 1000),
      utmSource: cleanStr(body.utm_source, 120),
      utmMedium: cleanStr(body.utm_medium, 120),
      utmCampaign: cleanStr(body.utm_campaign, 120),
    });

    // Conversion identifier (strictly separated by funnel)
    const defaultIdentifiers: Record<typeof funnel, string> = {
      real_estate: 'baruk_interesse_imobiliario',
      recruitment: 'baruk_recrutamento',
      contact: 'baruk_contato_comercial',
    };
    const requestedId = cleanStr(body.conversionIdentifier, 120);
    const conversionIdentifier =
      requestedId && /^[a-zA-Z0-9_\-]+$/.test(requestedId)
        ? requestedId
        : defaultIdentifiers[funnel];

    // UTM & attribution metadata
    const utmSource = cleanStr(body.utm_source, 120);
    const utmMedium = cleanStr(body.utm_medium, 120);
    const utmCampaign = cleanStr(body.utm_campaign, 120);
    const utmContent = cleanStr(body.utm_content, 120);
    const utmTerm = cleanStr(body.utm_term, 120);
    const pagePath = cleanStr(body.pagePath, 240) || '/';
    const developmentName = cleanStr(body.developmentName, 160);
    const campaignTag = cleanStr(body.campaignTag, 100);
    const messageText = cleanStr(body.message, 1000);

    // Funnel-specific fields (also stored in the pending-leads safety queue)
    const interestType = funnel === 'real_estate' ? cleanStr(body.interestType, 120) : '';
    const experience = funnel === 'recruitment' ? cleanStr(body.experience, 120) : '';
    const availability = funnel === 'recruitment' ? cleanStr(body.availability, 120) : '';
    const presentation = funnel === 'recruitment' ? cleanStr(body.presentation, 1000) : '';

    // Validated lead snapshot for the pending-leads safety queue (no CPF/RG/bank data)
    const pendingLeadBase: Omit<PendingLead, 'id' | 'timestamp' | 'reason' | 'destination'> = {
      funnel,
      conversionIdentifier,
      name,
      email,
      whatsapp,
      city,
      utmSource,
      utmMedium,
      utmCampaign,
      utmContent,
      utmTerm,
      pagePath,
      developmentName,
      campaignTag,
      message: messageText,
      interestType,
      experience,
      availability,
      presentation,
    };

    // Build RD Station payload strictly separated by funnel (no CPF/RG/bank/religion)
    const rdPayloadFields: Record<string, string | boolean> = {
      conversion_identifier: conversionIdentifier,
      name,
      email,
      mobile_phone: whatsapp,
      city,
      cf_baruk_funil: funnel,
      cf_pagina_origem: pagePath,
      cf_consentimento_privacidade: 'aceito',
      traffic_source: utmSource || 'direto',
      traffic_medium: utmMedium || 'site',
      traffic_campaign: utmCampaign || campaignTag || '',
      traffic_value: utmContent || '',
    };

    if (utmTerm) rdPayloadFields.cf_utm_term = utmTerm;
    if (developmentName) rdPayloadFields.cf_empreendimento_interesse = developmentName;
    if (campaignTag) rdPayloadFields.cf_identificador_campanha = campaignTag;
    if (messageText) rdPayloadFields.cf_mensagem = messageText;

    if (funnel === 'recruitment') {
      rdPayloadFields.cf_experiencia_imobiliaria = experience;
      rdPayloadFields.cf_disponibilidade = availability;
      rdPayloadFields.cf_apresentacao_profissional = presentation;
    } else if (funnel === 'real_estate') {
      if (interestType) rdPayloadFields.cf_objetivo_imobiliario = interestType;
    }

    const rdApiKey = process.env.RD_STATION_API_KEY?.trim() || '';
    const rdWebhookUrl = process.env.RD_STATION_WEBHOOK_URL?.trim() || '';

    // Case 1: Official RD Station Conversions API configured
    if (rdApiKey) {
      try {
        const rdResponse = await fetch(
          `https://api.rd.services/platform/conversions?api_key=${encodeURIComponent(rdApiKey)}`,
          {
            method: 'POST',
            headers: {
              'Content-Type': 'application/json',
              Accept: 'application/json',
            },
            body: JSON.stringify({
              event_type: 'CONVERSION',
              event_family: 'CDP',
              payload: rdPayloadFields,
            }),
          }
        );

        if (rdResponse.ok) {
          recordDispatch({
            funnel,
            conversionIdentifier,
            destination: 'RD Station Conversions API',
            status: 'sent',
            httpStatus: rdResponse.status,
            message: 'Conversão enviada com sucesso ao RD Station Marketing.',
            pagePath,
            utmSource: utmSource || 'direto',
            utmCampaign: utmCampaign || campaignTag || '-',
          });
          res.json({
            ok: true,
            rdStatus: 'sent',
            funnel,
            conversionIdentifier,
            message: 'Cadastro enviado com sucesso para nossa central de atendimento.',
          });
          return;
        }

        // RD Station rejected the conversion: keep the lead in the safety queue
        // and confirm receipt to the visitor instead of losing it.
        queuePendingLead({
          ...pendingLeadBase,
          reason: 'rd_error',
          destination: 'RD Station Conversions API',
        });
        recordDispatch({
          funnel,
          conversionIdentifier,
          destination: 'RD Station Conversions API',
          status: 'saved_pending',
          httpStatus: rdResponse.status,
          message: `RD Station respondeu com HTTP ${rdResponse.status}. Lead salvo na fila pendente — conferir no BARUK ADMIN → Integrações.`,
          pagePath,
          utmSource: utmSource || 'direto',
          utmCampaign: utmCampaign || campaignTag || '-',
        });
        res.json({
          ok: true,
          rdStatus: 'saved_pending',
          funnel,
          conversionIdentifier,
          message: 'Cadastro recebido com sucesso pela nossa equipe. Entraremos em contato em breve.',
        });
        return;
      } catch {
        // Network failure talking to RD Station: keep the lead in the safety queue.
        queuePendingLead({
          ...pendingLeadBase,
          reason: 'rd_error',
          destination: 'RD Station Conversions API',
        });
        recordDispatch({
          funnel,
          conversionIdentifier,
          destination: 'RD Station Conversions API',
          status: 'saved_pending',
          message: 'Falha de rede ao comunicar com a API do RD Station. Lead salvo na fila pendente — conferir no BARUK ADMIN → Integrações.',
          pagePath,
          utmSource: utmSource || 'direto',
          utmCampaign: utmCampaign || campaignTag || '-',
        });
        res.json({
          ok: true,
          rdStatus: 'saved_pending',
          funnel,
          conversionIdentifier,
          message: 'Cadastro recebido com sucesso pela nossa equipe. Entraremos em contato em breve.',
        });
        return;
      }
    }

    // Case 2: Safe HTTPS Webhook URL configured
    if (rdWebhookUrl && isSafeExternalHttpsUrl(rdWebhookUrl)) {
      try {
        const hookResponse = await fetch(rdWebhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            source: 'BARUK_TIGERS_PORTAL',
            funnel,
            conversion_identifier: conversionIdentifier,
            payload: rdPayloadFields,
          }),
        });

        if (hookResponse.ok) {
          recordDispatch({
            funnel,
            conversionIdentifier,
            destination: 'Webhook Autorizado',
            status: 'sent',
            httpStatus: hookResponse.status,
            message: 'Conversão encaminhada ao endpoint de integração configurado.',
            pagePath,
            utmSource: utmSource || 'direto',
            utmCampaign: utmCampaign || campaignTag || '-',
          });
          res.json({
            ok: true,
            rdStatus: 'sent',
            funnel,
            conversionIdentifier,
            message: 'Cadastro enviado com sucesso.',
          });
          return;
        }

        // Webhook rejected the conversion: keep the lead in the safety queue.
        queuePendingLead({
          ...pendingLeadBase,
          reason: 'webhook_error',
          destination: 'Webhook Autorizado',
        });
        recordDispatch({
          funnel,
          conversionIdentifier,
          destination: 'Webhook Autorizado',
          status: 'saved_pending',
          httpStatus: hookResponse.status,
          message: `Webhook retornou status HTTP ${hookResponse.status}. Lead salvo na fila pendente — conferir no BARUK ADMIN → Integrações.`,
          pagePath,
          utmSource: utmSource || 'direto',
          utmCampaign: utmCampaign || campaignTag || '-',
        });
        res.json({
          ok: true,
          rdStatus: 'saved_pending',
          funnel,
          conversionIdentifier,
          message: 'Cadastro recebido com sucesso pela nossa equipe. Entraremos em contato em breve.',
        });
        return;
      } catch {
        // Network failure talking to the webhook: keep the lead in the safety queue.
        queuePendingLead({
          ...pendingLeadBase,
          reason: 'webhook_error',
          destination: 'Webhook Autorizado',
        });
        recordDispatch({
          funnel,
          conversionIdentifier,
          destination: 'Webhook Autorizado',
          status: 'saved_pending',
          message: 'Falha de rede ao acionar o webhook configurado. Lead salvo na fila pendente — conferir no BARUK ADMIN → Integrações.',
          pagePath,
          utmSource: utmSource || 'direto',
          utmCampaign: utmCampaign || campaignTag || '-',
        });
        res.json({
          ok: true,
          rdStatus: 'saved_pending',
          funnel,
          conversionIdentifier,
          message: 'Cadastro recebido com sucesso pela nossa equipe. Entraremos em contato em breve.',
        });
        return;
      }
    }

    // Case 3: Not yet configured — save the lead in the pending queue and
    // confirm receipt to the visitor. The lead is received by the team even
    // though it has not reached RD Station yet. NEVER lose a validated lead.
    queuePendingLead({
      ...pendingLeadBase,
      reason: 'not_configured',
      destination: 'RD Station Marketing',
    });
    recordDispatch({
      funnel,
      conversionIdentifier,
      destination: 'RD Station Marketing',
      status: 'saved_pending',
      message:
        'RD_STATION_API_KEY ou RD_STATION_WEBHOOK_URL ausente nas variáveis de ambiente do servidor. Lead salvo na fila pendente — conferir no BARUK ADMIN → Integrações.',
      pagePath,
      utmSource: utmSource || 'direto',
      utmCampaign: utmCampaign || campaignTag || '-',
    });

    res.json({
      ok: true,
      rdStatus: 'saved_pending',
      funnel,
      conversionIdentifier,
      message: 'Cadastro recebido com sucesso pela nossa equipe. Entraremos em contato em breve.',
    });
  });

  // Authenticated pending-leads queue (admin only) — list and remove handled leads
  app.get('/api/leads/pending', async (req: Request, res: Response) => {
    const verified = await verifyFirebaseIdToken(req);
    if (!verified) {
      res.status(401).json({ error: 'Autenticação administrativa necessária.' });
      return;
    }
    res.json({ leads: pendingLeads, count: pendingLeads.length });
  });

  app.delete('/api/leads/pending/:id', async (req: Request, res: Response) => {
    const verified = await verifyFirebaseIdToken(req);
    if (!verified) {
      res.status(401).json({ error: 'Autenticação administrativa necessária.' });
      return;
    }
    const id = String(req.params.id || '');
    const prevLen = pendingLeads.length;
    pendingLeads = pendingLeads.filter((l) => l.id !== id);
    if (pendingLeads.length !== prevLen) {
      savePendingLeads(pendingLeads);
    }
    res.json({ ok: true, count: pendingLeads.length });
  });

  // SEO: robots.txt (disallows admin & conversion thank-you pages)
  app.get('/robots.txt', (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    res.type('text/plain');
    res.send(
      [
        'User-agent: *',
        'Allow: /',
        'Disallow: /admin',
        'Disallow: /obrigado',
        'Disallow: /obrigado-candidato',
        'Disallow: /api/',
        `Sitemap: ${baseUrl}/sitemap.xml`,
      ].join('\n')
    );
  });

  // SEO: sitemap.xml
  app.get('/sitemap.xml', (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    const today = new Date().toISOString().split('T')[0];
    const staticRoutes = [
      { loc: '/', priority: '1.0', freq: 'weekly' },
      { loc: '/sobre', priority: '0.8', freq: 'monthly' },
      { loc: '/empreendimentos', priority: '0.9', freq: 'daily' },
      { loc: '/mercado', priority: '0.9', freq: 'daily' },
      { loc: '/guia-do-comprador', priority: '0.8', freq: 'monthly' },
      { loc: '/minha-casa-minha-vida', priority: '0.8', freq: 'monthly' },
      { loc: '/seja-um-tiger', priority: '0.9', freq: 'monthly' },
      { loc: '/contato', priority: '0.8', freq: 'monthly' },
      { loc: '/privacidade', priority: '0.3', freq: 'yearly' },
      { loc: '/cookies', priority: '0.3', freq: 'yearly' },
    ];

    const urlsXml = staticRoutes
      .map(
        (r) => `  <url>
    <loc>${baseUrl}${r.loc}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.freq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`
      )
      .join('\n');

    res.type('application/xml');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>`);
  });

  // Vite dev middleware or production static assets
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
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BARUK TIGERS portal running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BARUK TIGERS server:', err);
  process.exit(1);
});
