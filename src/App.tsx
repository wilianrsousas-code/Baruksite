import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { PortalProvider } from './context/PortalContext';
import { HomePage } from './pages/HomePage';

// Code-split secondary routes and heavy Admin console for faster mobile Core Web Vitals
const AboutPage = lazy(() => import('./pages/AboutPage').then((m) => ({ default: m.AboutPage })));
const ArticleDetailPage = lazy(() =>
  import('./pages/ArticleDetailPage').then((m) => ({ default: m.ArticleDetailPage }))
);
const BuyerGuidePage = lazy(() =>
  import('./pages/BuyerGuidePage').then((m) => ({ default: m.BuyerGuidePage }))
);
const CampaignLandingPage = lazy(() =>
  import('./pages/CampaignLandingPage').then((m) => ({ default: m.CampaignLandingPage }))
);
const ContactPage = lazy(() =>
  import('./pages/ContactPage').then((m) => ({ default: m.ContactPage }))
);
const DevelopmentDetailPage = lazy(() =>
  import('./pages/DevelopmentDetailPage').then((m) => ({ default: m.DevelopmentDetailPage }))
);
const DevelopmentsPage = lazy(() =>
  import('./pages/DevelopmentsPage').then((m) => ({ default: m.DevelopmentsPage }))
);
const MinhaCasaMinhaVidaPage = lazy(() =>
  import('./pages/MinhaCasaMinhaVidaPage').then((m) => ({ default: m.MinhaCasaMinhaVidaPage }))
);
const NewsPage = lazy(() => import('./pages/NewsPage').then((m) => ({ default: m.NewsPage })));
const RecruitmentPage = lazy(() =>
  import('./pages/RecruitmentPage').then((m) => ({ default: m.RecruitmentPage }))
);
const CookiesPage = lazy(() =>
  import('./pages/UtilityPages').then((m) => ({ default: m.CookiesPage }))
);
const NotFoundPage = lazy(() =>
  import('./pages/UtilityPages').then((m) => ({ default: m.NotFoundPage }))
);
const PrivacyPage = lazy(() =>
  import('./pages/UtilityPages').then((m) => ({ default: m.PrivacyPage }))
);
const ThankYouCandidatePage = lazy(() =>
  import('./pages/UtilityPages').then((m) => ({ default: m.ThankYouCandidatePage }))
);
const ThankYouPage = lazy(() =>
  import('./pages/UtilityPages').then((m) => ({ default: m.ThankYouPage }))
);
const AdminPage = lazy(() =>
  import('./pages/admin/AdminPage').then((m) => ({ default: m.AdminPage }))
);

function RouteLoadingFallback() {
  return (
    <div
      role="status"
      aria-live="polite"
      className="min-h-[50vh] flex items-center justify-center bg-white text-neutral-500 text-xs font-semibold tracking-wide"
    >
      Carregando...
    </div>
  );
}

function ScrollToTop() {
  const { pathname, hash } = useLocation();
  useEffect(() => {
    if (hash) {
      const target = document.getElementById(hash.slice(1));
      if (target) {
        target.scrollIntoView({ behavior: 'smooth' });
        return;
      }
    }
    window.scrollTo({ top: 0 });
  }, [pathname, hash]);
  return null;
}

export default function App() {
  return (
    <ErrorBoundary>
      <PortalProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Suspense fallback={<RouteLoadingFallback />}>
            <Routes>
              {/* Dedicated full-screen corporate admin console */}
              <Route path="/admin" element={<AdminPage />} />

              {/* Public BARUK TIGERS portal routes */}
              <Route
                path="*"
                element={
                  <Layout>
                    <Suspense fallback={<RouteLoadingFallback />}>
                      <Routes>
                        <Route path="/" element={<HomePage />} />
                        <Route path="/sobre" element={<AboutPage />} />
                        <Route path="/empreendimentos" element={<DevelopmentsPage />} />
                        <Route path="/empreendimentos/:slug" element={<DevelopmentDetailPage />} />
                        <Route path="/minha-casa-minha-vida" element={<MinhaCasaMinhaVidaPage />} />
                        <Route path="/mercado" element={<NewsPage />} />
                        <Route path="/mercado/:slug" element={<ArticleDetailPage />} />
                        <Route path="/guia-do-comprador" element={<BuyerGuidePage />} />
                        <Route path="/seja-um-tiger" element={<RecruitmentPage />} />
                        <Route path="/contato" element={<ContactPage />} />
                        <Route path="/campanhas/:slug" element={<CampaignLandingPage />} />
                        <Route path="/obrigado" element={<ThankYouPage />} />
                        <Route path="/obrigado-candidato" element={<ThankYouCandidatePage />} />
                        <Route path="/privacidade" element={<PrivacyPage />} />
                        <Route path="/cookies" element={<CookiesPage />} />
                        <Route path="*" element={<NotFoundPage />} />
                      </Routes>
                    </Suspense>
                  </Layout>
                }
              />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </PortalProvider>
    </ErrorBoundary>
  );
}
