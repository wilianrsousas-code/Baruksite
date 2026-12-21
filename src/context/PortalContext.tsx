import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  DEFAULT_BANNERS,
  DEFAULT_CATEGORIES,
  DEFAULT_INTEGRATION_SETTINGS,
  DEFAULT_SITE_SETTINGS,
  DEMO_ARTICLES,
  DEMO_BUYER_GUIDES,
  DEMO_CAMPAIGNS,
  DEMO_DEVELOPMENTS,
  DEMO_TEAM_MEMBERS,
} from '../data/defaults';
import {
  fetchMyStaffProfile,
  fetchPublicArticles,
  fetchPublicBanners,
  fetchPublicBuyerGuides,
  fetchPublicCampaigns,
  fetchPublicCategories,
  fetchPublicDevelopments,
  fetchPublicIntegrationSettings,
  fetchPublicSiteSettings,
  fetchPublicTeamMembers,
} from '../services/cms';
import { auth, BOOTSTRAP_ADMIN_EMAIL, db, googleProvider } from '../services/firebase';
import {
  getStoredConsent,
  initConsentGatedTrackers,
  saveConsent,
} from '../services/tracking';
import type {
  Article,
  Banner,
  BuyerGuideItem,
  Campaign,
  CookieConsentState,
  Development,
  EditorialCategory,
  IntegrationSettings,
  SiteSettings,
  StaffRole,
  StaffUser,
  TeamMember,
} from '../types/baruk';

interface PortalContextValue {
  // Public content (Firestore live with clearly marked demonstrative fallbacks when DB is empty)
  siteSettings: SiteSettings;
  integrationSettings: IntegrationSettings;
  banners: Banner[];
  developments: Development[];
  articles: Article[];
  categories: EditorialCategory[];
  teamMembers: TeamMember[];
  campaigns: Campaign[];
  buyerGuides: BuyerGuideItem[];
  usingDemoFallback: boolean;
  loadingPublic: boolean;
  refreshPublicData: () => Promise<void>;

  // Auth & RBAC
  authReady: boolean;
  firebaseUser: User | null;
  staffProfile: StaffUser | null;
  staffRole: StaffRole | null;
  signInAdminWithGoogle: () => Promise<void>;
  signOutAdmin: () => Promise<void>;

  // LGPD Cookie Consent
  cookieConsent: CookieConsentState;
  cookieModalOpen: boolean;
  setCookieModalOpen: (open: boolean) => void;
  updateCookieConsent: (analytics: boolean, marketing: boolean) => void;
}

const PortalContext = createContext<PortalContextValue | null>(null);

