import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  DEMO_ARTICLES,
  DEMO_BUYER_GUIDES,
  DEMO_CAMPAIGNS,
  DEMO_DEVELOPMENTS,
  DEFAULT_BANNERS,
  DEFAULT_CATEGORIES,
} from '../data/defaults';
import type {
  Article,
  AuditLog,
  Banner,
  BuyerGuideItem,
  Campaign,
  Development,
  DevelopmentImage,
  EditorialCategory,
  IntegrationLog,
  IntegrationSettings,
  MediaItem,
  SiteSettings,
  StaffRole,
  StaffUser,
  TeamMember,
} from '../types/baruk';
import { auth, db, handleFirestoreError, OperationType } from './firebase';

function makeDocId(prefix: string): string {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

export function slugify(input: string): string {
  return (
    input
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 120) || `item-${Date.now()}`
  );
}

function cleanText(value: string | undefined, maxLen: number): string {
  return (value || '').trim().slice(0, maxLen);
}

function cleanStringArray(arr: string[] | undefined, maxItems: number, itemMaxLen = 180): string[] {
  if (!Array.isArray(arr)) return [];
  return arr
    .map((s) => String(s || '').trim().slice(0, itemMaxLen))
    .filter(Boolean)
    .slice(0, maxItems);
}

function stripUndefined<T extends Record<string, unknown>>(obj: T): Record<string, unknown> {
  const out: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v !== undefined) out[k] = v;
  }
  return out;
}

export async function logAudit(
  role: StaffRole,
  action: AuditLog['action'],
  collectionName: string,
  documentId: string,
  summary: string
): Promise<void> {
  const user = auth.currentUser;
  if (!user) return;
  const id = makeDocId('aud');
  try {
    await setDoc(doc(db, 'audit_logs', id), {
      actorUid: user.uid,
      actorEmail: cleanText(user.email || 'admin', 200),
      actorRole: role,
      action,
      collectionName: cleanText(collectionName, 80),
      documentId: cleanText(documentId, 128),
      summary: cleanText(summary, 300),
      createdAt: serverTimestamp(),
    });
  } catch {
    // Non-blocking audit failure so primary save still surfaces its own error cleanly
  }
}

// =========================================================
// PUBLIC READS (Rule-Compliant Queries)
// =========================================================

export async function fetchPublicSiteSettings(): Promise<SiteSettings | null> {
  try {
    const snap = await getDoc(doc(db, 'site_settings', 'main'));
    return snap.exists() ? (snap.data() as SiteSettings) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'site_settings/main');
  }
}

export async function fetchPublicIntegrationSettings(): Promise<IntegrationSettings | null> {
  try {
    const snap = await getDoc(doc(db, 'integration_settings', 'public_tracking'));
    return snap.exists() ? (snap.data() as IntegrationSettings) : null;
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, 'integration_settings/public_tracking');
  }
}

export async function fetchPublicBanners(): Promise<Banner[]> {
  try {
    const q = query(collection(db, 'banners'), where('active', '==', true), limit(10));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Banner, 'id'>) }))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'banners');
  }
}

export async function fetchPublicDevelopments(): Promise<Development[]> {
  try {
    const q = query(collection(db, 'developments'), where('status', '==', 'published'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Development, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'developments');
  }
}

export async function fetchDevelopmentImages(developmentId: string): Promise<DevelopmentImage[]> {
  try {
    const q = query(
      collection(db, 'development_images'),
      where('developmentId', '==', developmentId),
      where('kind', 'in', ['gallery', 'floorplan']),
      limit(30)
    );
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<DevelopmentImage, 'id'>) }))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'development_images');
  }
}

export async function fetchPublicArticles(): Promise<Article[]> {
  try {
    const q = query(collection(db, 'articles'), where('status', '==', 'published'), limit(50));
    const snap = await getDocs(q);
    const todayIso = new Date().toISOString().split('T')[0];
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<Article, 'id'>) }))
      .filter((a) => !a.publishedAt || a.publishedAt <= todayIso)
      .sort((a, b) => (b.publishedAt || '').localeCompare(a.publishedAt || ''));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'articles');
  }
}

export async function fetchPublicCategories(): Promise<EditorialCategory[]> {
  try {
    const q = query(collection(db, 'categories'), where('active', '==', true), limit(30));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<EditorialCategory, 'id'>) }))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'categories');
  }
}

