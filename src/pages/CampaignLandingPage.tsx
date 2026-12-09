import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, ExternalLink, MessageCircle } from 'lucide-react';
import { LeadCaptureForm } from '../components/LeadCaptureForm';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { usePortal } from '../context/PortalContext';
import { BRAND_IMAGES } from '../data/defaults';
import { buildWhatsAppHref, isSafeHttpUrl, trackEvent } from '../services/tracking';

export function CampaignLandingPage() {
  const { slug } = useParams<{ slug: string }>();
  const { campaigns, developments, siteSettings, cookieConsent } = usePortal();

  const campaign = campaigns.find((c) => c.slug === slug);

  if (!campaign) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <SeoHead
          title="Campanha não encontrada"
          description="A página de campanha solicitada não está ativa no momento."
          noIndex
        />
        <h1 className="font-display text-2xl font-extrabold text-[#101010] mb-3">
          Campanha não localizada
        </h1>
        <p className="text-sm text-neutral-600 mb-6">
          Esta campanha pode ter sido encerrada ou atualizada pela equipe BARUK TIGERS.
        </p>
        <Link
          to="/empreendimentos"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#FF7900] text-white rounded-md hover:bg-[#FF5100]"
        >
          <ArrowLeft className="w-4 h-4" />
          Conhecer empreendimentos
        </Link>
      </div>
    );
  }

  const linkedDev = campaign.developmentId
    ? developments.find((d) => d.id === campaign.developmentId)
    : undefined;

  const waHref = buildWhatsAppHref(
    siteSettings.whatsappNumber,
    campaign.whatsappMessage ||
      `Olá! Vim pela campanha ${campaign.name} no portal BARUK TIGERS e gostaria de mais informações.`
  );

  const funnel: 'real_estate' | 'recruitment' | 'contact' =
    campaign.funnelType === 'recruitment'
      ? 'recruitment'
      : campaign.funnelType === 'institutional'
      ? 'contact'
      : 'real_estate';

  return (
    <>
      <SeoHead
        title={campaign.seoTitle || `${campaign.name} | BARUK TIGERS`}
        description={campaign.seoDescription || campaign.subtitle}
        ogImage={campaign.heroImageUrl || BRAND_IMAGES.heroArchitecture}
        contentName={campaign.campaignTag || campaign.slug}
        contentCategory={`campanha_${campaign.templateType}`}
      />

      <section className="relative bg-[#101010] text-white overflow-hidden">
        <div className="absolute inset-0">
          <SafeImage
            src={campaign.heroImageUrl || BRAND_IMAGES.heroArchitecture}
            alt={campaign.title}
            className="w-full h-full object-cover opacity-35"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#101010] via-[#101010]/90 to-[#101010]/65" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            <div className="lg:col-span-6 space-y-6 pt-2">
              <p className="text-xs font-semibold tracking-[0.16em] text-[#FF7900]">
                BARUK TIGERS · CAMPANHA {campaign.isDemo ? '· MODELO DEMONSTRATIVO' : ''}
              </p>
              <h1
                className="font-display font-black tracking-tight leading-[1.08]"
                style={{ fontSize: 'clamp(2rem, 4vw, 3.35rem)' }}
              >
                {campaign.title}
              </h1>
              <p className="text-base text-white/80 leading-relaxed">{campaign.subtitle}</p>

              {campaign.benefits && campaign.benefits.length > 0 && (
                <ul className="space-y-2.5 pt-2">
                  {campaign.benefits.map((b, idx) => (
                    <li key={idx} className="flex items-start gap-2.5 text-sm text-white/90">
                      <Check className="w-4 h-4 text-[#FF7900] shrink-0 mt-0.5" />
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              )}

              <div className="flex flex-wrap gap-3 pt-2">
                {waHref && (
                  <a
                    href={waHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() =>
                      trackEvent('WhatsAppClick', cookieConsent, {
                        contentName: campaign.slug,
                        contentCategory: 'campanha',
                      })
                    }
                    className="inline-flex items-center gap-2 px-5 py-3 text-xs font-bold border border-white/30 hover:border-[#FF7900] text-white rounded-md transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#FF7900]" />
                    Atendimento via WhatsApp
                  </a>
                )}

                {campaign.isExternal && campaign.externalUrl && isSafeHttpUrl(campaign.externalUrl) && (
                  <a
                    href={campaign.externalUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md"
                  >
                    Acessar página oficial da campanha
                    <ExternalLink className="w-4 h-4" />
                  </a>
                )}
              </div>

              {linkedDev && (
                <div className="pt-6 border-t border-white/15">
                  <p className="text-xs text-white/60 mb-1">Empreendimento relacionado</p>
                  <Link
                    to={`/empreendimentos/${linkedDev.slug}`}
                    className="text-sm font-bold text-[#FF7900] hover:underline"
                  >
                    {linkedDev.name} ({linkedDev.city}) →
                  </Link>
                </div>
              )}
            </div>

            <div className="lg:col-span-6 bg-[#1C1C1E] border border-white/15 rounded-lg p-6 sm:p-8">
              <LeadCaptureForm
                funnel={funnel}
                conversionIdentifier={campaign.rdConversionIdentifier}
                developmentName={linkedDev?.name}
                campaignTag={campaign.campaignTag || campaign.slug}
                title={
                  funnel === 'recruitment'
                    ? 'Envie sua manifestação de interesse'
                    : 'Cadastre-se para receber atendimento'
                }
                subtitle="Preencha os dados abaixo. Nossa equipe entrará em contato com transparência."
                darkSurface
              />
            </div>
          </div>
        </div>
      </section>

      {campaign.description && (
        <section className="bg-white py-14">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4 text-sm sm:text-base text-neutral-700 leading-relaxed whitespace-pre-line">
            {campaign.description}
          </div>
        </section>
      )}
    </>
  );
}
