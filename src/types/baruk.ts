import type { Timestamp } from 'firebase/firestore';

export type StaffRole = 'admin' | 'gestor' | 'editor';

export interface StaffUser {
  id: string;
  uid: string;
  email: string;
  displayName: string;
  role: StaffRole;
  active: boolean;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface TeamMember {
  id: string;
  name: string;
  roleTitle: string;
  bio: string;
  photoUrl?: string;
  creci?: string;
  contactPhone?: string;
  contactEmail?: string;
  instagramUrl?: string;
  linkedinUrl?: string;
  isLeader: boolean;
  order: number;
  published: boolean;
  isDemo: boolean;
  authorId: string;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export type DevelopmentCommercialStatus =
  | 'Pré-lançamento'
  | 'Lançamento'
  | 'Em obras'
  | 'Pronto para morar'
  | '100% Vendido';

export type PublishStatus = 'draft' | 'published' | 'archived';

export interface Development {
  id: string;
  name: string;
  slug: string;
  builder: string;
  city: string;
  neighborhood: string;
  typology: string;
  areaRange?: string;
  commercialStatus: DevelopmentCommercialStatus;
  authorizedPrice?: number;
  priceDisplay: string;
  summary: string;
  description: string;
  coverImageUrl: string;
  videoUrl?: string;
  constructionProgressUrl?: string;
  mapEmbedUrl?: string;
  locationNotes?: string;
  highlights?: string[];
  infrastructure?: string[];
  leisureAreas?: string[];
  floorPlans?: string[];
  commercialConditions?: string;
  featured: boolean;
  status: PublishStatus;
  isDemo: boolean;
  seoTitle?: string;
  seoDescription?: string;
  authorId: string;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface DevelopmentImage {
  id: string;
  developmentId: string;
  url: string;
  alt: string;
  caption?: string;
  kind: 'gallery' | 'floorplan';
  order: number;
  authorId: string;
  createdAt?: Timestamp | string;
}

export type ArticleWorkflowStatus =
  | 'draft'
  | 'in_review'
  | 'approved'
  | 'published'
  | 'archived';

export interface Article {
  id: string;
  title: string;
  subtitle: string;
  slug: string;
  authorName: string;
  categorySlug: string;
  categoryName: string;
  coverImageUrl: string;
  coverImageCredit?: string;
  summary: string;
  content: string;
  sources?: string[];
  tags?: string[];
  readingTimeMinutes: number;
  featured: boolean;
  editorialSource: 'human' | 'ai_assisted_sol';
  status: ArticleWorkflowStatus;
  publishedAt?: string;
  isDemo: boolean;
  seoTitle?: string;
  seoDescription?: string;
  authorId: string;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface EditorialCategory {
  id: string;
  name: string;
  slug: string;
  description?: string;
  order: number;
  active: boolean;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export type CampaignTemplateType =
  | 'lancamento'
  | 'empreendimento'
  | 'captacao'
  | 'visita'
  | 'recrutamento'
  | 'institucional'
  | 'evento';

export interface Campaign {
  id: string;
  name: string;
  slug: string;
  templateType: CampaignTemplateType;
  developmentId?: string;
  isExternal: boolean;
  externalUrl?: string;
  heroImageUrl?: string;
  title: string;
  subtitle: string;
  videoUrl?: string;
  benefits?: string[];
  description?: string;
  funnelType: 'real_estate' | 'recruitment' | 'institutional';
  rdConversionIdentifier: string;
  whatsappMessage?: string;
  campaignTag?: string;
  startDate?: string;
  endDate?: string;
  status: PublishStatus;
  isDemo: boolean;
  seoTitle?: string;
  seoDescription?: string;
  authorId: string;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface Banner {
  id: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel?: string;
  secondaryCtaHref?: string;
  order: number;
  active: boolean;
  isDemo: boolean;
  authorId: string;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export type MediaFolder =
  | 'banners'
  | 'empreendimentos'
  | 'equipe'
  | 'noticias'
  | 'campanhas'
  | 'institucional';

export interface MediaItem {
  id: string;
  title: string;
  url: string;
  alt: string;
  credit?: string;
  folder: MediaFolder;
  authorId: string;
  createdAt?: Timestamp | string;
}

export interface BuyerGuideItem {
  id: string;
  title: string;
  slug: string;
  topic: string;
  summary: string;
  content: string;
  order: number;
  published: boolean;
  isDemo: boolean;
  authorId: string;
  createdAt?: Timestamp | string;
  updatedAt?: Timestamp | string;
}

export interface SiteSettings {
  brandName: string;
  slogan: string;
  recruitmentSlogan: string;
  logoUrl?: string;
  primaryColor?: string;
  accentColor?: string;
  showVicAffiliation: boolean;
  vicDisclaimer?: string;
  whatsappNumber?: string;
  whatsappDefaultMessage?: string;
  contactEmail?: string;
  instagramUrl?: string;
  facebookUrl?: string;
  linkedinUrl?: string;
  creciInfo?: string;
  privacyPolicyText?: string;
  cookiePolicyText?: string;
  footerText?: string;
  seoDefaultTitle?: string;
  seoDefaultDescription?: string;
  updatedAt?: Timestamp | string;
  updatedBy?: string;
}

export interface IntegrationSettings {
  rdTrackingScriptUrl?: string;
  rdCampaignSubdomain?: string;
  rdEmbedFormRealEstateId?: string;
  rdEmbedFormRecruitmentId?: string;
  rdEventRealEstate: string;
  rdEventDevelopment: string;
  rdEventVisit: string;
  rdEventRecruitment: string;
  rdEventContact: string;
  metaPixelId?: string;
  ga4MeasurementId?: string;
  gtmContainerId?: string;
  updatedAt?: Timestamp | string;
  updatedBy?: string;
}

export interface ServerIntegrationStatus {
  rdStationConfigured: boolean;
  rdStationMode: 'conversions_api' | 'webhook' | 'not_configured';
  metaCapiConfigured: boolean;
  appUrlConfigured: boolean;
  solWebhookConfigured: boolean;
}

export interface SolInboxArticle {
  id: string;
  title: string;
  subtitle: string;
  slug: string;
  authorName: string;
  categorySlug: string;
  categoryName: string;
  coverImageUrl: string;
  coverImageCredit?: string;
  summary: string;
  content: string;
  sources: string[];
  tags: string[];
  scheduledDate: string;
  receivedAt: string;
  sourceAgent: string;
}

export interface IntegrationLog {
  id: string;
  funnel: 'real_estate' | 'recruitment' | 'contact' | 'diagnostic';
  conversionIdentifier: string;
  destination: string;
  status: 'sent' | 'not_configured' | 'error';
  message: string;
  pagePath?: string;
  utmSource?: string;
  utmCampaign?: string;
  actorUid?: string;
  createdAt?: Timestamp | string;
}

export interface AuditLog {
  id: string;
  actorUid: string;
  actorEmail: string;
  actorRole: StaffRole;
  action: 'create' | 'update' | 'delete' | 'publish' | 'archive' | 'config';
  collectionName: string;
  documentId: string;
  summary: string;
  createdAt?: Timestamp | string;
}

export interface CookieConsentState {
  decided: boolean;
  essential: true;
  analytics: boolean;
  marketing: boolean;
  updatedAt?: string;
}