export async function fetchPublicTeamMembers(): Promise<TeamMember[]> {
  try {
    const q = query(collection(db, 'team_members'), where('published', '==', true), limit(50));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<TeamMember, 'id'>) }))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'team_members');
  }
}

export async function fetchPublicCampaigns(): Promise<Campaign[]> {
  try {
    const q = query(collection(db, 'campaigns'), where('status', '==', 'published'), limit(50));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Campaign, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'campaigns');
  }
}

export async function fetchPublicBuyerGuides(): Promise<BuyerGuideItem[]> {
  try {
    const q = query(collection(db, 'buyer_guides'), where('published', '==', true), limit(30));
    const snap = await getDocs(q);
    return snap.docs
      .map((d) => ({ id: d.id, ...(d.data() as Omit<BuyerGuideItem, 'id'>) }))
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'buyer_guides');
  }
}

// =========================================================
// ADMIN / STAFF READS
// =========================================================

export async function fetchAllStaffCollection<T extends { id: string }>(
  colName: string,
  maxDocs = 80
): Promise<T[]> {
  try {
    const q = query(collection(db, colName), limit(maxDocs));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<T, 'id'>) } as T));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, colName);
  }
}

export async function fetchRecentAuditLogs(): Promise<AuditLog[]> {
  try {
    const q = query(collection(db, 'audit_logs'), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<AuditLog, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'audit_logs');
  }
}

export async function fetchRecentIntegrationLogs(): Promise<IntegrationLog[]> {
  try {
    const q = query(collection(db, 'integration_logs'), orderBy('createdAt', 'desc'), limit(40));
    const snap = await getDocs(q);
    return snap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<IntegrationLog, 'id'>) }));
  } catch (error) {
    handleFirestoreError(error, OperationType.LIST, 'integration_logs');
  }
}

export async function fetchMyStaffProfile(uid: string): Promise<StaffUser | null> {
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    return { id: snap.id, ...(snap.data() as Omit<StaffUser, 'id'>) };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, `users/${uid}`);
  }
}

// =========================================================
// ADMIN / GESTOR / EDITOR MUTATIONS
// =========================================================

