import React, { useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, MessageCircle, ShieldCheck, X } from 'lucide-react';
import { usePortal } from '../context/PortalContext';
import { buildWhatsAppHref, isSafeHttpUrl, trackEvent } from '../services/tracking';
import { BrandLogo } from './BrandLogo';

const NAV_ITEMS = [
  { label: 'Início', to: '/' },
  { label: 'Equipe', to: '/sobre' },
  { label: 'Empreendimentos', to: '/empreendimentos' },
  { label: 'BARUK NEWS', to: '/mercado' },
  { label: 'Seja um Tiger', to: '/seja-um-tiger' },
  { label: 'Contato', to: '/contato' },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const {
    siteSettings,
    cookieConsent,
    cookieModalOpen,
    setCookieModalOpen,
    updateCookieConsent,
  } = usePortal();
  const location = useLocation();

  const [prefAnalytics, setPrefAnalytics] = useState(cookieConsent.analytics);
  const [prefMarketing, setPrefMarketing] = useState(cookieConsent.marketing);

  const whatsappHref = buildWhatsAppHref(
    siteSettings.whatsappNumber,
    siteSettings.whatsappDefaultMessage
  );

  const handleWhatsAppClick = () => {
    trackEvent('WhatsAppClick', cookieConsent, {
      contentName: `whatsapp_flutuante_${location.pathname}`,
      contentCategory: 'atendimento',
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FFFFFF] text-[#101010] overflow-x-clip">
      {/* ABNT NBR 17060 / WCAG AA Skip-to-Content Link */}
      <a
        href="#conteudo-principal"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:px-4 focus:py-2.5 focus:rounded-md focus:bg-[#FF7900] focus:text-white focus:text-xs focus:font-bold focus:shadow-lg"
      >
        Pular para o conteúdo principal
      </a>

      {/* Fixed 3-Zone Top Bar Contract */}
      <header className="sticky top-0 z-40 bg-[#101010]/95 backdrop-blur-md border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-6">
          {/* Zone 1: Brand Wordmark */}
          <Link
            to="/"
            aria-label="BARUK TIGERS — Página inicial"
            className="whitespace-nowrap shrink-0 focus-visible:rounded"
          >
            <BrandLogo variant="dark" />
          </Link>

          {/* Zone 2: Clean Single-Line Nav Links (visible on tablet landscape & desktop) */}
          <nav
            aria-label="Navegação principal"
            className="hidden lg:flex items-center gap-5 xl:gap-6 text-[13px] font-medium"
          >
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `whitespace-nowrap shrink-0 py-1 transition-colors border-b-2 ${
                    isActive
                      ? 'text-white border-[#FF7900]'
                      : 'text-white/75 border-transparent hover:text-white hover:border-white/30'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: Single Primary Action + Mobile Trigger */}
          <div className="flex items-center gap-2.5 sm:gap-3 shrink-0">
            <Link
              to="/contato?assunto=comprar"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2.5 text-xs font-semibold text-white bg-[#FF7900] hover:bg-[#FF5100] rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Quero comprar
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-expanded={mobileMenuOpen}
              aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu de navegação'}
              className="lg:hidden inline-flex items-center justify-center w-11 h-11 text-white hover:bg-white/10 rounded-md transition-colors cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile & Tablet Portrait Drawer */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-[#101010] border-t border-white/10 px-4 py-5 space-y-1.5 max-h-[calc(100vh-4rem)] overflow-y-auto">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `block px-3.5 py-3 text-sm font-semibold rounded-md transition-colors ${
                    isActive
                      ? 'bg-[#1C1C1E] text-[#FF7900]'
                      : 'text-white/85 hover:bg-white/5 hover:text-white'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <NavLink
              to="/guia-do-comprador"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3.5 py-3 text-sm font-medium text-white/75 hover:bg-white/5 hover:text-white rounded-md"
            >
              Guia do Comprador & Simulador
            </NavLink>
            <div className="pt-3 border-t border-white/10">
              <Link
                to="/contato?assunto=comprar"
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center justify-center w-full py-3.5 px-4 text-sm font-semibold text-white bg-[#FF7900] hover:bg-[#FF5100] rounded-md transition-colors"
              >
                Quero comprar meu imóvel
              </Link>
            </div>
          </div>
        )}
      </header>

      {/* Main Content */}
      <main id="conteudo-principal" className="flex-1">
        {children}
      </main>

      {/* Footer */}
      <footer className="bg-[#101010] text-white border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
            <div className="space-y-4">
              <BrandLogo variant="dark" />
              <p className="text-sm text-white/70 leading-relaxed">
                {siteSettings.footerText}
              </p>
              <p className="text-xs text-[#FF7900] font-semibold tracking-wide">
                {siteSettings.slogan}
              </p>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold text-white mb-4">Navegação</h3>
              <ul className="space-y-2.5 text-sm text-white/70">
                <li>
                  <Link to="/" className="hover:text-white transition-colors">
                    Início
                  </Link>
                </li>
                <li>
                  <Link to="/sobre" className="hover:text-white transition-colors">
                    Nossa Equipe
                  </Link>
                </li>
                <li>
                  <Link to="/empreendimentos" className="hover:text-white transition-colors">
                    Empreendimentos
                  </Link>
                </li>
                <li>
                  <Link to="/mercado" className="hover:text-white transition-colors">
                    BARUK NEWS
                  </Link>
                </li>
                <li>
                  <Link to="/guia-do-comprador" className="hover:text-white transition-colors">
                    Guia do Comprador
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold text-white mb-4">
                Atendimento & Carreira
              </h3>
              <ul className="space-y-2.5 text-sm text-white/70">
                <li>
                  <Link to="/contato?assunto=comprar" className="hover:text-white transition-colors">
                    Atendimento para compradores
                  </Link>
                </li>
                <li>
                  <Link to="/seja-um-tiger" className="hover:text-[#FF7900] transition-colors">
                    Quero ser corretor (Seja um Tiger)
                  </Link>
                </li>
                {siteSettings.contactEmail && (
                  <li>
                    <a
                      href={`mailto:${siteSettings.contactEmail}`}
                      className="hover:text-white transition-colors"
                    >
                      {siteSettings.contactEmail}
                    </a>
                  </li>
                )}
                <li className="pt-2 flex flex-wrap gap-4 text-xs text-white/60">
                  {siteSettings.instagramUrl && isSafeHttpUrl(siteSettings.instagramUrl) && (
                    <a
                      href={siteSettings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      Instagram
                    </a>
                  )}
                  {siteSettings.facebookUrl && isSafeHttpUrl(siteSettings.facebookUrl) && (
                    <a
                      href={siteSettings.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      Facebook
                    </a>
                  )}
                  {siteSettings.linkedinUrl && isSafeHttpUrl(siteSettings.linkedinUrl) && (
                    <a
                      href={siteSettings.linkedinUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-white transition-colors"
                    >
                      LinkedIn
                    </a>
                  )}
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-display text-sm font-bold text-white mb-4">
                Privacidade & Governança
              </h3>
              <ul className="space-y-2.5 text-sm text-white/70">
                <li>
                  <Link to="/privacidade" className="hover:text-white transition-colors">
                    Política de Privacidade
                  </Link>
                </li>
                <li>
                  <Link to="/cookies" className="hover:text-white transition-colors">
                    Política de Cookies
                  </Link>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => {
                      setPrefAnalytics(cookieConsent.analytics);
                      setPrefMarketing(cookieConsent.marketing);
                      setCookieModalOpen(true);
                    }}
                    className="hover:text-white transition-colors text-left cursor-pointer"
                  >
                    Preferências de Cookies
                  </button>
                </li>
                <li>
                  <Link to="/admin" className="text-white/50 hover:text-white transition-colors">
                    BARUK ADMIN
                  </Link>
                </li>
              </ul>
            </div>
          </div>

          <div className="pt-8 space-y-4 text-xs text-white/60">
            <div className="p-4 rounded-md bg-white/[0.04] border border-white/10 space-y-1.5">
              <p className="font-semibold text-white/90">
                Aviso Institucional & Proteção de Dados (LGPD)
              </p>
              <p className="leading-relaxed">
                {siteSettings.vicDisclaimer ||
                  'Este site pertence exclusivamente à equipe comercial de corretores BARUK TIGERS vinculada à VIC Engenharia, com atendimento via RD Station. Não possui vínculo de imobiliária, construtora ou incorporadora e não exibe credenciamentos nominais ou nomes individuais de corretores.'}
              </p>
            </div>
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 pt-3 border-t border-white/10 text-white/70">
              <p className="font-display font-bold tracking-wide text-white">
                BARUK TIGERS | Foco. Estratégia. Conquista.
              </p>
              <p>
                © {new Date().getFullYear()} BARUK TIGERS — Equipe de corretores vinculada à VIC
                Engenharia (sem vínculo de imobiliária ou credenciamentos nominais).
              </p>
            </div>
          </div>
        </div>
      </footer>

      {/* Compact Floating WhatsApp Button (respects mobile 15% sticky height cap & 44px touch target) */}
      {whatsappHref ? (
        <a
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleWhatsAppClick}
          aria-label="Atendimento via WhatsApp BARUK TIGERS"
          className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-30 inline-flex items-center justify-center gap-2 min-w-[46px] min-h-[46px] px-3.5 sm:px-4 py-3 rounded-full bg-[#101010] border border-[#FF7900] text-white shadow-lg hover:bg-[#FF7900] transition-colors text-xs font-semibold whitespace-nowrap"
        >
          <MessageCircle className="w-5 h-5 sm:w-4 sm:h-4 shrink-0" />
          <span className="hidden sm:inline">WhatsApp</span>
        </a>
      ) : (
        <Link
          to="/contato"
          aria-label="Falar com um corretor BARUK TIGERS"
          className="fixed bottom-4 right-4 sm:bottom-5 sm:right-5 z-30 inline-flex items-center justify-center gap-2 min-w-[46px] min-h-[46px] px-3.5 sm:px-4 py-3 rounded-full bg-[#101010] border border-[#FF7900] text-white shadow-lg hover:bg-[#FF7900] transition-colors text-xs font-semibold whitespace-nowrap"
        >
          <MessageCircle className="w-5 h-5 sm:w-4 sm:h-4 shrink-0" />
          <span className="hidden sm:inline">Atendimento</span>
        </Link>
      )}

      {/* LGPD Cookie Consent Banner (never activates non-essential tracking before explicit opt-in) */}
      {!cookieConsent.decided && !cookieModalOpen && (
        <div
          role="region"
          aria-label="Aviso de privacidade e cookies"
          className="fixed bottom-0 inset-x-0 z-50 bg-[#1C1C1E] text-white border-t border-white/15 shadow-2xl"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div className="flex items-start gap-3 max-w-3xl">
              <ShieldCheck className="w-5 h-5 text-[#FF7900] shrink-0 mt-0.5" />
              <p className="text-xs sm:text-sm text-white/85 leading-relaxed">
                Este portal pertence exclusivamente à equipe comercial de corretores BARUK TIGERS
                (VIC Engenharia), sem vínculo de imobiliária ou credenciamentos nominais. Usamos
                cookies essenciais e, mediante sua autorização, analíticos e de campanhas (RD
                Station, Meta Pixel e GA4). Consulte nossa{' '}
                <Link to="/privacidade" className="underline text-white hover:text-[#FF7900]">
                  Política de Privacidade
                </Link>{' '}
                e{' '}
                <Link to="/cookies" className="underline text-white hover:text-[#FF7900]">
                  Política de Cookies
                </Link>
                .
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => updateCookieConsent(false, false)}
                className="px-3.5 py-2 text-xs font-semibold border border-white/25 text-white hover:bg-white/10 rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                Recusar não essenciais
              </button>
              <button
                type="button"
                onClick={() => {
                  setPrefAnalytics(false);
                  setPrefMarketing(false);
                  setCookieModalOpen(true);
                }}
                className="px-3.5 py-2 text-xs font-semibold text-white/85 hover:text-white underline whitespace-nowrap cursor-pointer"
              >
                Personalizar
              </button>
              <button
                type="button"
                onClick={() => updateCookieConsent(true, true)}
                className="px-4 py-2 text-xs font-semibold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors whitespace-nowrap cursor-pointer"
              >
                Aceitar todos
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Cookie Preferences Modal */}
      {cookieModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="cookie-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
        >
          <div className="bg-white text-[#101010] rounded-lg max-w-lg w-full p-6 border border-neutral-200 shadow-xl space-y-5">
            <div className="flex items-center justify-between">
              <h2 id="cookie-modal-title" className="font-display text-lg font-bold">
                Preferências de Cookies (LGPD)
              </h2>
              <button
                type="button"
                onClick={() => setCookieModalOpen(false)}
                aria-label="Fechar preferências"
                className="p-1.5 text-neutral-500 hover:text-[#101010] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-sm text-neutral-600 leading-relaxed">
              Escolha quais categorias de cookies não essenciais você autoriza. Nenhuma ferramenta
              de rastreamento publicitário ou analítico é ativada sem o seu consentimento.
            </p>

            <div className="space-y-3 divide-y divide-neutral-200">
              <div className="pt-2 flex items-start justify-between gap-4">
                <div>
                  <p className="text-sm font-semibold">Cookies Essenciais</p>
                  <p className="text-xs text-neutral-500">
                    Necessários para segurança, navegação e gravação das suas escolhas.
                  </p>
                </div>
                <span className="text-xs font-semibold text-neutral-600 shrink-0">Sempre ativo</span>
              </div>

              <label className="pt-3 flex items-start justify-between gap-4 cursor-pointer">
                <div>
                  <p className="text-sm font-semibold">Cookies Analíticos (GA4 / GTM)</p>
                  <p className="text-xs text-neutral-500">
                    Ajudam a entender a audiência do portal de forma agregada.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={prefAnalytics}
                  onChange={(e) => setPrefAnalytics(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#FF7900]"
                />
              </label>

              <label className="pt-3 flex items-start justify-between gap-4 cursor-pointer">
                <div>
                  <p className="text-sm font-semibold">Cookies de Marketing (Meta Pixel / RD Station)</p>
                  <p className="text-xs text-neutral-500">
                    Permitem mensurar campanhas publicitárias e atribuir parâmetros UTM.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={prefMarketing}
                  onChange={(e) => setPrefMarketing(e.target.checked)}
                  className="mt-1 h-4 w-4 accent-[#FF7900]"
                />
              </label>
            </div>

            <div className="flex flex-wrap justify-end gap-2 pt-3 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => updateCookieConsent(false, false)}
                className="px-3.5 py-2 text-xs font-semibold border border-neutral-300 text-neutral-700 hover:bg-neutral-100 rounded-md cursor-pointer"
              >
                Recusar não essenciais
              </button>
              <button
                type="button"
                onClick={() => updateCookieConsent(prefAnalytics, prefMarketing)}
                className="px-4 py-2 text-xs font-semibold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md cursor-pointer"
              >
                Salvar preferências
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
