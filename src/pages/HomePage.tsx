import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Building2, ChevronRight, Compass, Users } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { usePortal } from '../context/PortalContext';
import { BRAND_IMAGES, DEFAULT_PRICE_FALLBACK } from '../data/defaults';

const PILLARS = [
  {
    index: '01.',
    title: 'Foco',
    description:
      'Direcionamos nossa energia, disciplina e propósito para entregar um atendimento consultivo objetivo e transparente.',
  },
  {
    index: '02.',
    title: 'Estratégia',
    description:
      'Transformamos conhecimento, preparação e inteligência comercial em oportunidades concretas.',
  },
  {
    index: '03.',
    title: 'Conquista',
    description:
      'Trabalhamos com dedicação, processo e responsabilidade para alcançar resultados sólidos.',
  },
];

const COMMERCIAL_PATHS = [
  {
    title: 'Quero comprar meu apartamento',
    description:
      'Receba atendimento consultivo de um corretor de vendas para conhecer o Eco Vic Horizonte e condições vigentes.',
    cta: 'Atendimento comprador',
    to: '/contato?assunto=comprar',
    icon: Building2,
  },
  {
    title: 'Conhecer os empreendimentos Eco Vic',
    description: 'Explore o catálogo BARUK IMÓVEIS com lançamentos disponíveis e portfólio entregue.',
    cta: 'Ver empreendimentos',
    to: '/empreendimentos',
    icon: Compass,
  },
  {
    title: 'Simular financiamento e FGTS',
    description: 'Use nosso simulador orientativo e leia o Guia do Comprador para planejar sua entrada.',
    cta: 'Abrir simulador',
    to: '/guia-do-comprador#simulador',
    icon: BookOpen,
  },
  {
    title: 'Quero ser corretor na equipe',
    description:
      'Quer atuar como corretor comissionado junto aos empreendimentos da VIC Engenharia? Venha para o time.',
    cta: 'Seja um Tiger',
    to: '/seja-um-tiger',
    icon: Users,
  },
];