export async function upsertStaffUser(
  actorRole: StaffRole,
  input: { uid: string; email: string; displayName: string; role: StaffRole; active: boolean },
  isUpdate: boolean
): Promise<void> {
  const uid = cleanText(input.uid, 128).replace(/[^a-zA-Z0-9_-]/g, '');
  if (!uid) throw new Error('UID do usuário é obrigatório.');
  const path = `users/${uid}`;
  try {
    if (isUpdate) {
      await updateDoc(doc(db, 'users', uid), {
        email: cleanText(input.email, 200),
        displayName: cleanText(input.displayName, 120),
        role: input.role,
        active: Boolean(input.active),
        updatedAt: serverTimestamp(),
      });
    } else {
      await setDoc(doc(db, 'users', uid), {
        uid,
        email: cleanText(input.email, 200),
        displayName: cleanText(input.displayName, 120),
        role: input.role,
        active: Boolean(input.active),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await logAudit(actorRole, isUpdate ? 'update' : 'create', 'users', uid, `Usuário ${input.email} (${input.role})`);
  } catch (error) {
    handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, path);
  }
}

export async function saveDevelopment(
  actorRole: StaffRole,
  input: Partial<Development> & { id?: string }
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Usuário não autenticado.');
  const isUpdate = Boolean(input.id);
  const id = input.id || makeDocId('dev');
  const slug = slugify(input.slug || input.name || id);
  const payload = stripUndefined({
    name: cleanText(input.name, 160),
    slug,
    builder: cleanText(input.builder || 'VIC Engenharia', 120),
    city: cleanText(input.city, 100),
    neighborhood: cleanText(input.neighborhood, 120),
    typology: cleanText(input.typology, 120),
    areaRange: cleanText(input.areaRange, 80),
    commercialStatus: input.commercialStatus || 'Lançamento',
    authorizedPrice:
      typeof input.authorizedPrice === 'number' && !Number.isNaN(input.authorizedPrice) && input.authorizedPrice > 0
        ? input.authorizedPrice
        : undefined,
    priceDisplay: cleanText(
      input.priceDisplay || 'Consulte as condições comerciais com nossa equipe.',
      160
    ),
    summary: cleanText(input.summary, 500),
    description: cleanText(input.description, 8000),
    coverImageUrl: cleanText(input.coverImageUrl, 600),
    videoUrl: cleanText(input.videoUrl, 400),
    mapEmbedUrl: cleanText(input.mapEmbedUrl, 600),
    locationNotes: cleanText(input.locationNotes, 600),
    highlights: cleanStringArray(input.highlights, 15),
    infrastructure: cleanStringArray(input.infrastructure, 20),
    leisureAreas: cleanStringArray(input.leisureAreas, 20),
    floorPlans: cleanStringArray(input.floorPlans, 10),
    commercialConditions: cleanText(input.commercialConditions, 1200),
    featured: Boolean(input.featured),
    status: input.status || 'draft',
    isDemo: Boolean(input.isDemo),
    seoTitle: cleanText(input.seoTitle, 120),
    seoDescription: cleanText(input.seoDescription, 240),
    updatedAt: serverTimestamp(),
  });

  try {
    if (isUpdate) {
      await updateDoc(doc(db, 'developments', id), payload);
    } else {
      await setDoc(doc(db, 'developments', id), {
        ...payload,
        authorId: uid,
        createdAt: serverTimestamp(),
      });
    }
    await logAudit(
      actorRole,
      payload.status === 'published' ? 'publish' : isUpdate ? 'update' : 'create',
      'developments',
      id,
      `Empreendimento: ${payload.name}`
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, `developments/${id}`);
  }
}

export async function deleteDocumentById(
  actorRole: StaffRole,
  colName: string,
  id: string,
  label: string
): Promise<void> {
  try {
    await deleteDoc(doc(db, colName, id));
    await logAudit(actorRole, 'delete', colName, id, `Exclusão: ${label}`);
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, `${colName}/${id}`);
  }
}

export async function saveArticle(
  actorRole: StaffRole,
  input: Partial<Article> & { id?: string }
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Usuário não autenticado.');
  const isUpdate = Boolean(input.id);
  const id = input.id || makeDocId('art');
  const slug = slugify(input.slug || input.title || id);

  // Enforce editor workflow constraint client-side too (mirrors Firestore rules)
  let status = input.status || 'draft';
  if (actorRole === 'editor' && !['draft', 'in_review'].includes(status)) {
    status = 'in_review';
  }

  const wordCount = (input.content || '').trim().split(/\s+/).filter(Boolean).length;
  const readingTimeMinutes = Math.max(1, Math.min(60, input.readingTimeMinutes || Math.ceil(wordCount / 200)));

  const baseFields: Record<string, unknown> = {
    title: cleanText(input.title, 180),
    subtitle: cleanText(input.subtitle, 280),
    slug,
    authorName: cleanText(input.authorName || auth.currentUser?.displayName || 'Redação BARUK TIGERS', 120),
    categorySlug: slugify(input.categorySlug || 'mercado-imobiliario'),
    categoryName: cleanText(input.categoryName || 'Mercado Imobiliário', 100),
    coverImageUrl: cleanText(input.coverImageUrl, 600),
    coverImageCredit: cleanText(input.coverImageCredit, 200),
    summary: cleanText(input.summary, 600),
    content: cleanText(input.content, 30000),
    sources: cleanStringArray(input.sources, 10, 260),
    tags: cleanStringArray(input.tags, 10, 60),
    readingTimeMinutes,
    editorialSource: input.editorialSource === 'ai_assisted_sol' ? 'ai_assisted_sol' : 'human',
    status,
    seoTitle: cleanText(input.seoTitle, 120),
    seoDescription: cleanText(input.seoDescription, 240),
    updatedAt: serverTimestamp(),
  };

  if (actorRole !== 'editor') {
    baseFields.featured = Boolean(input.featured);
    baseFields.isDemo = Boolean(input.isDemo);
    baseFields.publishedAt =
      status === 'published'
        ? cleanText(input.publishedAt || new Date().toISOString().split('T')[0], 60)
        : cleanText(input.publishedAt || '', 60);
  }

  try {
    if (isUpdate) {
      await updateDoc(doc(db, 'articles', id), stripUndefined(baseFields));
    } else {
      await setDoc(
        doc(db, 'articles', id),
        stripUndefined({
          ...baseFields,
          featured: actorRole === 'editor' ? false : Boolean(input.featured),
          isDemo: Boolean(input.isDemo),
          publishedAt:
            status === 'published' ? new Date().toISOString().split('T')[0] : '',
          authorId: uid,
          createdAt: serverTimestamp(),
        })
      );
    }
    await logAudit(
      actorRole,
      status === 'published' ? 'publish' : isUpdate ? 'update' : 'create',
      'articles',
      id,
      `Notícia (${status}): ${baseFields.title}`
    );
    return id;
  } catch (error) {
    handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, `articles/${id}`);
  }
}