export function PortalProvider({ children }: { children: React.ReactNode }) {
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [integrationSettings, setIntegrationSettings] = useState<IntegrationSettings>(
    DEFAULT_INTEGRATION_SETTINGS
  );
  const [banners, setBanners] = useState<Banner[]>(DEFAULT_BANNERS);
  const [developments, setDevelopments] = useState<Development[]>(DEMO_DEVELOPMENTS);
  const [articles, setArticles] = useState<Article[]>(DEMO_ARTICLES);
  const [categories, setCategories] = useState<EditorialCategory[]>(DEFAULT_CATEGORIES);
  const [teamMembers, setTeamMembers] = useState<TeamMember[]>(DEMO_TEAM_MEMBERS);
  const [campaigns, setCampaigns] = useState<Campaign[]>(DEMO_CAMPAIGNS);
  const [buyerGuides, setBuyerGuides] = useState<BuyerGuideItem[]>(DEMO_BUYER_GUIDES);
  const [usingDemoFallback, setUsingDemoFallback] = useState(true);
  const [loadingPublic, setLoadingPublic] = useState(true);

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [staffProfile, setStaffProfile] = useState<StaffUser | null>(null);
  const [staffRole, setStaffRole] = useState<StaffRole | null>(null);

  const [cookieConsent, setCookieConsent] = useState<CookieConsentState>(() => getStoredConsent());
  const [cookieModalOpen, setCookieModalOpen] = useState(false);

  const refreshPublicData = useCallback(async () => {
    setLoadingPublic(true);
    try {
      const [
        settingsRes,
        integrationsRes,
        bannersRes,
        devsRes,
        articlesRes,
        catsRes,
        teamRes,
        campsRes,
        guidesRes,
      ] = await Promise.allSettled([
        fetchPublicSiteSettings(),
        fetchPublicIntegrationSettings(),
        fetchPublicBanners(),
        fetchPublicDevelopments(),
        fetchPublicArticles(),
        fetchPublicCategories(),
        fetchPublicTeamMembers(),
        fetchPublicCampaigns(),
        fetchPublicBuyerGuides(),
      ]);

      let hasLiveRecords = false;

      if (settingsRes.status === 'fulfilled' && settingsRes.value) {
        const merged = { ...DEFAULT_SITE_SETTINGS, ...settingsRes.value };
        if (!merged.whatsappNumber?.trim()) {
          merged.whatsappNumber = DEFAULT_SITE_SETTINGS.whatsappNumber;
        }
        if (!merged.instagramUrl?.trim()) {
          merged.instagramUrl = DEFAULT_SITE_SETTINGS.instagramUrl;
        }
        if (!merged.facebookUrl?.trim()) {
          merged.facebookUrl = DEFAULT_SITE_SETTINGS.facebookUrl;
        }
        setSiteSettings(merged);
        hasLiveRecords = true;
      }
      if (integrationsRes.status === 'fulfilled' && integrationsRes.value) {
        const mergedInt = { ...DEFAULT_INTEGRATION_SETTINGS, ...integrationsRes.value };
        if (!mergedInt.metaPixelId?.trim()) {
          mergedInt.metaPixelId = DEFAULT_INTEGRATION_SETTINGS.metaPixelId;
        }
        if (!mergedInt.ga4MeasurementId?.trim()) {
          mergedInt.ga4MeasurementId = DEFAULT_INTEGRATION_SETTINGS.ga4MeasurementId;
        }
        if (!mergedInt.gtmContainerId?.trim()) {
          mergedInt.gtmContainerId = DEFAULT_INTEGRATION_SETTINGS.gtmContainerId;
        }
        setIntegrationSettings(mergedInt);
      }
      if (bannersRes.status === 'fulfilled' && bannersRes.value.length > 0) {
        setBanners(bannersRes.value);
        hasLiveRecords = true;
      } else {
        setBanners(DEFAULT_BANNERS);
      }
      if (devsRes.status === 'fulfilled' && devsRes.value.length > 0) {
        const normalizedDevs = devsRes.value.map((d) =>
          d.slug === 'eco-vic-horizonte' &&
          d.coverImageUrl === '/assets/eco-vic/horizonte/lazer-geral.webp'
            ? { ...d, coverImageUrl: '/assets/eco-vic/horizonte/fachada-diurna.webp' }
            : d
        );
        const existingSlugs = new Set(normalizedDevs.map((d) => d.slug));
        const missingOfficialLaunches = DEMO_DEVELOPMENTS.filter(
          (d) => d.commercialStatus !== '100% Vendido' && !existingSlugs.has(d.slug)
        );
        const mergedDevs = [...normalizedDevs, ...missingOfficialLaunches].sort((a, b) => {
          const aSold = a.commercialStatus === '100% Vendido' ? 1 : 0;
          const bSold = b.commercialStatus === '100% Vendido' ? 1 : 0;
          return aSold - bSold;
        });
        setDevelopments(mergedDevs);
        hasLiveRecords = true;
      } else {
        setDevelopments(DEMO_DEVELOPMENTS);
      }
      if (articlesRes.status === 'fulfilled' && articlesRes.value.length > 0) {
        setArticles(articlesRes.value);
        hasLiveRecords = true;
      } else {
        setArticles(DEMO_ARTICLES);
      }
      if (catsRes.status === 'fulfilled' && catsRes.value.length > 0) {
        setCategories(catsRes.value);
      } else {
        setCategories(DEFAULT_CATEGORIES);
      }
      if (teamRes.status === 'fulfilled' && teamRes.value.length > 0) {
        setTeamMembers(teamRes.value);
        hasLiveRecords = true;
      } else {
        setTeamMembers(DEMO_TEAM_MEMBERS);
      }
      if (campsRes.status === 'fulfilled' && campsRes.value.length > 0) {
        setCampaigns(campsRes.value);
        hasLiveRecords = true;
      } else {
        setCampaigns(DEMO_CAMPAIGNS);
      }
      if (guidesRes.status === 'fulfilled' && guidesRes.value.length > 0) {
        setBuyerGuides(guidesRes.value);
        hasLiveRecords = true;
      } else {
        setBuyerGuides(DEMO_BUYER_GUIDES);
      }

      setUsingDemoFallback(!hasLiveRecords);
    } finally {
      setLoadingPublic(false);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  // Auth listener & RBAC resolution
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setFirebaseUser(user);
      if (!user || !user.emailVerified) {
        setStaffProfile(null);
        setStaffRole(null);
        setAuthReady(true);
        return;
      }

      try {
        let profile = await fetchMyStaffProfile(user.uid);
        // Auto-register bootstrap admin profile document on first verified login
        if (!profile && user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
          const bootstrapDoc = {
            uid: user.uid,
            email: user.email,
            displayName: user.displayName || 'Administrador BARUK TIGERS',
            role: 'admin' as StaffRole,
            active: true,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          };
          await setDoc(doc(db, 'users', user.uid), bootstrapDoc);
          profile = {
            id: user.uid,
            uid: user.uid,
            email: user.email,
            displayName: bootstrapDoc.displayName,
            role: 'admin',
            active: true,
          };
        }

        if (profile && profile.active) {
          setStaffProfile(profile);
          setStaffRole(profile.role);
        } else if (user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
          setStaffProfile(
            profile || {
              id: user.uid,
              uid: user.uid,
              email: user.email,
              displayName: user.displayName || 'Administrador',
              role: 'admin',
              active: true,
            }
          );
          setStaffRole('admin');
        } else {
          setStaffProfile(profile);
          setStaffRole(null);
        }
      } catch {
        if (user.email?.toLowerCase() === BOOTSTRAP_ADMIN_EMAIL.toLowerCase()) {
          setStaffRole('admin');
        } else {
          setStaffProfile(null);
          setStaffRole(null);
        }
      } finally {
        setAuthReady(true);
      }
    });
    return unsubscribe;
  }, []);

  // Consent-gated tracking initialization
  useEffect(() => {
    initConsentGatedTrackers(cookieConsent, integrationSettings);
  }, [cookieConsent, integrationSettings]);

  const signInAdminWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutAdmin = useCallback(async () => {
    await signOut(auth);
  }, []);

  const updateCookieConsent = useCallback((analytics: boolean, marketing: boolean) => {
    const next = saveConsent(analytics, marketing);
    setCookieConsent(next);
    setCookieModalOpen(false);
  }, []);

  return (
    <PortalContext.Provider
      value={{
        siteSettings,
        integrationSettings,
        banners,
        developments,
        articles,
        categories,
        teamMembers,
        campaigns,
        buyerGuides,
        usingDemoFallback,
        loadingPublic,
        refreshPublicData,
        authReady,
        firebaseUser,
        staffProfile,
        staffRole,
        signInAdminWithGoogle,
        signOutAdmin,
        cookieConsent,
        cookieModalOpen,
        setCookieModalOpen,
        updateCookieConsent,
      }}
    >
      {children}
    </PortalContext.Provider>
  );
}

export function usePortal() {
  const ctx = useContext(PortalContext);
  if (!ctx) throw new Error('usePortal must be used within PortalProvider');
  return ctx;
}