export function HomePage() {
  const { siteSettings, banners, developments, articles } = usePortal();

  const activeBanner = banners[0];
  const activeLaunches = developments.filter((d) => d.commercialStatus !== '100% Vendido');
  const featuredDevelopments = [
    ...activeLaunches.filter((d) => d.featured),
    ...activeLaunches.filter((d) => !d.featured),
    ...developments.filter((d) => d.commercialStatus === '100% Vendido' && d.featured),
  ].slice(0, 3);
  const displayDevelopments =
    featuredDevelopments.length > 0 ? featuredDevelopments : developments.slice(0, 3);
  const recentArticles = articles.slice(0, 3);

  return (
    <>
      <SeoHead
        title={siteSettings.seoDefaultTitle || 'BARUK TIGERS | Foco no propósito. Estratégia na conquista.'}
        description={
          siteSettings.seoDefaultDescription ||
          'Site da equipe comercial de corretores BARUK TIGERS vinculada à VIC Engenharia. Conheça o Eco Vic Horizonte, Baruk News e atendimento consultivo.'
        }
        ogImage={activeBanner?.imageUrl || BRAND_IMAGES.heroTigerSplit}
      />

      {/* Seção 2: Hero Principal — Perfil Cortado do Tigre em Obsidiana */}
      <section className="relative bg-[#080808] text-white overflow-hidden border-b border-white/10">
        <div className="absolute inset-0">
          <SafeImage
            src={activeBanner?.imageUrl || BRAND_IMAGES.heroTigerSplit}
            alt="Olhar focado do tigre em obsidiana — identidade BARUK TIGERS"
            className="w-full h-full object-cover object-right opacity-90"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#080808] via-[#080808]/88 via-50% to-[#080808]/15" />
          <div className="absolute inset-0 tiger-stripe-pattern opacity-70" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-28 lg:py-36">
          <div className="max-w-2xl space-y-6">
            <p className="text-xs sm:text-sm font-semibold tracking-[0.16em] text-[#FF7900]">
              BARUK TIGERS · {siteSettings.slogan}
            </p>

            <h1
              className="font-display font-black tracking-tight text-white leading-[1.06] [text-wrap:balance]"
              style={{ fontSize: 'clamp(2.25rem, 4.4vw, 3.85rem)' }}
            >
              {activeBanner?.title || 'GRANDES CONQUISTAS COMEÇAM COM UMA DECISÃO.'}
            </h1>

            <p className="text-base sm:text-lg text-white/80 leading-relaxed max-w-xl">
              {activeBanner?.subtitle ||
                'Equipe comercial de corretores comissionados dedicada aos empreendimentos da VIC Engenharia — atendimento consultivo para compradores e carreira comercial para quem quer ser Tiger.'}
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-2">
              <Link
                to={activeBanner?.primaryCtaHref || '/empreendimentos'}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-[#FF7900] hover:bg-[#FF5100] rounded-md transition-colors whitespace-nowrap"
              >
                {activeBanner?.primaryCtaLabel || 'QUERO COMPRAR MEU IMÓVEL'}
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                to={activeBanner?.secondaryCtaHref || '/seja-um-tiger'}
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-black/50 border border-white/30 hover:border-[#FF7900] hover:bg-white/10 rounded-md transition-colors whitespace-nowrap"
              >
                {activeBanner?.secondaryCtaLabel || 'QUERO SER CORRETOR'}
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Faixa Aeroporto de Leads — Dois Funis Claros e Separados */}
      <section className="bg-[#101010] text-white border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Link
              to="/empreendimentos"
              className="group p-6 rounded-lg bg-[#1C1C1E] border border-white/10 hover:border-[#FF7900] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#FF7900]">01. Para Compradores</p>
                <h2 className="font-display text-lg font-extrabold text-white">
                  Quero comprar meu apartamento
                </h2>
                <p className="text-xs text-white/70 leading-relaxed">
                  Conheça o Eco Vic Horizonte, simule seu financiamento e fale com um corretor de
                  vendas.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF7900] whitespace-nowrap shrink-0 group-hover:translate-x-0.5 transition-transform">
                Ver imóveis
                <ArrowRight className="w-4 h-4" />
              </span>
            </Link>

            <Link
              to="/seja-um-tiger"
              className="group p-6 rounded-lg bg-[#1C1C1E] border border-white/10 hover:border-[#FF7900] transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="space-y-1">
                <p className="text-xs font-semibold text-[#FF7900]">02. Para Futuros Corretores</p>
                <h2 className="font-display text-lg font-extrabold text-white">
                  Quero ser corretor da equipe BARUK TIGERS
                </h2>
                <p className="text-xs text-white/70 leading-relaxed">
                  Atue como corretor comissionado com método, estrutura digital e funil exclusivo de
                  carreira.
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-white group-hover:text-[#FF7900] whitespace-nowrap shrink-0 group-hover:translate-x-0.5 transition-transform">
                Seja um Tiger
                <ArrowRight className="w-4 h-4" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {/* Seção 3: Identidade Institucional (Foco, Estratégia, Conquista) */}
      <section className="bg-[#FFFFFF] border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#FF7900] mb-2">Identidade Institucional</p>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#101010] tracking-tight">
                Nossa força está na união. Nossa direção está no propósito.
              </h2>
            </div>
            <Link
              to="/sobre"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101010] hover:text-[#FF7900] transition-colors whitespace-nowrap"
            >
              Conheça nossa equipe e manifesto
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 border-t border-neutral-200">
            {PILLARS.map((pillar) => (
              <div
                key={pillar.title}
                className="py-8 md:px-8 first:md:pl-0 last:md:pr-0 border-b md:border-b-0 md:border-r last:border-r-0 border-neutral-200"
              >
                <span className="font-display text-sm font-bold text-[#FF7900] tabular-nums">
                  {pillar.index}
                </span>
                <h3 className="font-display text-2xl font-extrabold text-[#101010] mt-2 mb-3">
                  {pillar.title}
                </h3>
                <p className="text-sm sm:text-[15px] text-neutral-600 leading-relaxed">
                  {pillar.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Seção 4: Empreendimentos em Destaque */}
      <section className="bg-[#F5F5F5] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-semibold text-[#FF7900] mb-2">BARUK IMÓVEIS</p>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#101010] tracking-tight">
                Empreendimentos em destaque
              </h2>
            </div>
            <Link
              to="/empreendimentos"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101010] hover:text-[#FF7900] transition-colors whitespace-nowrap"
            >
              Ver catálogo completo
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayDevelopments.map((dev) => {
              const isSoldOut = dev.commercialStatus === '100% Vendido';
              const isPortraitCover =
                dev.coverImageUrl.includes('eco-vic/horizonte/fachada') ||
                dev.coverImageUrl.includes('gran-vic/vereda/fachada');
              return (
                <article
                  key={dev.id}
                  className="bg-white border border-neutral-200 rounded-lg overflow-hidden flex flex-col hover:border-[#FF7900]/60 transition-colors"
                >
                  <Link
                    to={`/empreendimentos/${dev.slug}`}
                    className="relative block aspect-[4/3] overflow-hidden bg-[#1C1C1E]"
                  >
                    {isPortraitCover && (
                      <img
                        src={dev.coverImageUrl}
                        alt=""
                        aria-hidden="true"
                        className="absolute inset-0 w-full h-full object-cover scale-110 blur-xl opacity-50"
                      />
                    )}
                    <SafeImage
                      src={dev.coverImageUrl}
                      alt={dev.name}
                      fallbackLabel={dev.name}
                      className={`relative z-10 w-full h-full hover:scale-[1.02] transition-transform duration-300 ${
                        isPortraitCover ? 'object-contain' : 'object-cover'
                      } ${isSoldOut ? 'opacity-80 grayscale-[25%]' : ''}`}
                    />
                  </Link>

                  <div className="p-6 flex-1 flex flex-col">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500 mb-2">
                      <span
                        className={`font-semibold ${
                          isSoldOut ? 'text-neutral-700' : 'text-[#FF7900]'
                        }`}
                      >
                        {dev.commercialStatus}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>
                        {dev.city} — {dev.neighborhood}
                      </span>
                      {dev.isDemo && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-neutral-400">Modelo demonstrativo</span>
                        </>
                      )}
                    </div>

                    <h3 className="font-display text-lg font-bold text-[#101010] leading-snug mb-2">
                      <Link
                        to={`/empreendimentos/${dev.slug}`}
                        className="hover:text-[#FF7900] transition-colors"
                      >
                        {dev.name}
                      </Link>
                    </h3>

                    <p className="text-xs font-medium text-neutral-700 mb-3">
                      {dev.typology}
                      {dev.areaRange ? ` · ${dev.areaRange}` : ''}
                    </p>

                    <p className="text-sm text-neutral-600 leading-relaxed line-clamp-2 mb-4">
                      {dev.summary}
                    </p>

                    {dev.highlights && dev.highlights.length > 0 && (
                      <ul className="space-y-1 text-xs text-neutral-600 mb-5">
                        {dev.highlights.slice(0, 2).map((item, idx) => (
                          <li key={idx} className="truncate">
                            — {item}
                          </li>
                        ))}
                      </ul>
                    )}

                    <div className="mt-auto pt-4 border-t border-neutral-200 space-y-3">
                      <p className="text-xs font-semibold text-[#101010]">
                        {dev.priceDisplay || DEFAULT_PRICE_FALLBACK}
                      </p>
                      <div className="grid grid-cols-2 gap-2.5">
                        <Link
                          to={`/empreendimentos/${dev.slug}`}
                          className="inline-flex items-center justify-center px-3 py-2.5 text-xs font-semibold text-[#101010] border border-neutral-300 hover:border-[#101010] rounded-md transition-colors text-center"
                        >
                          Conheça o imóvel
                        </Link>
                        {isSoldOut ? (
                          <Link
                            to="/empreendimentos/eco-vic-horizonte"
                            className="inline-flex items-center justify-center px-3 py-2.5 text-xs font-semibold text-white bg-[#101010] hover:bg-[#FF7900] rounded-md transition-colors text-center"
                          >
                            Ver disponível
                          </Link>
                        ) : (
                          <Link
                            to={`/empreendimentos/${dev.slug}#interesse`}
                            className="inline-flex items-center justify-center px-3 py-2.5 text-xs font-semibold text-white bg-[#FF7900] hover:bg-[#FF5100] rounded-md transition-colors text-center"
                          >
                            Tenho interesse
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Seção 5: BARUK NEWS */}
      <section className="bg-white py-16 sm:py-24 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div>
              <p className="text-xs font-semibold text-[#FF7900] mb-2">BARUK NEWS</p>
              <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#101010] tracking-tight">
                Mercado imobiliário e educação para sua conquista
              </h2>
            </div>
            <div className="flex items-center gap-6">
              <Link
                to="/guia-do-comprador"
                className="text-sm font-semibold text-neutral-600 hover:text-[#FF7900] transition-colors whitespace-nowrap"
              >
                Guia do Comprador
              </Link>
              <Link
                to="/mercado"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#101010] hover:text-[#FF7900] transition-colors whitespace-nowrap"
              >
                Todas as notícias
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {recentArticles.map((article) => (
              <article key={article.id} className="flex flex-col group">
                <Link
                  to={`/mercado/${article.slug}`}
                  className="block aspect-[4/3] rounded-lg overflow-hidden bg-[#1C1C1E] mb-4 border border-neutral-200"
                >
                  <SafeImage
                    src={article.coverImageUrl}
                    alt={article.title}
                    fallbackLabel={article.categoryName}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                  />
                </Link>
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500 mb-2">
                  <span className="font-semibold text-[#FF7900]">{article.categoryName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{article.publishedAt || 'Recente'}</span>
                  <span aria-hidden="true">·</span>
                  <span>{article.readingTimeMinutes} min de leitura</span>
                </div>
                <h3 className="font-display text-lg font-bold text-[#101010] leading-snug mb-2 group-hover:text-[#FF7900] transition-colors">
                  <Link to={`/mercado/${article.slug}`}>{article.title}</Link>
                </h3>
                <p className="text-sm text-neutral-600 leading-relaxed line-clamp-3 mb-4">
                  {article.summary}
                </p>
                <Link
                  to={`/mercado/${article.slug}`}
                  className="mt-auto inline-flex items-center gap-1.5 text-xs font-bold text-[#101010] hover:text-[#FF7900] transition-colors"
                >
                  Leia mais
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Seção 6: Recrutamento (Fundo Escuro + Identidade Tigre) */}
      <section className="relative bg-[#101010] text-white overflow-hidden">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold tracking-[0.16em] text-[#FF7900]">
                RECRUTAMENTO · FUNIL DE TALENTOS
              </p>
              <h2 className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-[1.08]">
                O PRÓXIMO TIGER PODE SER VOCÊ.
              </h2>
              <p className="text-base text-white/80 leading-relaxed max-w-xl">
                Conheça uma equipe que valoriza propósito, desenvolvimento profissional, inteligência
                comercial e trabalho em conjunto.
              </p>
              <div className="pt-2">
                <Link
                  to="/seja-um-tiger"
                  className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold text-white bg-[#FF7900] hover:bg-[#FF5100] rounded-md transition-colors whitespace-nowrap"
                >
                  SEJA UM TIGER VOCÊ TAMBÉM!
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="h-full min-h-[260px] rounded-lg overflow-hidden border border-white/10">
                <SafeImage
                  src={BRAND_IMAGES.recruitmentTiger}
                  alt="Identidade visual BARUK TIGERS"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Seção 7: Atendimento Comercial */}
      <section className="bg-[#F5F5F5] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-[#FF7900] mb-2">Atendimento Comercial</p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#101010] tracking-tight">
              Escolha o melhor caminho para falar com a BARUK TIGERS
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {COMMERCIAL_PATHS.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.title}
                  to={item.to}
                  className="group bg-white border border-neutral-200 hover:border-[#FF7900] rounded-lg p-6 flex flex-col transition-colors"
                >
                  <Icon className="w-6 h-6 text-[#FF7900] mb-4" strokeWidth={1.75} />
                  <h3 className="font-display text-base font-bold text-[#101010] mb-2 group-hover:text-[#FF7900] transition-colors">
                    {item.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed mb-5">
                    {item.description}
                  </p>
                  <span className="mt-auto inline-flex items-center gap-1.5 text-xs font-bold text-[#101010] group-hover:text-[#FF7900]">
                    {item.cta}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>
    </>
  );
}