export async function saveTeamMember(
  actorRole: StaffRole,
  input: Partial<TeamMember> & { id?: string }
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Usuário não autenticado.');
  const isUpdate = Boolean(input.id);
  const id = input.id || makeDocId('team');
  const payload = stripUndefined({
    name: cleanText(input.name, 120),
    roleTitle: cleanText(input.roleTitle, 120),
    bio: cleanText(input.bio, 1200),
    photoUrl: cleanText(input.photoUrl, 600),
    creci: cleanText(input.creci, 60),
    contactPhone: cleanText(input.contactPhone, 40),
    contactEmail: cleanText(input.contactEmail, 180),
    instagramUrl: cleanText(input.instagramUrl, 300),
    linkedinUrl: cleanText(input.linkedinUrl, 300),
    isLeader: Boolean(input.isLeader),
    order: Number(input.order ?? 10),
    published: Boolean(input.published ?? true),
    isDemo: Boolean(input.isDemo),
    updatedAt: serverTimestamp(),
  });

  try {
    if (isUpdate) {
      await updateDoc(doc(db, 'team_members', id), payload);
    } else {
      await setDoc(doc(db, 'team_members', id), {
        ...payload,
        authorId: uid,
        createdAt: serverTimestamp(),
      });
    }
    await logAudit(actorRole, isUpdate ? 'update' : 'create', 'team_members', id, `Equipe: ${payload.name}`);
    return id;
  } catch (error) {
    handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, `team_members/${id}`);
  }
}

export async function saveCampaign(
  actorRole: StaffRole,
  input: Partial<Campaign> & { id?: string }
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Usuário não autenticado.');
  const isUpdate = Boolean(input.id);
  const id = input.id || makeDocId('camp');
  const slug = slugify(input.slug || input.name || id);
  const payload = stripUndefined({
    name: cleanText(input.name, 160),
    slug,
    templateType: input.templateType || 'captacao',
    developmentId: cleanText(input.developmentId, 128),
    isExternal: Boolean(input.isExternal),
    externalUrl: cleanText(input.externalUrl, 600),
    heroImageUrl: cleanText(input.heroImageUrl, 600),
    title: cleanText(input.title, 180),
    subtitle: cleanText(input.subtitle, 360),
    videoUrl: cleanText(input.videoUrl, 400),
    benefits: cleanStringArray(input.benefits, 12),
    description: cleanText(input.description, 6000),
    funnelType: input.funnelType || 'real_estate',
    rdConversionIdentifier: cleanText(
      input.rdConversionIdentifier || 'baruk_interesse_imobiliario',
      120
    ),
    whatsappMessage: cleanText(input.whatsappMessage, 400),
    campaignTag: cleanText(input.campaignTag || slug, 100),
    startDate: cleanText(input.startDate, 40),
    endDate: cleanText(input.endDate, 40),
    status: input.status || 'draft',
    isDemo: Boolean(input.isDemo),
    seoTitle: cleanText(input.seoTitle, 120),
    seoDescription: cleanText(input.seoDescription, 240),
    updatedAt: serverTimestamp(),
  });

  try {
    if (isUpdate) {
      await updateDoc(doc(db, 'campaigns', id), payload);
    } else {
      await setDoc(doc(db, 'campaigns', id), {
        ...payload,
        authorId: uid,
        createdAt: serverTimestamp(),
      });
    }
    await logAudit(actorRole, isUpdate ? 'update' : 'create', 'campaigns', id, `Campanha: ${payload.name}`);
    return id;
  } catch (error) {
    handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, `campaigns/${id}`);
  }
}

