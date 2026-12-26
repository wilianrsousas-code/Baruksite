import { Link } from 'react-router-dom';
import { Mail, MessageCircle, ShieldCheck, Users } from 'lucide-react';
import { LeadCaptureForm } from '../components/LeadCaptureForm';
import { SeoHead } from '../components/SeoHead';
import { usePortal } from '../context/PortalContext';
import { buildWhatsAppHref, isSafeHttpUrl, trackEvent } from '../services/tracking';

export function ContactPage() {
  const { siteSettings, integrationSettings, cookieConsent } = usePortal();

  const waHref = buildWhatsAppHref(
    siteSettings.whatsappNumber,
    siteSettings.whatsappDefaultMessage
  );

  return (
    <>
      <SeoHead
        title="Contato e Atendimento"
        description="Converse com um corretor da equipe BARUK TIGERS, tire dúvidas sobre empreendimentos ou envie sua solicitação."
      />

      <section className="bg-[#101010] text-white py-14 sm:py-20 tiger-stripe-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#FF7900] mb-2">
              ATENDIMENTO PARA COMPRADORES
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight">
              Fale com um corretor de vendas BARUK TIGERS.
            </h1>
            <p className="text-sm sm:text-base text-white/75 mt-4 leading-relaxed">
              Este canal é dedicado a quem quer comprar um apartamento, conhecer o Eco Vic
              Horizonte, simular financiamento ou agendar uma visita. Quer trabalhar como corretor?{' '}
              <Link to="/seja-um-tiger" className="text-[#FF7900] font-semibold hover:underline">
                Acesse o funil Seja um Tiger →
              </Link>
            </p>
          </div>
        </div>
      </section>

      <section className="bg-white py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-5 space-y-6">
            <div className="p-6 bg-[#F5F5F5] border border-neutral-200 rounded-lg space-y-3">
              <MessageCircle className="w-6 h-6 text-[#FF7900]" />
              <h2 className="font-display text-lg font-bold text-[#101010]">
                Atendimento via WhatsApp
              </h2>
              {waHref ? (
                <>
                  <p className="text-sm text-neutral-600">
                    Converse diretamente com nossa central de atendimento autorizada.
                  </p>
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent('WhatsAppClick', cookieConsent, {
                        contentName: 'pagina_contato',
                        contentCategory: 'contato',
                      })
                    }
                    className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold bg-[#101010] hover:bg-[#FF7900] text-white rounded-md transition-colors"
                  >
                    Iniciar conversa no WhatsApp
                  </a>
                </>
              ) : (
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Número oficial de WhatsApp ainda não configurado no BARUK ADMIN. Utilize o
                  formulário ao lado ou cadastre o número em <strong>BARUK ADMIN → Configurações</strong>.
                </p>
              )}
            </div>

            {(isSafeHttpUrl(siteSettings.instagramUrl) || isSafeHttpUrl(siteSettings.facebookUrl)) && (
              <div className="p-6 bg-[#F5F5F5] border border-neutral-200 rounded-lg space-y-3">
                <h2 className="font-display text-base font-bold text-[#101010]">
                  Redes Sociais Oficiais
                </h2>
                <p className="text-xs text-neutral-600 leading-relaxed">
                  Acompanhe novidades, lançamentos e bastidores da equipe BARUK TIGERS.
                </p>
                <div className="flex flex-wrap gap-2.5 pt-1">
                  {siteSettings.instagramUrl && isSafeHttpUrl(siteSettings.instagramUrl) && (
                    <a
                      href={siteSettings.instagramUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Seguir Instagram oficial @equipebaruk"
                      className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-xs font-bold bg-[#101010] hover:bg-[#FF7900] text-white rounded-md transition-colors whitespace-nowrap"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        aria-hidden="true"
                        className="w-4 h-4 shrink-0"
                      >
                        <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
                        <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                        <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
                      </svg>
                      Instagram (@equipebaruk)
                    </a>
                  )}
                  {siteSettings.facebookUrl && isSafeHttpUrl(siteSettings.facebookUrl) && (
                    <a
                      href={siteSettings.facebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label="Acessar perfil oficial no Facebook BARUK TIGERS"
                      className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[42px] text-xs font-bold bg-[#101010] hover:bg-[#FF7900] text-white rounded-md transition-colors whitespace-nowrap"
                    >
                      <svg
                        viewBox="0 0 24 24"
                        fill="currentColor"
                        aria-hidden="true"
                        className="w-4 h-4 shrink-0"
                      >
                        <path d="M14 13.5h2.5l1-4H14v-2c0-1.03 0-2 2-2h1.5V2.14c-.326-.043-1.557-.14-2.857-.14C11.928 2 10 3.657 10 6.7v2.8H7v4h3V22h4v-8.5z" />
                      </svg>
                      Facebook
                    </a>
                  )}
                </div>
              </div>
            )}

            {siteSettings.contactEmail && (
              <div className="p-6 bg-[#F5F5F5] border border-neutral-200 rounded-lg space-y-2">
                <Mail className="w-5 h-5 text-[#FF7900]" />
                <h2 className="font-display text-base font-bold text-[#101010]">E-mail oficial</h2>
                <a
                  href={`mailto:${siteSettings.contactEmail}`}
                  className="text-sm font-medium text-neutral-700 hover:text-[#FF7900]"
                >
                  {siteSettings.contactEmail}
                </a>
              </div>
            )}

            <div className="p-6 bg-[#101010] text-white rounded-lg space-y-3">
              <Users className="w-5 h-5 text-[#FF7900]" />
              <h2 className="font-display text-base font-bold">
                Quer ser corretor na equipe BARUK TIGERS?
              </h2>
              <p className="text-xs text-white/75 leading-relaxed">
                Se o seu interesse é atuar como corretor comissionado junto aos empreendimentos da
                VIC Engenharia, utilize nosso funil exclusivo de carreira (separado do atendimento a
                compradores).
              </p>
              <Link
                to="/seja-um-tiger"
                className="inline-flex text-xs font-bold text-[#FF7900] hover:underline"
              >
                Quero ser corretor — Acessar Seja um Tiger →
              </Link>
            </div>

            <p className="text-xs text-neutral-600 leading-relaxed">
              <span className="inline-flex items-center gap-1.5 font-semibold text-[#101010]">
                <ShieldCheck className="w-4 h-4 text-[#FF7900]" />
                Privacidade (LGPD)
              </span>{' '}
              Para solicitações sobre seus dados pessoais, use o formulário indicando
              “Solicitação LGPD” ou consulte nossa{' '}
              <Link to="/privacidade" className="underline hover:text-[#FF7900]">
                Política de Privacidade
              </Link>
              .
            </p>
          </div>

          <div className="lg:col-span-7 bg-[#F5F5F5] border border-neutral-200 rounded-lg p-6 sm:p-8">
            <LeadCaptureForm
              funnel="contact"
              conversionIdentifier={integrationSettings.rdEventContact}
              campaignTag="contato_comprador"
              title="Atendimento para compra de imóvel"
              subtitle="Preencha os campos abaixo e um corretor de vendas da equipe retornará o contato."
              submitLabel="Solicitar atendimento para compra"
            />
          </div>
        </div>
      </section>
    </>
  );
}
