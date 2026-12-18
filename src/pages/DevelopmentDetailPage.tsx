import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  MapPin,
  Maximize2,
  MessageCircle,
  X,
} from 'lucide-react';
import { FinancingSimulator } from '../components/FinancingSimulator';
import { LeadCaptureForm } from '../components/LeadCaptureForm';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { usePortal } from '../context/PortalContext';
import { DEFAULT_DEVELOPMENT_GALLERIES, DEFAULT_PRICE_FALLBACK } from '../data/defaults';
import { fetchDevelopmentImages } from '../services/cms';
import { buildWhatsAppHref, isSafeHttpUrl, trackEvent } from '../services/tracking';
import type { DevelopmentImage } from '../types/baruk';

export function DevelopmentDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { developments, siteSettings, integrationSettings, cookieConsent } = usePortal();
  const [gallery, setGallery] = useState<DevelopmentImage[]>([]);
  const [galleryTab, setGalleryTab] = useState<'all' | 'gallery' | 'floorplan'>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [simulatedMessage, setSimulatedMessage] = useState('');

  const dev = developments.find((d) => d.slug === slug);

  useEffect(() => {
    setGalleryTab('all');
    setLightboxIndex(null);
    if (!dev) {
      setGallery([]);
      return;
    }
    const fallbackGallery = DEFAULT_DEVELOPMENT_GALLERIES[dev.slug] || [];
    if (dev.isDemo) {
      setGallery(fallbackGallery);
      return;
    }
    fetchDevelopmentImages(dev.id)
      .then((items) => setGallery(items.length > 0 ? items : fallbackGallery))
      .catch(() => setGallery(fallbackGallery));
  }, [dev]);

  const filteredGallery = gallery.filter((img) =>
    galleryTab === 'all' ? true : img.kind === galleryTab
  );

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxIndex(null);
      if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredGallery.length
        );
      }
      if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev - 1 + filteredGallery.length) % filteredGallery.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, filteredGallery.length]);

  if (!dev) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <SeoHead
          title="Empreendimento não encontrado"
          description="O empreendimento solicitado não foi localizado no catálogo BARUK TIGERS."
          noIndex
        />
        <h1 className="font-display text-2xl font-extrabold text-[#101010] mb-3">
          Empreendimento não encontrado
        </h1>
        <p className="text-sm text-neutral-600 mb-6">
          O produto procurado pode ter sido arquivado ou atualizado pela equipe.
        </p>
        <Link
          to="/empreendimentos"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#FF7900] text-white rounded-md hover:bg-[#FF5100]"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar ao catálogo
        </Link>
      </div>
    );
  }

  const isSoldOut = dev.commercialStatus === '100% Vendido';
  const related = developments.filter((d) => d.id !== dev.id).slice(0, 3);
  const waHref = buildWhatsAppHref(
    siteSettings.whatsappNumber,
    isSoldOut
      ? `Olá! Vi o ${dev.name} (100% vendido) no portal BARUK TIGERS e gostaria de conhecer opções disponíveis como o Eco Vic Horizonte.`
      : `Olá! Encontrei o empreendimento ${dev.name} pelo portal BARUK TIGERS e gostaria de receber mais informações.`
  );

  const safeMapUrl =
    dev.mapEmbedUrl && /^https:\/\/(www\.)?google\.com\/maps\/embed/i.test(dev.mapEmbedUrl)
      ? dev.mapEmbedUrl
      : '';

  return (
    <>
      <SeoHead
        title={dev.seoTitle || `${dev.name} — Empreendimento`}
        description={dev.seoDescription || dev.summary}
        ogImage={dev.coverImageUrl}
        contentName={dev.name}
        contentCategory="empreendimento"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Residence',
          name: dev.name,
          description: dev.summary,
          address: {
            '@type': 'PostalAddress',
            addressLocality: dev.city,
            streetAddress: dev.neighborhood,
            addressCountry: 'BR',
          },
        }}
      />

      {/* Hero Header */}
      <section className="bg-[#101010] text-white py-10 sm:py-16 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/empreendimentos"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/70 hover:text-[#FF7900] mb-6"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar para empreendimentos
          </Link>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            <div className="lg:col-span-7">
              {(() => {
                const isPortraitCover =
                  dev.coverImageUrl.includes('eco-vic/horizonte/fachada') ||
                  dev.coverImageUrl.includes('gran-vic/vereda/fachada');
                return (
                  <div className="relative aspect-[16/10] rounded-lg overflow-hidden border border-white/10 bg-[#1C1C1E]">
                    {isPortraitCover && (
                      <img
                        src={dev.coverImageUrl}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-45"
                      />
                    )}
                    <SafeImage
                      src={dev.coverImageUrl}
                      alt={dev.name}
                      fallbackLabel={dev.name}
                      priority
                      className={
                        isPortraitCover
                          ? 'relative z-10 w-full h-full object-contain'
                          : 'w-full h-full object-cover'
                      }
                    />
                  </div>
                );
              })()}
            </div>

            <div className="lg:col-span-5 flex flex-col justify-between space-y-6">
              <div className="space-y-3">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-white/70">
                  <span className="font-semibold text-[#FF7900]">{dev.commercialStatus}</span>
                  <span aria-hidden="true">·</span>
                  <span>{dev.builder}</span>
                  {dev.isDemo && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-white/50">Modelo demonstrativo</span>
                    </>
                  )}
                </div>

                <h1 className="font-display text-2xl sm:text-4xl font-black tracking-tight">
                  {dev.name}
                </h1>

                <p className="inline-flex items-center gap-1.5 text-sm text-white/80">
                  <MapPin className="w-4 h-4 text-[#FF7900] shrink-0" />
                  {dev.neighborhood}, {dev.city}
                </p>

                <p className="text-sm text-white/75 leading-relaxed pt-2">{dev.summary}</p>
              </div>

              <div className="border-t border-white/15 pt-5 space-y-4">
                <dl className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <dt className="text-white/50">Tipologia</dt>
                    <dd className="font-semibold text-white mt-0.5">{dev.typology}</dd>
                  </div>
                  <div>
                    <dt className="text-white/50">Metragem</dt>
                    <dd className="font-semibold text-white mt-0.5">
                      {dev.areaRange || 'Sob consulta'}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-white/50">Condições comerciais</dt>
                    <dd className="font-semibold text-[#FF7900] mt-0.5">
                      {dev.priceDisplay || DEFAULT_PRICE_FALLBACK}
                    </dd>
                  </div>
                </dl>

                <div className="flex flex-wrap gap-3">
                  {isSoldOut ? (
                    <Link
                      to="/empreendimentos/eco-vic-horizonte"
                      className="flex-1 inline-flex items-center justify-center px-4 py-3 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors whitespace-nowrap"
                    >
                      Ver Eco Vic Horizonte (Disponível)
                    </Link>
                  ) : (
                    <a
                      href="#interesse"
                      className="flex-1 inline-flex items-center justify-center px-4 py-3 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors whitespace-nowrap"
                    >
                      Receber informações
                    </a>
                  )}
                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        trackEvent('WhatsAppClick', cookieConsent, {
                          contentName: dev.slug,
                          contentCategory: 'empreendimento',
                        })
                      }
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-3 text-xs font-bold border border-white/25 hover:border-[#FF7900] text-white rounded-md transition-colors whitespace-nowrap"
                    >
                      <MessageCircle className="w-4 h-4" />
                      WhatsApp
                    </a>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content + Sidebar Lead Form */}
      <section className="bg-white py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-7 space-y-12">
            {/* Institutional Description */}
            <div>
              <h2 className="font-display text-2xl font-extrabold text-[#101010] mb-4">
                Sobre o empreendimento
              </h2>
              <div className="space-y-4 text-sm sm:text-base text-neutral-700 leading-relaxed whitespace-pre-line">
                {dev.description}
              </div>
            </div>

            {/* Construction Progress Link (official VIC page) */}
            {dev.constructionProgressUrl && isSafeHttpUrl(dev.constructionProgressUrl) && (
              <div className="p-5 bg-[#F5F5F5] border border-neutral-200 rounded-lg flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div>
                  <p className="font-display text-base font-bold text-[#101010]">
                    Acompanhar a obra
                  </p>
                  <p className="text-xs text-neutral-500 mt-1 leading-relaxed">
                    Consulte as informações oficiais do empreendimento na página da VIC Engenharia.
                  </p>
                </div>
                <a
                  href={dev.constructionProgressUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-bold bg-[#101010] hover:bg-[#FF7900] text-white rounded-md transition-colors whitespace-nowrap shrink-0"
                >
                  Acompanhar a obra — página oficial do empreendimento (VIC Engenharia)
                  <ExternalLink className="w-4 h-4" />
                </a>
              </div>
            )}

            {/* Official Gallery, Real Photos & Floor Plans */}
            {gallery.length > 0 && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <h2 className="font-display text-2xl font-extrabold text-[#101010]">
                      Imagens Oficiais e Plantas
                    </h2>
                    <p className="text-xs text-neutral-500 mt-0.5">
                      Perspectivas conceituais, fotos reais e plantas oficiais VIC Engenharia. Clique
                      para ampliar.
                    </p>
                  </div>
                  <div className="inline-flex rounded-md border border-neutral-200 bg-[#F5F5F5] p-0.5 text-xs font-semibold">
                    <button
                      type="button"
                      onClick={() => setGalleryTab('all')}
                      className={`px-3 py-1.5 rounded transition-colors cursor-pointer ${
                        galleryTab === 'all'
                          ? 'bg-[#101010] text-white'
                          : 'text-neutral-600 hover:text-[#101010]'
                      }`}
                    >
                      Todas ({gallery.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setGalleryTab('gallery')}
                      className={`px-3 py-1.5 rounded transition-colors cursor-pointer ${
                        galleryTab === 'gallery'
                          ? 'bg-[#101010] text-white'
                          : 'text-neutral-600 hover:text-[#101010]'
                      }`}
                    >
                      Perspectivas e Reais ({gallery.filter((g) => g.kind === 'gallery').length})
                    </button>
                    <button
                      type="button"
                      onClick={() => setGalleryTab('floorplan')}
                      className={`px-3 py-1.5 rounded transition-colors cursor-pointer ${
                        galleryTab === 'floorplan'
                          ? 'bg-[#101010] text-white'
                          : 'text-neutral-600 hover:text-[#101010]'
                      }`}
                    >
                      Plantas ({gallery.filter((g) => g.kind === 'floorplan').length})
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {filteredGallery.map((img, idx) => {
                    const isFloorplan = img.kind === 'floorplan';
                    const isPortraitFacade =
                      img.url.includes('fachada-diurna') || img.url.includes('fachada-noturna');
                    return (
                      <figure
                        key={img.id}
                        className="group border border-neutral-200 hover:border-[#FF7900] rounded-lg overflow-hidden bg-white transition-colors"
                      >
                        <button
                          type="button"
                          onClick={() => setLightboxIndex(idx)}
                          className={`relative block w-full aspect-[4/3] overflow-hidden cursor-pointer ${
                            isFloorplan ? 'bg-neutral-50 p-2' : 'bg-[#1C1C1E]'
                          }`}
                          aria-label={`Ampliar ${img.caption || img.alt}`}
                        >
                          <SafeImage
                            src={img.url}
                            alt={img.alt}
                            className={`w-full h-full transition-transform duration-300 group-hover:scale-[1.03] ${
                              isFloorplan
                                ? 'object-contain'
                                : isPortraitFacade
                                ? 'object-cover object-top'
                                : 'object-cover'
                            }`}
                          />
                          <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 px-2 py-1 text-[11px] font-semibold bg-[#101010]/80 text-white rounded opacity-90 group-hover:bg-[#FF7900] transition-colors">
                            <Maximize2 className="w-3 h-3" />
                            Ampliar
                          </span>
                        </button>
                        {img.caption && (
                          <figcaption className="p-3 text-xs text-neutral-700 font-medium border-t border-neutral-100">
                            {img.caption}
                          </figcaption>
                        )}
                      </figure>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Video Link if provided */}
            {dev.videoUrl && isSafeHttpUrl(dev.videoUrl) && (
              <div>
                <h2 className="font-display text-xl font-extrabold text-[#101010] mb-3">
                  Apresentação em vídeo
                </h2>
                <a
                  href={dev.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-sm font-semibold text-[#FF7900] hover:underline"
                >
                  Assistir vídeo oficial do empreendimento
                </a>
              </div>
            )}

            {/* Highlights, Infrastructure, Leisure, Floorplans */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-8 pt-6 border-t border-neutral-200">
              {dev.highlights && dev.highlights.length > 0 && (
                <div>
                  <h3 className="font-display text-base font-bold text-[#101010] mb-3">
                    Diferenciais
                  </h3>
                  <ul className="space-y-2 text-sm text-neutral-700">
                    {dev.highlights.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#FF7900] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {dev.leisureAreas && dev.leisureAreas.length > 0 && (
                <div>
                  <h3 className="font-display text-base font-bold text-[#101010] mb-3">
                    Áreas de Lazer
                  </h3>
                  <ul className="space-y-2 text-sm text-neutral-700">
                    {dev.leisureAreas.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#FF7900] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {dev.infrastructure && dev.infrastructure.length > 0 && (
                <div>
                  <h3 className="font-display text-base font-bold text-[#101010] mb-3">
                    Infraestrutura
                  </h3>
                  <ul className="space-y-2 text-sm text-neutral-700">
                    {dev.infrastructure.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#FF7900] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {dev.floorPlans && dev.floorPlans.length > 0 && (
                <div>
                  <h3 className="font-display text-base font-bold text-[#101010] mb-3">Plantas</h3>
                  <ul className="space-y-2 text-sm text-neutral-700">
                    {dev.floorPlans.map((item, i) => (
                      <li key={i} className="flex items-start gap-2">
                        <Check className="w-4 h-4 text-[#FF7900] shrink-0 mt-0.5" />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Location & Map */}
            <div className="pt-6 border-t border-neutral-200 space-y-3">
              <h2 className="font-display text-xl font-extrabold text-[#101010]">Localização</h2>
              <p className="text-sm text-neutral-700">
                {dev.neighborhood}, {dev.city}
                {dev.locationNotes ? ` — ${dev.locationNotes}` : ''}
              </p>
              {safeMapUrl ? (
                <div className="rounded-lg overflow-hidden border border-neutral-200 aspect-[16/9]">
                  <iframe
                    src={safeMapUrl}
                    title={`Mapa de localização — ${dev.name}`}
                    className="w-full h-full border-0"
                    loading="lazy"
                    referrerPolicy="no-referrer-when-downgrade"
                  />
                </div>
              ) : (
                <p className="text-xs text-neutral-500">
                  Mapa incorporado disponível assim que configurado pelo administrador no BARUK
                  ADMIN.
                </p>
              )}
            </div>

            {/* Orientative Financing Simulator */}
            <div className="pt-6 border-t border-neutral-200">
              <FinancingSimulator
                defaultPropertyValue={dev.authorizedPrice}
                developmentName={dev.name}
                compact
                onApplyToForm={(summaryText) => {
                  setSimulatedMessage(summaryText);
                  document.getElementById('interesse')?.scrollIntoView({ behavior: 'smooth' });
                }}
              />
            </div>

            {/* Commercial Conditions Notice */}
            <div className="p-5 bg-[#F5F5F5] border border-neutral-200 rounded-lg text-xs text-neutral-600 leading-relaxed">
              <p className="font-semibold text-[#101010] mb-1">
                Condições comerciais e transparência
              </p>
              <p>
                {dev.commercialConditions ||
                  'Consulte as condições comerciais com nossa equipe. Disponibilidade de unidades, tabela de vendas e aprovação de financiamento estão sujeitas a alteração sem aviso prévio e à análise de crédito pela instituição financeira.'}
              </p>
            </div>

          </div>

          {/* Sticky Interest Form (Funil A) */}
          <div id="interesse" className="lg:col-span-5">
            <div className="lg:sticky lg:top-24 bg-[#F5F5F5] border border-neutral-200 rounded-lg p-6 sm:p-8 space-y-5">
              {isSoldOut && (
                <div className="p-4 rounded-md bg-[#101010] text-white text-xs space-y-2">
                  <p className="font-bold text-[#FF7900]">Empreendimento 100% vendido</p>
                  <p className="text-white/80 leading-relaxed">
                    Todas as unidades do {dev.name} já foram comercializadas. Preencha abaixo para
                    conhecer as condições do <strong>Eco Vic Horizonte</strong> ou futuras opções da
                    VIC Engenharia na região.
                  </p>
                </div>
              )}
              <LeadCaptureForm
                funnel="real_estate"
                conversionIdentifier={integrationSettings.rdEventDevelopment}
                developmentName={isSoldOut ? 'Eco Vic Horizonte (via portfólio vendido)' : dev.name}
                campaignTag={`empreendimento_${dev.slug}`}
                initialMessage={simulatedMessage}
                title={
                  isSoldOut
                    ? 'Conheça opções disponíveis na região'
                    : 'Receba o book e condições comerciais'
                }
                subtitle={
                  isSoldOut
                    ? 'Fale com um corretor de vendas da equipe BARUK TIGERS para conhecer o Eco Vic Horizonte e condições vigentes.'
                    : 'Preencha seus dados para conversar com um corretor de vendas da equipe BARUK TIGERS sobre este empreendimento.'
                }
                submitLabel={
                  isSoldOut ? 'Consultar unidades disponíveis' : 'Solicitar informações do imóvel'
                }
              />
            </div>
          </div>
        </div>
      </section>

      {/* Related Developments */}
      {related.length > 0 && (
        <section className="bg-[#F5F5F5] py-14 border-t border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-2xl font-extrabold text-[#101010] mb-8">
              Outros empreendimentos
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/empreendimentos/${item.slug}`}
                  className="bg-white border border-neutral-200 hover:border-[#FF7900] rounded-lg overflow-hidden transition-colors"
                >
                  <div className="relative aspect-[4/3] bg-[#1C1C1E] overflow-hidden">
                    {(item.coverImageUrl.includes('eco-vic/horizonte/fachada') ||
                      item.coverImageUrl.includes('gran-vic/vereda/fachada')) && (
                      <img
                        src={item.coverImageUrl}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-50"
                      />
                    )}
                    <SafeImage
                      src={item.coverImageUrl}
                      alt={item.name}
                      className={`relative z-10 w-full h-full ${
                        item.coverImageUrl.includes('eco-vic/horizonte/fachada') ||
                        item.coverImageUrl.includes('gran-vic/vereda/fachada')
                          ? 'object-contain'
                          : 'object-cover'
                      }`}
                    />
                  </div>
                  <div className="p-5">
                    <p className="text-xs text-[#FF7900] font-semibold">
                      {item.commercialStatus} · {item.city}
                    </p>
                    <h3 className="font-display text-base font-bold text-[#101010] mt-1">
                      {item.name}
                    </h3>
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Fullscreen Lightbox Modal */}
      {lightboxIndex !== null && filteredGallery[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 bg-black/92 flex flex-col items-center justify-center p-4 sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={filteredGallery[lightboxIndex].caption || filteredGallery[lightboxIndex].alt}
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-5xl flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between text-white mb-3 text-xs">
              <span className="font-semibold text-white/80">
                {lightboxIndex + 1} / {filteredGallery.length} ·{' '}
                {filteredGallery[lightboxIndex].caption || filteredGallery[lightboxIndex].alt}
              </span>
              <button
                type="button"
                onClick={() => setLightboxIndex(null)}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-white/10 hover:bg-[#FF7900] text-white font-semibold cursor-pointer"
                aria-label="Fechar visualização"
              >
                <X className="w-4 h-4" />
                Fechar
              </button>
            </div>

            <div className="relative w-full flex items-center justify-center bg-[#141416] border border-white/10 rounded-lg overflow-hidden max-h-[78vh]">
              <img
                src={filteredGallery[lightboxIndex].url}
                alt={filteredGallery[lightboxIndex].alt}
                className="max-h-[76vh] w-auto max-w-full object-contain"
              />

              {filteredGallery.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + filteredGallery.length) % filteredGallery.length
                      )
                    }
                    className="absolute left-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/70 hover:bg-[#FF7900] text-white cursor-pointer"
                    aria-label="Imagem anterior"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % filteredGallery.length)
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 p-2.5 rounded-full bg-black/70 hover:bg-[#FF7900] text-white cursor-pointer"
                    aria-label="Próxima imagem"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
