import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { RotateCcw, Search } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { usePortal } from '../context/PortalContext';
import { DEFAULT_PRICE_FALLBACK } from '../data/defaults';

export function DevelopmentsPage() {
  const { developments } = usePortal();

  const [search, setSearch] = useState('');
  const [city, setCity] = useState('');
  const [neighborhood, setNeighborhood] = useState('');
  const [typology, setTypology] = useState('');
  const [status, setStatus] = useState('');
  const [maxPrice, setMaxPrice] = useState('');

  const cities = useMemo(
    () => Array.from(new Set(developments.map((d) => d.city).filter(Boolean))).sort(),
    [developments]
  );
  const neighborhoods = useMemo(
    () => Array.from(new Set(developments.map((d) => d.neighborhood).filter(Boolean))).sort(),
    [developments]
  );
  const typologies = useMemo(
    () => Array.from(new Set(developments.map((d) => d.typology).filter(Boolean))).sort(),
    [developments]
  );
  const hasAnyAuthorizedPrice = useMemo(
    () => developments.some((d) => typeof d.authorizedPrice === 'number' && d.authorizedPrice > 0),
    [developments]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return developments.filter((d) => {
      if (q) {
        const hay = `${d.name} ${d.city} ${d.neighborhood} ${d.typology} ${d.builder} ${d.summary}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (city && d.city !== city) return false;
      if (neighborhood && d.neighborhood !== neighborhood) return false;
      if (typology && d.typology !== typology) return false;
      if (status && d.commercialStatus !== status) return false;
      if (maxPrice) {
        const cap = Number(maxPrice);
        if (!d.authorizedPrice || d.authorizedPrice > cap) return false;
      }
      return true;
    });
  }, [developments, search, city, neighborhood, typology, status, maxPrice]);

  const resetFilters = () => {
    setSearch('');
    setCity('');
    setNeighborhood('');
    setTypology('');
    setStatus('');
    setMaxPrice('');
  };

  return (
    <>
      <SeoHead
        title="Empreendimentos | BARUK IMÓVEIS"
        description="Catálogo de empreendimentos imobiliários comercializados pela equipe BARUK TIGERS. Filtre por cidade, bairro, tipologia e estágio."
      />

      <section className="bg-[#101010] text-white py-14 sm:py-20 tiger-stripe-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <p className="text-xs font-semibold tracking-[0.16em] text-[#FF7900] mb-2">
            BARUK IMÓVEIS · CATÁLOGO OFICIAL
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight max-w-3xl">
            Empreendimentos selecionados para sua próxima conquista.
          </h1>
          <p className="text-sm sm:text-base text-white/75 mt-4 max-w-2xl">
            Explore os empreendimentos comercializados pela equipe BARUK TIGERS. Para valores,
            disponibilidade atualizada de unidades e simulações, consulte diretamente nossos
            corretores.
          </p>
        </div>
      </section>

      {/* Filters */}
      <section className="bg-[#F5F5F5] border-b border-neutral-200 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            <div className="sm:col-span-2 md:col-span-3 lg:col-span-2 relative">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Buscar por nome, construtora ou bairro..."
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-neutral-300 rounded-md focus:border-[#FF7900] focus:outline-none"
              />
            </div>

            <select
              value={city}
              onChange={(e) => setCity(e.target.value)}
              aria-label="Filtrar por cidade"
              className="px-3 py-2.5 text-sm bg-white border border-neutral-300 rounded-md focus:border-[#FF7900] focus:outline-none"
            >
              <option value="">Todas as cidades</option>
              {cities.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>

            <select
              value={neighborhood}
              onChange={(e) => setNeighborhood(e.target.value)}
              aria-label="Filtrar por bairro"
              className="px-3 py-2.5 text-sm bg-white border border-neutral-300 rounded-md focus:border-[#FF7900] focus:outline-none"
            >
              <option value="">Todos os bairros</option>
              {neighborhoods.map((b) => (
                <option key={b} value={b}>
                  {b}
                </option>
              ))}
            </select>

            <select
              value={typology}
              onChange={(e) => setTypology(e.target.value)}
              aria-label="Filtrar por tipologia"
              className="px-3 py-2.5 text-sm bg-white border border-neutral-300 rounded-md focus:border-[#FF7900] focus:outline-none"
            >
              <option value="">Todas as tipologias</option>
              {typologies.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>

            <select
              value={status}
              onChange={(e) => setStatus(e.target.value)}
              aria-label="Filtrar por status comercial"
              className="px-3 py-2.5 text-sm bg-white border border-neutral-300 rounded-md focus:border-[#FF7900] focus:outline-none"
            >
              <option value="">Todos os estágios</option>
              <option value="Pré-lançamento">Pré-lançamento</option>
              <option value="Lançamento">Lançamento</option>
              <option value="Em obras">Em obras</option>
              <option value="Pronto para morar">Pronto para morar</option>
              <option value="100% Vendido">100% Vendido</option>
            </select>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 mt-4 text-xs text-neutral-600">
            <span className="tabular-nums">
              {filtered.length}{' '}
              {filtered.length === 1 ? 'empreendimento encontrado' : 'empreendimentos encontrados'}
            </span>

            <div className="flex items-center gap-4">
              {hasAnyAuthorizedPrice && (
                <select
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  aria-label="Faixa de valor autorizado"
                  className="px-2.5 py-1.5 text-xs bg-white border border-neutral-300 rounded-md"
                >
                  <option value="">Qualquer faixa autorizada</option>
                  <option value="250000">Até R$ 250.000</option>
                  <option value="350000">Até R$ 350.000</option>
                  <option value="500000">Até R$ 500.000</option>
                </select>
              )}

              {(search || city || neighborhood || typology || status || maxPrice) && (
                <button
                  type="button"
                  onClick={resetFilters}
                  className="inline-flex items-center gap-1 font-semibold text-[#FF7900] hover:text-[#FF5100] cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5" />
                  Limpar filtros
                </button>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      <section className="bg-white py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {filtered.length === 0 ? (
            <div className="border border-neutral-200 rounded-lg p-12 text-center max-w-xl mx-auto">
              <p className="font-display text-lg font-bold text-[#101010] mb-2">
                Nenhum empreendimento encontrado com esses filtros
              </p>
              <p className="text-sm text-neutral-600 mb-6">
                Tente ajustar sua busca ou converse diretamente com nossa equipe para receber
                recomendações personalizadas.
              </p>
              <div className="flex flex-wrap justify-center gap-3">
                <button
                  type="button"
                  onClick={resetFilters}
                  className="px-4 py-2.5 text-xs font-semibold border border-neutral-300 rounded-md hover:bg-neutral-50 cursor-pointer"
                >
                  Limpar filtros
                </button>
                <Link
                  to="/contato"
                  className="px-4 py-2.5 text-xs font-semibold bg-[#FF7900] text-white rounded-md hover:bg-[#FF5100]"
                >
                  Fale com um corretor
                </Link>
              </div>
            </div>
          ) : (() => {
            const hasActiveFilter = Boolean(
              search || city || neighborhood || typology || status || maxPrice
            );
            const availableDevs = filtered.filter((d) => d.commercialStatus !== '100% Vendido');
            const soldOutDevs = filtered.filter((d) => d.commercialStatus === '100% Vendido');

            const renderCard = (dev: (typeof filtered)[number]) => {
              const isSoldOut = dev.commercialStatus === '100% Vendido';
              const isPortraitCover =
                dev.coverImageUrl.includes('eco-vic/horizonte/fachada') ||
                dev.coverImageUrl.includes('gran-vic/vereda/fachada');
              return (
                <article
                  key={dev.id}
                  className="bg-white border border-neutral-200 rounded-lg overflow-hidden flex flex-col hover:border-[#FF7900]/70 transition-colors"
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
                      <span>{dev.builder}</span>
                      <span aria-hidden="true">·</span>
                      <span>{dev.city}</span>
                      {dev.isDemo && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="text-neutral-400">Demonstrativo</span>
                        </>
                      )}
                    </div>
                    <h2 className="font-display text-lg font-bold text-[#101010] mb-1">
                      <Link
                        to={`/empreendimentos/${dev.slug}`}
                        className="hover:text-[#FF7900] transition-colors"
                      >
                        {dev.name}
                      </Link>
                    </h2>
                    <p className="text-xs text-neutral-600 mb-3">
                      {dev.neighborhood} · {dev.typology}
                      {dev.areaRange ? ` · ${dev.areaRange}` : ''}
                    </p>
                    <p className="text-sm text-neutral-600 leading-relaxed line-clamp-3 mb-5">
                      {dev.summary}
                    </p>
                    <div className="mt-auto pt-4 border-t border-neutral-200 space-y-3">
                      <p className="text-xs font-semibold text-[#101010]">
                        {dev.priceDisplay || DEFAULT_PRICE_FALLBACK}
                      </p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        <Link
                          to={`/empreendimentos/${dev.slug}`}
                          className="inline-flex items-center justify-center px-3 py-2.5 min-h-[42px] text-xs font-semibold border border-neutral-300 text-[#101010] hover:border-[#101010] rounded-md whitespace-nowrap"
                        >
                          Ver detalhes
                        </Link>
                        {isSoldOut ? (
                          <Link
                            to="/empreendimentos/eco-vic-horizonte"
                            className="inline-flex items-center justify-center px-3 py-2.5 min-h-[42px] text-xs font-semibold bg-[#101010] hover:bg-[#FF7900] text-white rounded-md whitespace-nowrap"
                          >
                            Ver disponível
                          </Link>
                        ) : (
                          <Link
                            to={`/empreendimentos/${dev.slug}#interesse`}
                            className="inline-flex items-center justify-center px-3 py-2.5 min-h-[42px] text-xs font-semibold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md whitespace-nowrap"
                          >
                            Tenho interesse
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            };

            if (hasActiveFilter || soldOutDevs.length === 0 || availableDevs.length === 0) {
              return (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {filtered.map(renderCard)}
                </div>
              );
            }

            return (
              <div className="space-y-16">
                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-neutral-200">
                    <div>
                      <p className="text-xs font-semibold tracking-[0.14em] text-[#FF7900]">
                        EM COMERCIALIZAÇÃO
                      </p>
                      <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#101010] mt-1">
                        Lançamentos disponíveis
                      </h2>
                    </div>
                    <p className="text-xs text-neutral-500">
                      Franco da Rocha · Campinas · Vinhedo
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {availableDevs.map(renderCard)}
                  </div>
                </div>

                <div className="space-y-6">
                  <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 pb-4 border-b border-neutral-200">
                    <div>
                      <p className="text-xs font-semibold tracking-[0.14em] text-neutral-500">
                        PORTFÓLIO CONSOLIDADO
                      </p>
                      <h2 className="font-display text-xl sm:text-2xl font-extrabold text-[#101010] mt-1">
                        Empreendimentos 100% vendidos
                      </h2>
                    </div>
                    <p className="text-xs text-neutral-500">
                      Histórico de sucesso da linha Eco Vic
                    </p>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {soldOutDevs.map(renderCard)}
                  </div>
                </div>
              </div>
            );
          })()}

          <p className="mt-12 pt-6 border-t border-neutral-200 text-xs text-neutral-500 leading-relaxed max-w-4xl">
            Aviso comercial: disponibilidade de unidades, condições comerciais, valores autorizados
            e aprovação de financiamento imobiliário estão sujeitos a alteração sem aviso prévio e à
            análise de crédito pela instituição financeira correspondente.
          </p>
        </div>
      </section>
    </>
  );
}
