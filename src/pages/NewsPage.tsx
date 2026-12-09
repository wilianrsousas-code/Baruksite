import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Search } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { usePortal } from '../context/PortalContext';
import { EDITORIAL_CALENDAR } from '../data/defaults';
import { formatPtBrDate } from '../utils/date';

const PAGE_SIZE = 6;

export function NewsPage() {
  const { articles, categories } = usePortal();
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  const [page, setPage] = useState(1);

  const featuredArticle = useMemo(
    () => articles.find((a) => a.featured) || articles[0],
    [articles]
  );

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return articles.filter((a) => {
      if (selectedCategory && a.categorySlug !== selectedCategory) return false;
      if (q) {
        const hay = `${a.title} ${a.subtitle} ${a.summary} ${a.categoryName} ${(a.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [articles, search, selectedCategory]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <>
      <SeoHead
        title="BARUK NEWS | Mercado Imobiliário"
        description="Central editorial da equipe BARUK TIGERS com artigos sobre mercado imobiliário, Minha Casa Minha Vida, financiamento, FGTS, documentação e carreira."
      />

      <section className="bg-[#101010] text-white py-14 sm:py-20 tiger-stripe-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#FF7900] mb-2">
              BARUK NEWS · CENTRAL EDITORIAL IMOBILIÁRIA
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight">
              Informação verificada para decisões imobiliárias conscientes.
            </h1>
            <p className="text-sm sm:text-base text-white/75 mt-4 max-w-2xl">
              Análises, guias de financiamento, FGTS, programas habitacionais, novidades de
              empreendimentos e carreira no setor imobiliário.
            </p>
          </div>
          <Link
            to="/guia-do-comprador"
            className="inline-flex items-center gap-2 px-5 py-3 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md whitespace-nowrap self-start lg:self-end"
          >
            Acessar Guia do Comprador
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* Featured Story */}
      {featuredArticle && !search && !selectedCategory && (
        <section className="bg-white border-b border-neutral-200 py-12">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
              <Link
                to={`/mercado/${featuredArticle.slug}`}
                className="block lg:col-span-7 aspect-[16/10] rounded-lg overflow-hidden bg-[#1C1C1E] border border-neutral-200"
              >
                <SafeImage
                  src={featuredArticle.coverImageUrl}
                  alt={featuredArticle.title}
                  priority
                  className="w-full h-full object-cover hover:scale-[1.02] transition-transform duration-300"
                />
              </Link>
              <div className="lg:col-span-5 flex flex-col justify-center space-y-4">
                <div className="flex flex-wrap items-center gap-x-2 text-xs text-neutral-500">
                  <span className="font-semibold text-[#FF7900]">Destaque Editorial</span>
                  <span aria-hidden="true">·</span>
                  <span>{featuredArticle.categoryName}</span>
                  <span aria-hidden="true">·</span>
                  <span className="tabular-nums">{formatPtBrDate(featuredArticle.publishedAt)}</span>
                </div>
                <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#101010] leading-tight">
                  <Link
                    to={`/mercado/${featuredArticle.slug}`}
                    className="hover:text-[#FF7900] transition-colors"
                  >
                    {featuredArticle.title}
                  </Link>
                </h2>
                <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
                  {featuredArticle.summary}
                </p>
                <div className="pt-2">
                  <Link
                    to={`/mercado/${featuredArticle.slug}`}
                    className="inline-flex items-center gap-2 text-sm font-bold text-[#101010] hover:text-[#FF7900]"
                  >
                    Ler matéria completa
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </section>
      )}

      {/* Search & Category Filter Bar */}
      <section className="bg-[#F5F5F5] border-b border-neutral-200 py-6">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-4">
          <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
            <div className="relative max-w-md w-full">
              <Search className="w-4 h-4 text-neutral-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setPage(1);
                }}
                placeholder="Pesquisar no BARUK NEWS..."
                className="w-full pl-9 pr-3 py-2.5 text-sm bg-white border border-neutral-300 rounded-md focus:border-[#FF7900] focus:outline-none"
              />
            </div>

            <p className="text-xs text-neutral-600 tabular-nums">
              {filtered.length} {filtered.length === 1 ? 'publicação' : 'publicações'}
            </p>
          </div>

          {/* Interactive Category Filter Buttons */}
          <div className="flex flex-wrap gap-1.5">
            <button
              type="button"
              onClick={() => {
                setSelectedCategory('');
                setPage(1);
              }}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                selectedCategory === ''
                  ? 'bg-[#101010] text-white'
                  : 'bg-white text-neutral-700 border border-neutral-200 hover:border-[#101010]'
              }`}
            >
              Todas as editorias
            </button>
            {categories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat.slug);
                  setPage(1);
                }}
                className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  selectedCategory === cat.slug
                    ? 'bg-[#FF7900] text-white'
                    : 'bg-white text-neutral-700 border border-neutral-200 hover:border-[#101010]'
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Articles Grid + Editorial Calendar */}
      <section className="bg-white py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {paginated.length === 0 ? (
            <div className="border border-neutral-200 rounded-lg p-10 text-center max-w-lg mx-auto">
              <p className="font-display text-base font-bold text-[#101010] mb-2">
                Nenhuma matéria encontrada
              </p>
              <p className="text-sm text-neutral-600 mb-5">
                Não há artigos publicados para esta combinação de busca e categoria.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearch('');
                  setSelectedCategory('');
                  setPage(1);
                }}
                className="px-4 py-2 text-xs font-semibold bg-[#FF7900] text-white rounded-md cursor-pointer"
              >
                Ver todas as publicações
              </button>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                {paginated.map((art) => (
                  <article key={art.id} className="flex flex-col group">
                    <Link
                      to={`/mercado/${art.slug}`}
                      className="block aspect-[4/3] rounded-lg overflow-hidden bg-[#1C1C1E] border border-neutral-200 mb-4"
                    >
                      <SafeImage
                        src={art.coverImageUrl}
                        alt={art.title}
                        fallbackLabel={art.categoryName}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-300"
                      />
                    </Link>
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-neutral-500 mb-2">
                      <span className="font-semibold text-[#FF7900]">{art.categoryName}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">{formatPtBrDate(art.publishedAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span>{art.readingTimeMinutes} min</span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#101010] leading-snug mb-2 group-hover:text-[#FF7900] transition-colors">
                      <Link to={`/mercado/${art.slug}`}>{art.title}</Link>
                    </h3>
                    <p className="text-sm text-neutral-600 leading-relaxed line-clamp-3 mb-4">
                      {art.summary}
                    </p>
                    <Link
                      to={`/mercado/${art.slug}`}
                      className="mt-auto inline-flex items-center gap-1.5 text-xs font-bold text-[#101010] hover:text-[#FF7900]"
                    >
                      Leia mais
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </article>
                ))}
              </div>

              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-12">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
                    <button
                      key={n}
                      type="button"
                      onClick={() => setPage(n)}
                      className={`w-9 h-9 text-xs font-bold rounded-md cursor-pointer ${
                        n === page
                          ? 'bg-[#101010] text-white'
                          : 'border border-neutral-300 text-neutral-700 hover:border-[#101010]'
                      }`}
                    >
                      {n}
                    </button>
                  ))}
                </div>
              )}
            </>
          )}

          {/* Editorial Calendar Overview */}
          <div className="mt-16 pt-12 border-t border-neutral-200">
            <h2 className="font-display text-xl font-extrabold text-[#101010] mb-6">
              Calendário Editorial BARUK NEWS
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {EDITORIAL_CALENDAR.map((item) => (
                <div
                  key={item.day}
                  className="p-4 bg-[#F5F5F5] border border-neutral-200 rounded-lg"
                >
                  <p className="text-xs font-bold text-[#FF7900]">{item.day}</p>
                  <p className="text-sm font-medium text-[#101010] mt-1">{item.focus}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