export async function saveBanner(
  actorRole: StaffRole,
  input: Partial<Banner> & { id?: string }
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Usuário não autenticado.');
  const isUpdate = Boolean(input.id);
  const id = input.id || makeDocId('ban');
  const payload = stripUndefined({
    title: cleanText(input.title, 180),
    subtitle: cleanText(input.subtitle, 360),
    imageUrl: cleanText(input.imageUrl, 600),
    primaryCtaLabel: cleanText(input.primaryCtaLabel || 'ENCONTRE SEU IMÓVEL', 60),
    primaryCtaHref: cleanText(input.primaryCtaHref || '/empreendimentos', 240),
    secondaryCtaLabel: cleanText(input.secondaryCtaLabel, 60),
    secondaryCtaHref: cleanText(input.secondaryCtaHref, 240),
    order: Number(input.order ?? 1),
    active: Boolean(input.active ?? true),
    isDemo: Boolean(input.isDemo),
    updatedAt: serverTimestamp(),
  });

  try {
    if (isUpdate) {
      await updateDoc(doc(db, 'banners', id), payload);
    } else {
      await setDoc(doc(db, 'banners', id), {
        ...payload,
        authorId: uid,
        createdAt: serverTimestamp(),
      });
    }
    await logAudit(actorRole, isUpdate ? 'update' : 'create', 'banners', id, `Banner: ${payload.title}`);
    return id;
  } catch (error) {
    handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, `banners/${id}`);
  }
}

export async function saveMediaItem(
  actorRole: StaffRole,
  input: Partial<MediaItem> & { id?: string }
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Usuário não autenticado.');
  const id = input.id || makeDocId('med');
  const payload = stripUndefined({
    title: cleanText(input.title, 160),
    url: cleanText(input.url, 600),
    alt: cleanText(input.alt || input.title, 240),
    credit: cleanText(input.credit, 180),
    folder: input.folder || 'institucional',
    authorId: uid,
    createdAt: serverTimestamp(),
  });

  try {
    await setDoc(doc(db, 'media', id), payload);
    await logAudit(actorRole, 'create', 'media', id, `Mídia adicionada: ${payload.title}`);
    return id;
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `media/${id}`);
  }
}

export async function saveBuyerGuide(
  actorRole: StaffRole,
  input: Partial<BuyerGuideItem> & { id?: string }
): Promise<string> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Usuário não autenticado.');
  const isUpdate = Boolean(input.id);
  const id = input.id || makeDocId('guide');
  const slug = slugify(input.slug || input.title || id);
  const payload = stripUndefined({
    title: cleanText(input.title, 180),
    slug,
    topic: cleanText(input.topic || 'Planejamento', 100),
    summary: cleanText(input.summary, 500),
    content: cleanText(input.content, 15000),
    order: Number(input.order ?? 1),
    published: actorRole === 'editor' ? false : Boolean(input.published ?? true),
    isDemo: Boolean(input.isDemo),
    updatedAt: serverTimestamp(),
  });

  try {
    if (isUpdate) {
      await updateDoc(doc(db, 'buyer_guides', id), payload);
    } else {
      await setDoc(doc(db, 'buyer_guides', id), {
        ...payload,
        authorId: uid,
        createdAt: serverTimestamp(),
      });
    }
    await logAudit(actorRole, isUpdate ? 'update' : 'create', 'buyer_guides', id, `Guia: ${payload.title}`);
    return id;
  } catch (error) {
    handleFirestoreError(error, isUpdate ? OperationType.UPDATE : OperationType.CREATE, `buyer_guides/${id}`);
  }
}

