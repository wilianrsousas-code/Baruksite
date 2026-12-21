import 'dotenv/config';
import crypto from 'crypto';
import express, { type Request, type Response } from 'express';
import { cert, initializeApp, type ServiceAccount } from 'firebase-admin/app';
import { FieldValue, getFirestore, type Firestore } from 'firebase-admin/firestore';
import fs from 'fs';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const IS_PROD = process.env.NODE_ENV === 'production';

const BOOTSTRAP_ADMIN_EMAIL = 'wilianrsousas@gmail.com';
type StaffRole = 'admin' | 'gestor' | 'editor';

// Load public Firebase config solely for verifying incoming Admin Bearer ID tokens and RBAC role
let firebaseWebApiKey = '';
let firebaseProjectId = '';
let firestoreDatabaseId = '(default)';
try {
  const cfgPath = path.resolve(__dirname, 'firebase-applet-config.json');
  if (fs.existsSync(cfgPath)) {
    const parsed = JSON.parse(fs.readFileSync(cfgPath, 'utf-8'));
    if (typeof parsed.apiKey === 'string') {
      firebaseWebApiKey = parsed.apiKey;
    }
    if (typeof parsed.projectId === 'string') {
      firebaseProjectId = parsed.projectId;
    }
    if (typeof parsed.firestoreDatabaseId === 'string' && parsed.firestoreDatabaseId.trim()) {
      firestoreDatabaseId = parsed.firestoreDatabaseId.trim();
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
// PUBLICAÇÃO AUTOMÁTICA BARUK NEWS (autorização do Will, 21/12/2026)
// Artigo enviado pela Sol com chave válida é gravado direto como
// publicado na coleção `articles` do Firestore, sem clique humano.
// A credencial é a conta de serviço do Firebase na variável
// FIREBASE_SERVICE_ACCOUNT_B64 (ou _JSON) do Render — nunca no código.
// Se o Firestore não estiver configurado ou falhar, o artigo cai na
// Fila da Sol como antes (pending_review), sem se perder.
// =========================================================
let firestoreDb: Firestore | null = null;

function initFirestoreAdmin(): void {
  try {
    const b64 = process.env.FIREBASE_SERVICE_ACCOUNT_B64?.trim();
    const raw = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
    if (!b64 && !raw) {
      console.log('[sol-publish] Firestore not configured; Sol articles will wait in the inbox queue');
      return;
    }
    const jsonText = b64 ? Buffer.from(b64, 'base64').toString('utf-8') : raw!;
    const parsed = JSON.parse(jsonText) as Record<string, unknown>;
    if (
      typeof parsed.project_id !== 'string' ||
      typeof parsed.private_key !== 'string' ||
      typeof parsed.client_email !== 'string'
    ) {
      console.log('[sol-publish] Service account key incomplete; Sol articles will wait in the inbox queue');
      return;
    }
    const app = initializeApp({
      credential: cert(parsed as unknown as ServiceAccount),
    });
    firestoreDb = getFirestore(app, firestoreDatabaseId || '(default)');
    console.log('[sol-publish] Firestore auto-publish enabled (database: ' + (firestoreDatabaseId || '(default)') + ')');
  } catch {
    firestoreDb = null;
    console.log('[sol-publish] Firestore init failed; Sol articles will wait in the inbox queue');
  }
}

initFirestoreAdmin();

interface SolPublishResult {
  articleId: string;
  alreadyPublished: boolean;
}

// Grava o artigo como publicado. Idempotente por slug: reenviar a
// mesma matéria não duplica — atualiza o documento existente.
async function publishSolArticle(item: SolInboxItem, featured: boolean): Promise<SolPublishResult | null> {
  if (!firestoreDb) return null;
  try {
    const wordCount = item.content.trim().split(/\s+/).filter(Boolean).length;
    const fields: Record<string, unknown> = {
      title: item.title,
      subtitle: item.subtitle,
      slug: item.slug,
      authorName: item.authorName,
      categorySlug: item.categorySlug,
      categoryName: item.categoryName,
      coverImageUrl: item.coverImageUrl,
      coverImageCredit: item.coverImageCredit,
      summary: item.summary,
      content: item.content,
      sources: item.sources,
      tags: item.tags,
      readingTimeMinutes: Math.max(1, Math.min(60, Math.ceil(wordCount / 200))),
      editorialSource: 'ai_assisted_sol',
      status: 'published',
      featured,
      isDemo: false,
      publishedAt: item.scheduledDate,
      seoTitle: '',
      seoDescription: '',
      updatedAt: FieldValue.serverTimestamp(),
    };

    const existing = await firestoreDb
      .collection('articles')
      .where('slug', '==', item.slug)
      .limit(1)
      .get();

    let articleId: string;
    let alreadyPublished = false;
    if (!existing.empty) {
      const doc = existing.docs[0];
      articleId = doc.id;
      alreadyPublished = doc.data().status === 'published';
      await doc.ref.set(fields, { merge: true });
    } else {
      articleId = `art_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
      await firestoreDb.collection('articles').doc(articleId).set({
        ...fields,
        authorId: 'sol-webhook',
        createdAt: FieldValue.serverTimestamp(),
      });
    }

    // Auditoria (não bloqueia a publicação se falhar)
    try {
      const auditId = `aud_${Date.now()}_${crypto.randomBytes(3).toString('hex')}`;
      await firestoreDb.collection('audit_logs').doc(auditId).set({
        actorUid: 'sol-webhook',
        actorEmail: 'sol@baruk-news',
        actorRole: 'gestor',
        action: 'publish',
        collectionName: 'articles',
        documentId: articleId,
        summary: `Notícia (published, automática Sol): ${item.title}`.slice(0, 300),
        createdAt: FieldValue.serverTimestamp(),
      });
    } catch {
      // Auditoria é registro, não trava a publicação
    }

    return { articleId, alreadyPublished };
  } catch (error) {
    console.warn('[sol-publish] Firestore publish failed, article kept in inbox queue:', item.id, error instanceof Error ? error.message : 'unknown');
    return null;
  }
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
  if (!val) return '/src/assets/images/news_mercado_imobiliario_1796766159296.webp';
  if (val.startsWith('/src/assets/') && !val.includes('..')) return val;
  if (isSafeExternalHttpsUrl(val)) return val;
  return '/src/assets/images/news_mercado_imobiliario_1796766159296.webp';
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

async function verifyStaffRole(
  req: Request,
  allowedRoles: StaffRole[]
): Promise<{ email: string; uid: string; role: StaffRole } | null> {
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

    if (user.email.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL) {
      return allowedRoles.includes('admin')
        ? { uid: user.localId, email: user.email, role: 'admin' }
        : null;
    }

    if (!firebaseProjectId) return null;

    const docUrl = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
      firebaseProjectId
    )}/databases/${encodeURIComponent(firestoreDatabaseId)}/documents/users/${encodeURIComponent(
      user.localId
    )}`;
    const profileRes = await fetch(docUrl, {
      headers: { Authorization: `Bearer ${idToken}` },
    });
    if (!profileRes.ok) return null;

    const profileData = (await profileRes.json()) as {
      fields?: {
        active?: { booleanValue?: boolean };
        role?: { stringValue?: string };
      };
    };
    const isActive = profileData.fields?.active?.booleanValue === true;
    const role = profileData.fields?.role?.stringValue as StaffRole | undefined;
    if (!isActive || !role || !allowedRoles.includes(role)) {
      return null;
    }

    return { uid: user.localId, email: user.email, role };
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
      solAutoPublishConfigured: Boolean(firestoreDb),
    });
  });

  // Authenticated operational dispatch logs (non-PII only, admin/gestor)
  app.get('/api/integrations/dispatch-logs', async (req: Request, res: Response) => {
    const verified = await verifyStaffRole(req, ['admin', 'gestor']);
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
    const verified = await verifyStaffRole(req, ['admin', 'gestor']);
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

    // Publicação automática (autorização do Will, 21/12/2026): chave
    // válida já foi conferida acima; sem chave ou com chave errada a
    // requisição nem chega aqui (401). featured só se vier true.
    const published = await publishSolArticle(item, body.featured === true);
    if (published) {
      // Publicado: sai da Fila (inclusive cópia pendente do mesmo slug)
      solInbox = solInbox.filter((i) => i.slug !== item.slug);
      saveSolInbox(solInbox);
      res.status(201).json({
        ok: true,
        id: item.id,
        articleId: published.articleId,
        slug: item.slug,
        scheduledDate: item.scheduledDate,
        status: 'published',
        alreadyPublished: published.alreadyPublished,
        message: 'Matéria publicada automaticamente no BARUK NEWS.',
      });
      return;
    }

    // Firestore indisponível: não perde a matéria, espera na Fila.
    solInbox.unshift(item);
    if (solInbox.length > MAX_SOL_INBOX) solInbox.length = MAX_SOL_INBOX;
    saveSolInbox(solInbox);

    res.status(201).json({
      ok: true,
      id: item.id,
      slug: item.slug,
      scheduledDate: item.scheduledDate,
      status: 'pending_review',
      message:
        'Publicação automática indisponível (Firestore não configurado ou falhou). Matéria recebida na Fila da Sol no BARUK ADMIN para revisão e publicação.',
    });
  });

  app.get('/api/sol/inbox', async (req: Request, res: Response) => {
    const verified = await verifyStaffRole(req, ['admin', 'gestor', 'editor']);
    if (!verified) {
      res.status(401).json({ error: 'Autenticação administrativa necessária.' });
      return;
    }
    res.json({ items: solInbox });
  });

  app.post('/api/sol/test-submission', async (req: Request, res: Response) => {
    const verified = await verifyStaffRole(req, ['admin', 'gestor', 'editor']);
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
      coverImageUrl: '/src/assets/images/news_mercado_imobiliario_1796766159296.webp',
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

    res.status(201).json({ ok: true, item });
  });

  app.delete('/api/sol/inbox/:id', async (req: Request, res: Response) => {
    const verified = await verifyStaffRole(req, ['admin', 'gestor']);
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

  // Authenticated pending-leads queue (admin/gestor read, admin delete)
  app.get('/api/leads/pending', async (req: Request, res: Response) => {
    const verified = await verifyStaffRole(req, ['admin', 'gestor']);
    if (!verified) {
      res.status(401).json({ error: 'Autenticação administrativa necessária.' });
      return;
    }
    res.json({ leads: pendingLeads, count: pendingLeads.length });
  });

  app.delete('/api/leads/pending/:id', async (req: Request, res: Response) => {
    const verified = await verifyStaffRole(req, ['admin']);
    if (!verified) {
      res.status(401).json({ error: 'Autenticação de administrador necessária.' });
      return;
    }
    const id = cleanStr(req.params.id, 80);
    if (!/^lead_[a-zA-Z0-9_]+$/.test(id)) {
      res.status(400).json({ error: 'Identificador inválido.' });
      return;
    }
    const prevLen = pendingLeads.length;
    pendingLeads = pendingLeads.filter((l) => l.id !== id);
    if (pendingLeads.length !== prevLen) {
      savePendingLeads(pendingLeads);
    }
    res.json({ ok: true, count: pendingLeads.length });
  });

  // Helper: XML escaping for safe sitemap generation
  function escapeXml(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&apos;');
  }

  function escapeHtmlAttr(str: string): string {
    return str
      .replace(/&/g, '&amp;')
      .replace(/"/g, '&quot;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  // Query public Firestore collections (published items only) for dynamic sitemap discovery
  async function fetchPublishedSlugs(collection: string): Promise<Array<{ slug: string; lastmod?: string }>> {
    if (!firebaseProjectId) return [];
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 2500);
    try {
      const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
        firebaseProjectId
      )}/databases/${encodeURIComponent(firestoreDatabaseId)}/documents/${encodeURIComponent(
        collection
      )}?pageSize=100`;
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) return [];
      const payload = (await response.json()) as {
        documents?: Array<{
          fields?: {
            slug?: { stringValue?: string };
            status?: { stringValue?: string };
            publishedAt?: { stringValue?: string };
          };
          updateTime?: string;
        }>;
      };
      const results: Array<{ slug: string; lastmod?: string }> = [];
      for (const doc of payload.documents || []) {
        const status = doc.fields?.status?.stringValue;
        const slug = doc.fields?.slug?.stringValue?.trim();
        if (status === 'published' && slug && /^[a-z0-9\-]+$/.test(slug)) {
          const lastmod =
            doc.fields?.publishedAt?.stringValue?.slice(0, 10) ||
            doc.updateTime?.slice(0, 10);
          results.push({ slug, lastmod });
        }
      }
      return results;
    } catch {
      return [];
    } finally {
      clearTimeout(timer);
    }
  }

  const ROUTE_SEO_META: Record<
    string,
    { title: string; description: string; image?: string }
  > = {
    '/': {
      title: 'BARUK TIGERS | Foco no propósito. Estratégia na conquista.',
      description:
        'Portal da equipe comercial de corretores BARUK TIGERS (VIC Engenharia). Empreendimentos Eco Vic, Baruk News e atendimento consultivo.',
      image: '/assets/eco-vic/horizonte/fachada-diurna.webp',
    },
    '/sobre': {
      title: 'Nossa Equipe | BARUK TIGERS',
      description:
        'Conheça a BARUK TIGERS: equipe comercial de corretores comissionados vinculada à VIC Engenharia, guiada por foco, propósito, estratégia e conformidade LGPD.',
      image: '/assets/eco-vic/horizonte/fachada-diurna.webp',
    },
    '/empreendimentos': {
      title: 'Empreendimentos | BARUK IMÓVEIS — BARUK TIGERS',
      description:
        'Catálogo de empreendimentos VIC Engenharia (Eco Vic Horizonte, Gran Vic Vereda em Campinas e Gran Vic Niágara em Vinhedo) com galerias oficiais e plantas.',
      image: '/assets/eco-vic/horizonte/fachada-diurna.webp',
    },
    '/empreendimentos/eco-vic-horizonte': {
      title: 'Eco Vic Horizonte | Franco da Rocha — Equipe BARUK TIGERS',
      description:
        'Eco Vic Horizonte (VIC Engenharia) na Vila Santista, Franco da Rocha (SP). 2 dormitórios, lazer completo, sinal a partir de R$ 199 e entrada em até 60x.',
      image: '/assets/eco-vic/horizonte/fachada-diurna.webp',
    },
    '/empreendimentos/gran-vic-vereda': {
      title: 'Gran Vic Vereda | Campinas (Região do Swift) — Equipe BARUK TIGERS',
      description:
        'Gran Vic Vereda (VIC Engenharia) no Jardim Carlos Lourenço, Campinas (SP). 2 dormitórios com varanda ou garden, 4 por andar, 2 elevadores e lazer mobiliado.',
      image: '/assets/gran-vic/vereda/fachada-diurna.webp',
    },
    '/empreendimentos/gran-vic-niagara': {
      title: 'Gran Vic Niágara | Vinhedo (Lago do Marambaia) — Equipe BARUK TIGERS',
      description:
        'Gran Vic Niágara (VIC Engenharia) em Vinhedo (SP). 2 dormitórios com suíte, varanda ou garden, elevador, 4 por andar e piscina panorâmica.',
      image: '/assets/gran-vic/niagara/fachada-diurna.webp',
    },
    '/empreendimentos/eco-vic-panorama': {
      title: 'Eco Vic Panorama (100% Vendido) | Portfólio BARUK TIGERS',
      description:
        'Eco Vic Panorama da VIC Engenharia na Vila Olinda, Franco da Rocha (SP) — 100% vendido. Conheça o lançamento Eco Vic Horizonte com a equipe BARUK TIGERS.',
      image: '/assets/eco-vic/panorama/lazer-geral.webp',
    },
    '/empreendimentos/eco-vic-vista': {
      title: 'Eco Vic Vista (100% Vendido) | Portfólio BARUK TIGERS',
      description:
        'Eco Vic Vista da VIC Engenharia no ponto mais alto da Vila Olinda, Franco da Rocha (SP) — 100% vendido. Confira opções no Eco Vic Horizonte.',
      image: '/assets/eco-vic/vista/foto-obra-1.jpg',
    },
    '/mercado': {
      title: 'BARUK NEWS | Mercado Imobiliário — BARUK TIGERS',
      description:
        'Central editorial BARUK NEWS com artigos sobre mercado imobiliário, Minha Casa Minha Vida, financiamento habitacional, FGTS, documentação e carreira.',
      image: '/assets/eco-vic/horizonte/fachada-diurna.webp',
    },
    '/minha-casa-minha-vida': {
      title: 'Minha Casa, Minha Vida — Regras, Faixas e Tire suas Dúvidas | BARUK TIGERS',
      description:
        'Guia completo e atualizado do programa Minha Casa, Minha Vida: faixas de renda (1 a 4), subsídio de até R$ 55 mil, juros, uso do FGTS, FGTS Futuro e FAQ interativo.',
      image: '/assets/eco-vic/horizonte/fachada-diurna.webp',
    },
    '/guia-do-comprador': {
      title: 'Guia do Comprador & Simulador | BARUK TIGERS',
      description:
        'Simulador orientativo de financiamento habitacional e Guia do Comprador sobre primeiro imóvel, entrada, FGTS e Minha Casa Minha Vida.',
      image: '/assets/eco-vic/horizonte/decorado-tour.jpg',
    },
    '/seja-um-tiger': {
      title: 'Seja um Tiger | Carreira Comercial — BARUK TIGERS',
      description:
        'Desenvolva sua carreira como corretor comissionado na equipe BARUK TIGERS vinculada aos empreendimentos da VIC Engenharia. Envie sua candidatura.',
      image: '/assets/eco-vic/horizonte/fachada-noturna.webp',
    },
    '/contato': {
      title: 'Contato e Atendimento | BARUK TIGERS',
      description:
        'Fale com um corretor de vendas da equipe BARUK TIGERS para conhecer o Eco Vic Horizonte, simular financiamento ou agendar visita.',
      image: '/assets/eco-vic/horizonte/lazer-geral.webp',
    },
    '/privacidade': {
      title: 'Política de Privacidade (LGPD) | BARUK TIGERS',
      description:
        'Diretrizes de proteção de dados pessoais (LGPD) e declaração institucional do portal da equipe BARUK TIGERS.',
    },
    '/cookies': {
      title: 'Política de Cookies | BARUK TIGERS',
      description:
        'Entenda como o portal BARUK TIGERS utiliza cookies essenciais, analíticos e de marketing sob seu consentimento explícito.',
    },
  };

  function injectRouteSeo(html: string, routePath: string, baseUrl: string): string {
    const cleanPath = routePath === '/' ? '/' : routePath.replace(/\/+$/, '');
    const meta = ROUTE_SEO_META[cleanPath] || ROUTE_SEO_META['/'];
    const canonicalUrl = `${baseUrl}${cleanPath === '/' ? '/' : cleanPath}`;
    const imageUrl = `${baseUrl}${meta.image || '/assets/eco-vic/horizonte/lazer-geral.webp'}`;
    const safeTitle = escapeHtmlAttr(meta.title);
    const safeDesc = escapeHtmlAttr(meta.description);
    const safeCanonical = escapeHtmlAttr(canonicalUrl);
    const safeImg = escapeHtmlAttr(imageUrl);

    let output = html
      .replace(/<title>[\s\S]*?<\/title>/i, `<title>${safeTitle}</title>`)
      .replace(
        /<meta\s+name="description"[\s\S]*?\/>/i,
        `<meta name="description" content="${safeDesc}" />`
      )
      .replace(
        /<meta\s+property="og:url"[\s\S]*?\/>/i,
        `<meta property="og:url" content="${safeCanonical}" />`
      );

    if (/<link\s+rel="canonical"[\s\S]*?\/>/i.test(output)) {
      output = output.replace(
        /<link\s+rel="canonical"[\s\S]*?\/>/i,
        `<link rel="canonical" href="${safeCanonical}" />`
      );
    } else {
      output = output.replace(
        /<\/head>/i,
        `  <link rel="canonical" href="${safeCanonical}" />\n  </head>`
      );
    }

    return output
      .replace(
        /<meta\s+property="og:title"[\s\S]*?\/>/i,
        `<meta property="og:title" content="${safeTitle}" />`
      )
      .replace(
        /<meta\s+property="og:description"[\s\S]*?\/>/i,
        `<meta property="og:description" content="${safeDesc}" />`
      )
      .replace(
        /<meta\s+property="og:image"[\s\S]*?\/>/i,
        `<meta property="og:image" content="${safeImg}" />`
      )
      .replace(
        /<meta\s+name="twitter:title"[\s\S]*?\/>/i,
        `<meta name="twitter:title" content="${safeTitle}" />`
      )
      .replace(
        /<meta\s+name="twitter:description"[\s\S]*?\/>/i,
        `<meta name="twitter:description" content="${safeDesc}" />`
      )
      .replace(
        /<meta\s+name="twitter:image"[\s\S]*?\/>/i,
        `<meta name="twitter:image" content="${safeImg}" />`
      );
  }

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

  // SEO: dynamic sitemap.xml (static pages + official Eco Vic catalog + published Firestore entries)
  app.get('/sitemap.xml', async (req: Request, res: Response) => {
    const baseUrl = getBaseUrl(req);
    const today = new Date().toISOString().split('T')[0];

    const routeMap = new Map<string, { lastmod: string; freq: string; priority: string }>();
    const addUrl = (loc: string, priority: string, freq: string, lastmod = today) => {
      if (!routeMap.has(loc)) {
        routeMap.set(loc, { lastmod, freq, priority });
      }
    };

    // Core public routes
    addUrl('/', '1.0', 'weekly');
    addUrl('/sobre', '0.8', 'monthly');
    addUrl('/empreendimentos', '0.95', 'daily');
    addUrl('/empreendimentos/eco-vic-horizonte', '0.95', 'weekly');
    addUrl('/empreendimentos/gran-vic-vereda', '0.95', 'weekly');
    addUrl('/empreendimentos/gran-vic-niagara', '0.95', 'weekly');
    addUrl('/empreendimentos/eco-vic-panorama', '0.75', 'monthly');
    addUrl('/empreendimentos/eco-vic-vista', '0.75', 'monthly');
    addUrl('/mercado', '0.9', 'daily');
    addUrl('/minha-casa-minha-vida', '0.92', 'weekly');
    addUrl('/guia-do-comprador', '0.85', 'monthly');
    addUrl('/seja-um-tiger', '0.9', 'monthly');
    addUrl('/contato', '0.8', 'monthly');
    addUrl('/privacidade', '0.3', 'yearly');
    addUrl('/cookies', '0.3', 'yearly');

    // Dynamic published Firestore content
    const [devSlugs, artSlugs, campSlugs] = await Promise.all([
      fetchPublishedSlugs('developments'),
      fetchPublishedSlugs('articles'),
      fetchPublishedSlugs('campaigns'),
    ]);

    for (const item of devSlugs) {
      addUrl(`/empreendimentos/${item.slug}`, '0.9', 'weekly', item.lastmod || today);
    }
    for (const item of artSlugs) {
      addUrl(`/mercado/${item.slug}`, '0.8', 'weekly', item.lastmod || today);
    }
    for (const item of campSlugs) {
      addUrl(`/campanhas/${item.slug}`, '0.7', 'weekly', item.lastmod || today);
    }

    const urlsXml = Array.from(routeMap.entries())
      .map(
        ([loc, meta]) => `  <url>
    <loc>${escapeXml(`${baseUrl}${loc}`)}</loc>
    <lastmod>${escapeXml(meta.lastmod)}</lastmod>
    <changefreq>${escapeXml(meta.freq)}</changefreq>
    <priority>${escapeXml(meta.priority)}</priority>
  </url>`
      )
      .join('\n');

    res.type('application/xml');
    res.setHeader('Cache-Control', 'public, max-age=300');
    res.send(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urlsXml}
</urlset>`);
  });

  const httpServer = http.createServer(app);

  // Vite dev middleware or production static assets
  if (!IS_PROD) {
    // Prevent Vite's HMR WebSocket client from throwing "WebSocket closed without opened."
    // inside proxy/iframe environments where HMR WebSockets are disabled.
    app.get('/@vite/client', (_req: Request, res: Response) => {
      res.type('application/javascript').send(`
const sheetsMap = new Map();
export function updateStyle(id, content) {
  let style = sheetsMap.get(id);
  if (!style) {
    style = document.createElement('style');
    style.setAttribute('type', 'text/css');
    style.setAttribute('data-vite-dev-id', id);
    style.textContent = content;
    document.head.appendChild(style);
    sheetsMap.set(id, style);
  } else {
    style.textContent = content;
  }
}
export function removeStyle(id) {
  const style = sheetsMap.get(id);
  if (style) {
    style.remove();
    sheetsMap.delete(id);
  }
}
export function createHotContext() {
  return {
    data: {},
    accept() {},
    acceptExports() {},
    dispose() {},
    prune() {},
    decline() {},
    invalidate() {},
    on() {},
    off() {},
    send() {},
  };
}
export function injectQuery(url) {
  return url;
}
export class ErrorOverlay {}
`);
    });

    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        hmr: false,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    const indexHtmlPath = path.join(distDir, 'index.html');
    const baseIndexHtml = fs.existsSync(indexHtmlPath)
      ? fs.readFileSync(indexHtmlPath, 'utf-8')
      : '';

    app.use(
      express.static(distDir, {
        index: false,
        maxAge: '7d',
      })
    );

    app.get('*', (req: Request, res: Response) => {
      if (!baseIndexHtml) {
        res.sendFile(indexHtmlPath);
        return;
      }
      const baseUrl = getBaseUrl(req);
      const html = injectRouteSeo(baseIndexHtml, req.path, baseUrl);
      res.type('text/html').send(html);
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`BARUK TIGERS portal running on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start BARUK TIGERS server:', err);
  process.exit(1);
});
