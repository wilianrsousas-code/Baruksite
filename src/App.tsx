import { useEffect } from 'react';
import { BrowserRouter, Route, Routes, useLocation } from 'react-router-dom';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Layout } from './components/Layout';
import { PortalProvider } from './context/PortalContext';
import { AboutPage } from './pages/AboutPage';
import { ArticleDetailPage } from './pages/ArticleDetailPage';
import { BuyerGuidePage } from './pages/BuyerGuidePage';
import { CampaignLandingPage } from './pages/CampaignLandingPage';
import { ContactPage } from './pages/ContactPage';
import { DevelopmentDetailPage } from './pages/DevelopmentDetailPage';
import { DevelopmentsPage } from './pages/DevelopmentsPage';
import { HomePage } from './pages/HomePage';
import { MinhaCasaMinhaVidaPage } from './pages/MinhaCasaMinhaVidaPage';
import { NewsPage } from './pages/NewsPage';
import { RecruitmentPage } from './pages/RecruitmentPage';
import {
  CookiesPage,
  NotFoundPage,
  PrivacyPage,
  ThankYouCandidatePage,
  ThankYouPage,
} from './pages/UtilityPages';
import { AdminPage } from './pages/admin/AdminPage';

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
          <Routes>
            {/* Dedicated full-screen corporate admin console */}
            <Route path="/admin" element={<AdminPage />} />

            {/* Public BARUK TIGERS portal routes */}
            <Route
              path="*"
              element={
                <Layout>
                  <Routes>
                    <Route path="/" element={<HomePage />} />
                    <Route path="/sobre" element={<AboutPage />} />
                    <Route path="/empreendimentos" element={<DevelopmentsPage />} />
                    <Route path="/empreendimentos/:slug" element={<DevelopmentDetailPage />} />
                    <Route path="/mercado" element={<NewsPage />} />
                    <Route path="/mercado/:slug" element={<ArticleDetailPage />} />
                    <Route path="/guia-do-comprador" element={<BuyerGuidePage />} />
                    <Route path="/minha-casa-minha-vida" element={<MinhaCasaMinhaVidaPage />} />
                    <Route path="/seja-um-tiger" element={<RecruitmentPage />} />
                    <Route path="/contato" element={<ContactPage />} />
                    <Route path="/campanhas/:slug" element={<CampaignLandingPage />} />
                    <Route path="/obrigado" element={<ThankYouPage />} />
                    <Route path="/obrigado-candidato" element={<ThankYouCandidatePage />} />
                    <Route path="/privacidade" element={<PrivacyPage />} />
                    <Route path="/cookies" element={<CookiesPage />} />
                    <Route path="*" element={<NotFoundPage />} />
                  </Routes>
                </Layout>
              }
            />
          </Routes>
        </BrowserRouter>
      </PortalProvider>
    </ErrorBoundary>
  );
}