export async function saveSiteSettings(actorRole: StaffRole, input: SiteSettings): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Usuário não autenticado.');
  const payload = stripUndefined({
    brandName: cleanText(input.brandName || 'BARUK TIGERS', 80),
    slogan: cleanText(input.slogan || 'Foco no propósito. Estratégia na conquista.', 140),
    recruitmentSlogan: cleanText(input.recruitmentSlogan || 'Seja um Tiger você também!', 140),
    logoUrl: cleanText(input.logoUrl, 600),
    primaryColor: cleanText(input.primaryColor || '#FF7900', 20),
    accentColor: cleanText(input.accentColor || '#FF5100', 20),
    showVicAffiliation: Boolean(input.showVicAffiliation),
    vicDisclaimer: cleanText(input.vicDisclaimer, 400),
    whatsappNumber: cleanText(input.whatsappNumber, 30),
    whatsappDefaultMessage: cleanText(input.whatsappDefaultMessage, 400),
    contactEmail: cleanText(input.contactEmail, 160),
    instagramUrl: cleanText(input.instagramUrl, 300),
    facebookUrl: cleanText(input.facebookUrl, 300),
    linkedinUrl: cleanText(input.linkedinUrl, 300),
    creciInfo: cleanText(input.creciInfo, 200),
    privacyPolicyText: cleanText(input.privacyPolicyText, 20000),
    cookiePolicyText: cleanText(input.cookiePolicyText, 15000),
    footerText: cleanText(input.footerText, 400),
    seoDefaultTitle: cleanText(input.seoDefaultTitle, 120),
    seoDefaultDescription: cleanText(input.seoDefaultDescription, 240),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });

  try {
    await setDoc(doc(db, 'site_settings', 'main'), payload);
    await logAudit(actorRole, 'config', 'site_settings', 'main', 'Configurações institucionais atualizadas');
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'site_settings/main');
  }
}

export async function saveIntegrationSettings(
  actorRole: StaffRole,
  input: IntegrationSettings
): Promise<void> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Usuário não autenticado.');
  const payload = stripUndefined({
    rdTrackingScriptUrl: cleanText(input.rdTrackingScriptUrl, 400),
    rdCampaignSubdomain: cleanText(input.rdCampaignSubdomain, 200),
    rdEmbedFormRealEstateId: cleanText(input.rdEmbedFormRealEstateId, 160),
    rdEmbedFormRecruitmentId: cleanText(input.rdEmbedFormRecruitmentId, 160),
    rdEventRealEstate: cleanText(input.rdEventRealEstate || 'baruk_interesse_imobiliario', 120),
    rdEventDevelopment: cleanText(input.rdEventDevelopment || 'baruk_interesse_empreendimento', 120),
    rdEventVisit: cleanText(input.rdEventVisit || 'baruk_agendamento_visita', 120),
    rdEventRecruitment: cleanText(input.rdEventRecruitment || 'baruk_recrutamento', 120),
    rdEventContact: cleanText(input.rdEventContact || 'baruk_contato_comercial', 120),
    metaPixelId: cleanText(input.metaPixelId, 64),
    ga4MeasurementId: cleanText(input.ga4MeasurementId, 64),
    gtmContainerId: cleanText(input.gtmContainerId, 64),
    updatedAt: serverTimestamp(),
    updatedBy: uid,
  });

  try {
    await setDoc(doc(db, 'integration_settings', 'public_tracking'), payload);
    await logAudit(
      actorRole,
      'config',
      'integration_settings',
      'public_tracking',
      'Identificadores públicos de mensuração e RD Station atualizados'
    );
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'integration_settings/public_tracking');
  }
}

