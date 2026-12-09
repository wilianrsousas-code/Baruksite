import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, ArrowRight, Check, Copy, Share2 } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { TeamShareKit } from '../components/TeamShareKit';
import { usePortal } from '../context/PortalContext';
import { formatPtBrDate } from '../utils/date';

export function ArticleDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { articles } = usePortal();
  const [copied, setCopied] = useState(false);

  const article = articles.find((a) => a.slug === slug);

  if (!article) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center">
        <SeoHead
          title="Artigo não encontrado"
          description="Conteúdo não localizado no BARUK NEWS."
          noIndex
        />
        <h1 className="font-display text-2xl font-extrabold text-[#101010] mb-3">
          Artigo não encontrado
        </h1>
        <p className="text-sm text-neutral-600 mb-6">
          Esta publicação pode ter sido movida ou arquivada pela equipe editorial.
        </p>
        <Link
          to="/mercado"
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#FF7900] text-white rounded-md hover:bg-[#FF5100]"
        >
          <ArrowLeft className="w-4 h-4" />
          Voltar para BARUK NEWS
        </Link>
      </div>
    );
  }

  const related = articles
    .filter((a) => a.id !== article.id)
    .sort((a, b) => Number(b.categorySlug === article.categorySlug) - Number(a.categorySlug === article.categorySlug))
    .slice(0, 3);

  const shareUrl = `${window.location.origin}/mercado/${article.slug}`;
  const waShareUrl = `https://wa.me/?text=${encodeURIComponent(`${article.title} — ${shareUrl}`)}`;

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure
    }
  };

  // Safe structured rendering of markdown-like headings & paragraphs (no dangerouslySetInnerHTML)
  const blocks = article.content
    .split(/\n{2,}/)
    .map((b) => b.trim())
    .filter(Boolean);

  return (
    <>
      <SeoHead
        title={article.seoTitle || `${article.title} | BARUK NEWS`}
        description={article.seoDescription || article.summary}
        ogType="article"
        ogImage={article.coverImageUrl}
        contentName={article.title}
        contentCategory={article.categoryName}
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'Article',
          headline: article.title,
          description: article.summary,
          author: { '@type': 'Person', name: article.authorName },
          publisher: { '@type': 'Organization', name: 'BARUK TIGERS' },
          datePublished: article.publishedAt || undefined,
        }}
      />

      <article className="bg-white">
        <header className="bg-[#101010] text-white py-12 sm:py-16 border-b border-white/10">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-5">
            <Link
              to="/mercado"
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/70 hover:text-[#FF7900]"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Voltar para BARUK NEWS
            </Link>

            <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-white/70">
              <span className="font-semibold text-[#FF7900]">{article.categoryName}</span>
              <span aria-hidden="true">·</span>
              <span className="tabular-nums">{formatPtBrDate(article.publishedAt)}</span>
              <span aria-hidden="true">·</span>
              <span>{article.readingTimeMinutes} min de leitura</span>
              {article.isDemo && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-white/50">Modelo demonstrativo</span>
                </>
              )}
            </div>

            <h1 className="font-display text-2xl sm:text-4xl lg:text-[42px] font-black tracking-tight leading-[1.12]">
              {article.title}
            </h1>

            {article.subtitle && (
              <p className="text-base sm:text-lg text-white/80 leading-relaxed">
                {article.subtitle}
              </p>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/15 text-xs text-white/70">
              <span>Por {article.authorName}</span>
              <div className="flex items-center gap-3">
                <a
                  href={waShareUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 hover:text-[#FF7900] transition-colors"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Compartilhar no WhatsApp
                </a>
                <button
                  type="button"
                  onClick={handleCopyLink}
                  className="inline-flex items-center gap-1.5 hover:text-[#FF7900] transition-colors cursor-pointer"
                >
                  {copied ? <Check className="w-3.5 h-3.5 text-[#FF7900]" /> : <Copy className="w-3.5 h-3.5" />}
                  {copied ? 'Link copiado' : 'Copiar link'}
                </button>
              </div>
            </div>
          </div>
        </header>

        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
          {article.coverImageUrl && (
            <figure>
              <div className="aspect-[16/9] rounded-lg overflow-hidden bg-[#1C1C1E] border border-neutral-200">
                <SafeImage
                  src={article.coverImageUrl}
                  alt={article.title}
                  priority
                  className="w-full h-full object-cover"
                />
              </div>
              {article.coverImageCredit && (
                <figcaption className="text-xs text-neutral-500 mt-2">
                  Crédito da imagem: {article.coverImageCredit}
                </figcaption>
              )}
            </figure>
          )}

          {/* Formatted Prose */}
          <div className="space-y-5 text-base text-neutral-800 leading-[1.75] max-w-[72ch]">
            {blocks.map((block, idx) => {
              if (block.startsWith('## ')) {
                return (
                  <h2
                    key={idx}
                    className="font-display text-xl sm:text-2xl font-extrabold text-[#101010] pt-4"
                  >
                    {block.replace(/^##\s+/, '')}
                  </h2>
                );
              }
              if (block.startsWith('### ')) {
                return (
                  <h3
                    key={idx}
                    className="font-display text-lg font-bold text-[#101010] pt-2"
                  >
                    {block.replace(/^###\s+/, '')}
                  </h3>
                );
              }
              return <p key={idx}>{block}</p>;
            })}
          </div>

          {/* Sources & Tags */}
          {((article.sources && article.sources.length > 0) ||
            (article.tags && article.tags.length > 0)) && (
            <div className="pt-8 border-t border-neutral-200 space-y-4 text-xs text-neutral-600">
              {article.sources && article.sources.length > 0 && (
                <div>
                  <p className="font-bold text-[#101010] mb-1.5">Fontes e referências</p>
                  <ul className="space-y-1 list-disc list-inside">
                    {article.sources.map((src, i) => (
                      <li key={i}>{src}</li>
                    ))}
                  </ul>
                </div>
              )}
              {article.tags && article.tags.length > 0 && (
                <p>
                  <span className="font-bold text-[#101010]">Assuntos: </span>
                  {article.tags.join(' · ')}
                </p>
              )}
            </div>
          )}

          {/* Team UTM Share Kit */}
          <TeamShareKit
            title={article.title}
            summary={article.summary}
            path={`/mercado/${article.slug}`}
            contentType="noticia"
            defaultCampaign={article.slug}
          />

          {/* Contextual Commercial CTA */}
          <div className="bg-[#101010] text-white rounded-lg p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6">
            <div className="space-y-1.5 max-w-xl">
              <p className="text-xs font-semibold text-[#FF7900]">Atendimento Consultivo</p>
              <h2 className="font-display text-xl font-extrabold">
                {article.categorySlug === 'carreira-imobiliaria'
                  ? 'Quer desenvolver sua carreira com a equipe BARUK TIGERS?'
                  : 'Quer tirar dúvidas sobre o seu próximo imóvel?'}
              </h2>
              <p className="text-sm text-white/75">
                {article.categorySlug === 'carreira-imobiliaria'
                  ? 'Conheça nossa cultura comercial e envie sua manifestação de interesse.'
                  : 'Converse com um corretor da BARUK TIGERS e conheça os empreendimentos disponíveis.'}
              </p>
            </div>
            <Link
              to={
                article.categorySlug === 'carreira-imobiliaria'
                  ? '/seja-um-tiger'
                  : '/empreendimentos'
              }
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              {article.categorySlug === 'carreira-imobiliaria'
                ? 'Seja um Tiger'
                : 'Ver empreendimentos'}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </article>

      {/* Related Articles */}
      {related.length > 0 && (
        <section className="bg-[#F5F5F5] py-14 border-t border-neutral-200">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="font-display text-xl font-extrabold text-[#101010] mb-6">
              Leia também no BARUK NEWS
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {related.map((item) => (
                <Link
                  key={item.id}
                  to={`/mercado/${item.slug}`}
                  className="bg-white border border-neutral-200 hover:border-[#FF7900] rounded-lg p-5 transition-colors flex flex-col"
                >
                  <p className="text-xs font-semibold text-[#FF7900]">{item.categoryName}</p>
                  <h3 className="font-display text-base font-bold text-[#101010] mt-1.5 mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-neutral-600 line-clamp-2 mt-auto">{item.summary}</p>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}
    </>
  );
}