// Explicit admin-initiated seeding (guarded <= 10 docs total per batch, never auto-run on mount)
export async function seedDemoContent(actorRole: StaffRole): Promise<number> {
  const uid = auth.currentUser?.uid;
  if (!uid) throw new Error('Autenticação necessária.');
  const batch = writeBatch(db);
  let count = 0;

  // 1 banner
  const b = DEFAULT_BANNERS[0];
  batch.set(doc(db, 'banners', b.id), {
    title: b.title,
    subtitle: b.subtitle,
    imageUrl: b.imageUrl,
    primaryCtaLabel: b.primaryCtaLabel,
    primaryCtaHref: b.primaryCtaHref,
    secondaryCtaLabel: b.secondaryCtaLabel || '',
    secondaryCtaHref: b.secondaryCtaHref || '',
    order: b.order,
    active: b.active,
    isDemo: true,
    authorId: uid,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  count++;

  // 2 developments
  for (const dev of DEMO_DEVELOPMENTS) {
    batch.set(doc(db, 'developments', dev.id), {
      name: dev.name,
      slug: dev.slug,
      builder: dev.builder,
      city: dev.city,
      neighborhood: dev.neighborhood,
      typology: dev.typology,
      areaRange: dev.areaRange || '',
      commercialStatus: dev.commercialStatus,
      priceDisplay: dev.priceDisplay,
      summary: dev.summary,
      description: dev.description,
      coverImageUrl: dev.coverImageUrl,
      videoUrl: '',
      mapEmbedUrl: '',
      locationNotes: dev.locationNotes || '',
      highlights: dev.highlights || [],
      infrastructure: dev.infrastructure || [],
      leisureAreas: dev.leisureAreas || [],
      floorPlans: dev.floorPlans || [],
      commercialConditions: dev.commercialConditions || '',
      featured: dev.featured,
      status: 'published',
      isDemo: true,
      seoTitle: dev.seoTitle || '',
      seoDescription: dev.seoDescription || '',
      authorId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    count++;
  }

  // 2 articles
  for (const art of DEMO_ARTICLES.slice(0, 2)) {
    batch.set(doc(db, 'articles', art.id), {
      title: art.title,
      subtitle: art.subtitle,
      slug: art.slug,
      authorName: art.authorName,
      categorySlug: art.categorySlug,
      categoryName: art.categoryName,
      coverImageUrl: art.coverImageUrl,
      coverImageCredit: art.coverImageCredit || '',
      summary: art.summary,
      content: art.content,
      sources: art.sources || [],
      tags: art.tags || [],
      readingTimeMinutes: art.readingTimeMinutes,
      featured: art.featured,
      editorialSource: art.editorialSource,
      status: 'published',
      publishedAt: art.publishedAt || new Date().toISOString().split('T')[0],
      isDemo: true,
      seoTitle: art.seoTitle || '',
      seoDescription: art.seoDescription || '',
      authorId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    count++;
  }

  // 2 campaigns
  for (const camp of DEMO_CAMPAIGNS) {
    batch.set(doc(db, 'campaigns', camp.id), {
      name: camp.name,
      slug: camp.slug,
      templateType: camp.templateType,
      developmentId: camp.developmentId || '',
      isExternal: false,
      externalUrl: '',
      heroImageUrl: camp.heroImageUrl || '',
      title: camp.title,
      subtitle: camp.subtitle,
      videoUrl: '',
      benefits: camp.benefits || [],
      description: camp.description || '',
      funnelType: camp.funnelType,
      rdConversionIdentifier: camp.rdConversionIdentifier,
      whatsappMessage: camp.whatsappMessage || '',
      campaignTag: camp.campaignTag || camp.slug,
      startDate: camp.startDate || '',
      endDate: '',
      status: 'published',
      isDemo: true,
      seoTitle: camp.seoTitle || '',
      seoDescription: camp.seoDescription || '',
      authorId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    count++;
  }

  // 2 buyer guides
  for (const guide of DEMO_BUYER_GUIDES.slice(0, 2)) {
    batch.set(doc(db, 'buyer_guides', guide.id), {
      title: guide.title,
      slug: guide.slug,
      topic: guide.topic,
      summary: guide.summary,
      content: guide.content,
      order: guide.order,
      published: true,
      isDemo: true,
      authorId: uid,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
    count++;
  }

  try {
    await batch.commit();
    // Seed editorial categories in a separate small batch if missing
    const catBatch = writeBatch(db);
    for (const cat of DEFAULT_CATEGORIES.slice(0, 6)) {
      catBatch.set(doc(db, 'categories', cat.id), {
        name: cat.name,
        slug: cat.slug,
        description: '',
        order: cat.order,
        active: true,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    }
    await catBatch.commit();
    await logAudit(actorRole, 'create', 'system', 'seed_demo', `Carregados ${count} modelos demonstrativos no banco`);
    return count;
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch/seed_demo');
  }
}

export async function purgeDemoContent(actorRole: StaffRole): Promise<number> {
  const cols = ['banners', 'team_members', 'developments', 'articles', 'campaigns', 'buyer_guides'];
  let removed = 0;
  for (const colName of cols) {
    try {
      const q = query(collection(db, colName), where('isDemo', '==', true), limit(50));
      const snap = await getDocs(q);
      for (const d of snap.docs) {
        await deleteDoc(doc(db, colName, d.id));
        removed++;
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, colName);
    }
  }
  await logAudit(actorRole, 'delete', 'system', 'purge_demo', `Removidos ${removed} registros demonstrativos`);
  return removed;
}
