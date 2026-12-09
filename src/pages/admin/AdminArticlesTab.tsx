import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Copy,
  Download,
  Edit2,
  ExternalLink,
  FileCode2,
  Inbox,
  Loader2,
  Plus,
  Send,
  Trash2,
} from 'lucide-react';
import { usePortal } from '../../context/PortalContext';
import { BRAND_IMAGES, DEFAULT_CATEGORIES, EDITORIAL_CALENDAR } from '../../data/defaults';
import { deleteDocumentById, saveArticle, saveBuyerGuide, slugify } from '../../services/cms';
import { dismissSolInboxItem, sendSolTestSubmission } from '../../services/sol';
import {
  buildSolRevisionJson,
  buildSolRevisionMarkdown,
  triggerTextDownload,
} from '../../services/solExport';
import type {
  Article,
  ArticleWorkflowStatus,
  BuyerGuideItem,
  ServerIntegrationStatus,
  SolInboxArticle,
  StaffRole,
} from '../../types/baruk';

interface Props {
  role: StaffRole;
  articles: Article[];
  solInbox: SolInboxArticle[];
  serverStatus: ServerIntegrationStatus;
  buyerGuides: BuyerGuideItem[];
  onReload: () => Promise<void>;
}

const getTodayIso = () => new Date().toISOString().split('T')[0];

const EMPTY_ARTICLE = {
  id: '',
  title: '',
  subtitle: '',
  slug: '',
  authorName: 'Redação BARUK TIGERS',
  categorySlug: 'mercado-imobiliario',
  categoryName: 'Mercado Imobiliário',
  coverImageUrl: BRAND_IMAGES.newsBlueprint as string,
  coverImageCredit: '',
  summary: '',
  content: '',
  sourcesText: '',
  tagsText: '',
  featured: false,
  editorialSource: 'human' as 'human' | 'ai_assisted_sol',
  status: 'draft' as ArticleWorkflowStatus,
  publishedAt: getTodayIso(),
  isDemo: false,
  seoTitle: '',
  seoDescription: '',
};

const EMPTY_GUIDE = {
  id: '',
  title: '',
  slug: '',
  topic: 'Financiamento',
  summary: '',
  content: '',
  order: 1,
  published: false,
  isDemo: false,
};

const WEEKDAY_DEFAULTS: Array<{
  label: string;
  shortLabel: string;
  focus: string;
  categorySlug: string;
}> = [
  {
    label: EDITORIAL_CALENDAR[0]?.day || 'Segunda-feira',
    shortLabel: 'Seg',
    focus: EDITORIAL_CALENDAR[0]?.focus || 'Notícias do mercado imobiliário',
    categorySlug: 'mercado-imobiliario',
  },
  {
    label: EDITORIAL_CALENDAR[1]?.day || 'Terça-feira',
    shortLabel: 'Ter',
    focus: EDITORIAL_CALENDAR[1]?.focus || 'Empreendimento em destaque',
    categorySlug: 'empreendimentos',
  },
  {
    label: EDITORIAL_CALENDAR[2]?.day || 'Quarta-feira',
    shortLabel: 'Qua',
    focus: EDITORIAL_CALENDAR[2]?.focus || 'Educação imobiliária e financiamento',
    categorySlug: 'financiamento-habitacional',
  },
  {
    label: EDITORIAL_CALENDAR[3]?.day || 'Quinta-feira',
    shortLabel: 'Qui',
    focus: EDITORIAL_CALENDAR[3]?.focus || 'Carreira e oportunidades',
    categorySlug: 'carreira-imobiliaria',
  },
  {
    label: EDITORIAL_CALENDAR[4]?.day || 'Sexta-feira',
    shortLabel: 'Sex',
    focus: EDITORIAL_CALENDAR[4]?.focus || 'Bastidores e notícias da equipe',
    categorySlug: 'noticias-baruk-tigers',
  },
  {
    label: 'Sábado',
    shortLabel: 'Sáb',
    focus: 'Plantão comercial e guia prático',
    categorySlug: 'minha-casa-minha-vida',
  },
  {
    label: 'Domingo',
    shortLabel: 'Dom',
    focus: 'Resumo semanal e planejamento',
    categorySlug: 'economia-e-habitacao',
  },
];

function getWeekDays(weekOffset: number): Array<{ iso: string; displayDate: string; dayIdx: number }> {
  const now = new Date();
  const currentDay = now.getDay(); // 0 = Sun, 1 = Mon ...
  const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
  const monday = new Date(now.getFullYear(), now.getMonth(), now.getDate() + diffToMonday + weekOffset * 7);

  return Array.from({ length: 7 }, (_, idx) => {
    const d = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + idx);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return {
      iso: `${yyyy}-${mm}-${dd}`,
      displayDate: `${dd}/${mm}`,
      dayIdx: idx,
    };
  });
}

export function AdminArticlesTab({
  role,
  articles,
  solInbox,
  serverStatus,
  buyerGuides,
  onReload,
}: Props) {
  const [subTab, setSubTab] = useState<'news' | 'sol' | 'calendar' | 'guides'>('news');
  const [editingArticle, setEditingArticle] = useState(false);
  const [editingGuide, setEditingGuide] = useState(false);
  const [pendingSolId, setPendingSolId] = useState<string | null>(null);
  const [artForm, setArtForm] = useState(EMPTY_ARTICLE);
  const [guideForm, setGuideForm] = useState(EMPTY_GUIDE);
  const [saving, setSaving] = useState(false);
  const [busyActionId, setBusyActionId] = useState<string | null>(null);
  const [message, setMessage] = useState('');
  const [weekOffset, setWeekOffset] = useState(0);
  const {
    siteSettings,
    developments: portalDevelopments,
    articles: portalArticles,
    buyerGuides: portalGuides,
  } = usePortal();
  const [copiedField, setCopiedField] = useState<'url' | 'payload' | 'sol-pack' | null>(null);

  const canApproveOrPublish = role === 'admin' || role === 'gestor';
  const todayIso = getTodayIso();

  const weekDays = useMemo(() => getWeekDays(weekOffset), [weekOffset]);

  const portalOrigin =
    typeof window !== 'undefined' ? window.location.origin : 'https://baruktigers.com.br';
  const webhookEndpoint = `${portalOrigin}/api/sol/articles`;

  const examplePayload = useMemo(
    () =>
      JSON.stringify(
        {
          title: 'Novas condições do financiamento habitacional para o primeiro imóvel',
          subtitle: 'Resumo semanal preparado pela Sol para revisão da equipe BARUK TIGERS.',
          categorySlug: 'financiamento-habitacional',
          summary:
            'Panorama das regras de entrada, uso do FGTS e planejamento financeiro para compradores.',
          content:
            '## Cenário atual do crédito\n\nTexto estruturado enviado automaticamente pela Sol para revisão no BARUK ADMIN.\n\n## O que observar antes de simular\n\nAvalie renda comprovada, saldo de FGTS e documentação.',
          sources: ['Caixa Econômica Federal', 'Banco Central do Brasil'],
          tags: ['financiamento', 'primeiro imóvel', 'FGTS'],
          scheduledDate: todayIso,
        },
        null,
        2
      ),
    [todayIso]
  );

  const getSolExportInput = () => ({
    siteSettings,
    developments: portalDevelopments,
    articles: articles.length > 0 ? articles : portalArticles,
    buyerGuides: buyerGuides.length > 0 ? buyerGuides : portalGuides,
    portalOrigin,
  });

  const handleDownloadSolMarkdown = () => {
    const md = buildSolRevisionMarkdown(getSolExportInput());
    triggerTextDownload(
      `baruk-tigers-pacote-revisao-sol-${todayIso}.md`,
      md,
      'text/markdown;charset=utf-8'
    );
    setMessage('Pacote de revisão (.md) baixado! Envie o arquivo para a Sol revisar o portal.');
  };

  const handleDownloadSolJson = () => {
    const json = buildSolRevisionJson(getSolExportInput());
    triggerTextDownload(
      `baruk-tigers-conteudo-sol-${todayIso}.json`,
      json,
      'application/json;charset=utf-8'
    );
    setMessage('Exportação estruturada (.json) baixada para a Sol.');
  };

  const handleCopy = async (kind: 'url' | 'payload' | 'sol-pack', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(kind);
      setTimeout(() => setCopiedField(null), 2200);
    } catch {
      // Ignore clipboard failure
    }
  };

  const openEditArticle = (art: Article) => {
    setPendingSolId(null);
    setArtForm({
      id: art.id,
      title: art.title,
      subtitle: art.subtitle || '',
      slug: art.slug,
      authorName: art.authorName,
      categorySlug: art.categorySlug,
      categoryName: art.categoryName,
      coverImageUrl: art.coverImageUrl || '',
      coverImageCredit: art.coverImageCredit || '',
      summary: art.summary,
      content: art.content,
      sourcesText: (art.sources || []).join('\n'),
      tagsText: (art.tags || []).join(', '),
      featured: art.featured,
      editorialSource: art.editorialSource || 'human',
      status: art.status,
      publishedAt: art.publishedAt || todayIso,
      isDemo: art.isDemo,
      seoTitle: art.seoTitle || '',
      seoDescription: art.seoDescription || '',
    });
    setSubTab('news');
    setEditingArticle(true);
    setMessage('');
  };

  const openSolItemInEditor = (item: SolInboxArticle) => {
    setPendingSolId(item.id);
    setArtForm({
      id: '',
      title: item.title,
      subtitle: item.subtitle || '',
      slug: item.slug || slugify(item.title),
      authorName: item.authorName || 'Sol — Redação Assistida BARUK NEWS',
      categorySlug: item.categorySlug || 'mercado-imobiliario',
      categoryName: item.categoryName || 'Mercado Imobiliário',
      coverImageUrl: item.coverImageUrl || (BRAND_IMAGES.newsBlueprint as string),
      coverImageCredit: item.coverImageCredit || '',
      summary: item.summary,
      content: item.content,
      sourcesText: (item.sources || []).join('\n'),
      tagsText: (item.tags || []).join(', '),
      featured: false,
      editorialSource: 'ai_assisted_sol',
      status: canApproveOrPublish ? 'approved' : 'in_review',
      publishedAt: item.scheduledDate || todayIso,
      isDemo: false,
      seoTitle: '',
      seoDescription: '',
    });
    setSubTab('news');
    setEditingArticle(true);
    setMessage(
      'Pauta da Sol carregada no editor. Revise o texto e clique em "Salvar matéria" para gravar no BARUK NEWS.'
    );
  };

  const openNewScheduledArticle = (isoDate: string, categorySlug: string) => {
    const cat = DEFAULT_CATEGORIES.find((c) => c.slug === categorySlug);
    setPendingSolId(null);
    setArtForm({
      ...EMPTY_ARTICLE,
      categorySlug: cat?.slug || 'mercado-imobiliario',
      categoryName: cat?.name || 'Mercado Imobiliário',
      publishedAt: isoDate,
      status: canApproveOrPublish ? 'approved' : 'draft',
    });
    setSubTab('news');
    setEditingArticle(true);
    setMessage('');
  };

  const handleSaveArticle = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const cat = DEFAULT_CATEGORIES.find((c) => c.slug === artForm.categorySlug);
      await saveArticle(role, {
        id: artForm.id || undefined,
        title: artForm.title,
        subtitle: artForm.subtitle,
        slug: artForm.slug || slugify(artForm.title),
        authorName: artForm.authorName,
        categorySlug: artForm.categorySlug,
        categoryName: cat?.name || artForm.categoryName,
        coverImageUrl: artForm.coverImageUrl,
        coverImageCredit: artForm.coverImageCredit,
        summary: artForm.summary,
        content: artForm.content,
        sources: artForm.sourcesText.split('\n').filter((s) => s.trim()),
        tags: artForm.tagsText
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean),
        featured: artForm.featured,
        editorialSource: artForm.editorialSource,
        status: artForm.status,
        publishedAt: artForm.publishedAt,
        isDemo: artForm.isDemo,
        seoTitle: artForm.seoTitle,
        seoDescription: artForm.seoDescription,
      });

      if (pendingSolId) {
        await dismissSolInboxItem(pendingSolId);
        setPendingSolId(null);
      }

      await onReload();
      setEditingArticle(false);
      setMessage(
        artForm.status === 'published' && artForm.publishedAt > todayIso
          ? `Artigo agendado para publicação automática em ${artForm.publishedAt}.`
          : 'Artigo salvo no BARUK NEWS.'
      );
    } catch (err) {
      setMessage(`Erro ao salvar artigo: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPublishArticle = async (art: Article) => {
    if (!canApproveOrPublish) return;
    setBusyActionId(art.id);
    setMessage('');
    try {
      await saveArticle(role, {
        id: art.id,
        title: art.title,
        subtitle: art.subtitle,
        slug: art.slug,
        authorName: art.authorName,
        categorySlug: art.categorySlug,
        categoryName: art.categoryName,
        coverImageUrl: art.coverImageUrl,
        coverImageCredit: art.coverImageCredit,
        summary: art.summary,
        content: art.content,
        sources: art.sources || [],
        tags: art.tags || [],
        featured: art.featured,
        editorialSource: art.editorialSource || 'human',
        status: 'published',
        publishedAt: art.publishedAt || todayIso,
        isDemo: art.isDemo,
        seoTitle: art.seoTitle,
        seoDescription: art.seoDescription,
      });
      await onReload();
      setMessage(`Matéria "${art.title}" aprovada e publicada no BARUK NEWS.`);
    } catch (err) {
      setMessage(`Erro ao publicar: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusyActionId(null);
    }
  };

  const handleApproveAndPublishSolItem = async (item: SolInboxArticle) => {
    if (!canApproveOrPublish) return;
    setBusyActionId(item.id);
    setMessage('');
    try {
      const cat = DEFAULT_CATEGORIES.find((c) => c.slug === item.categorySlug);
      await saveArticle(role, {
        title: item.title,
        subtitle: item.subtitle,
        slug: item.slug || slugify(item.title),
        authorName: item.authorName || 'Sol — Redação Assistida BARUK NEWS',
        categorySlug: cat?.slug || 'mercado-imobiliario',
        categoryName: cat?.name || item.categoryName || 'Mercado Imobiliário',
        coverImageUrl: item.coverImageUrl || (BRAND_IMAGES.newsBlueprint as string),
        coverImageCredit: item.coverImageCredit || '',
        summary: item.summary,
        content: item.content,
        sources: item.sources || [],
        tags: item.tags || [],
        featured: false,
        editorialSource: 'ai_assisted_sol',
        status: 'published',
        publishedAt: item.scheduledDate || todayIso,
        isDemo: false,
      });
      await dismissSolInboxItem(item.id);
      await onReload();
      setMessage(
        item.scheduledDate > todayIso
          ? `Pauta da Sol aprovada e agendada para ${item.scheduledDate}.`
          : `Pauta da Sol "${item.title}" publicada com sucesso no BARUK NEWS.`
      );
    } catch (err) {
      setMessage(`Erro ao aprovar pauta da Sol: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusyActionId(null);
    }
  };

  const handleDismissSolItem = async (item: SolInboxArticle) => {
    setBusyActionId(item.id);
    setMessage('');
    try {
      await dismissSolInboxItem(item.id);
      await onReload();
      setMessage(`Pauta "${item.title}" removida da Fila da Sol.`);
    } catch (err) {
      setMessage(`Erro ao descartar: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusyActionId(null);
    }
  };

  const handleTestSolSubmission = async () => {
    setBusyActionId('sol-test');
    setMessage('');
    try {
      await sendSolTestSubmission(todayIso);
      await onReload();
      setMessage('Pauta de teste enviada pela Sol para a Fila de Aprovação.');
    } catch (err) {
      setMessage(`Erro no teste da Sol: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setBusyActionId(null);
    }
  };

  const handleSaveGuide = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      await saveBuyerGuide(role, {
        id: guideForm.id || undefined,
        title: guideForm.title,
        slug: guideForm.slug || slugify(guideForm.title),
        topic: guideForm.topic,
        summary: guideForm.summary,
        content: guideForm.content,
        order: Number(guideForm.order || 1),
        published: guideForm.published,
        isDemo: guideForm.isDemo,
      });
      await onReload();
      setEditingGuide(false);
      setMessage('Capítulo do Guia do Comprador salvo.');
    } catch (err) {
      setMessage(`Erro ao salvar guia: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSaving(false);
    }
  };

  const statusLabels: Record<ArticleWorkflowStatus, string> = {
    draft: '1. Rascunho',
    in_review: '2. Em revisão',
    approved: '3. Aprovado',
    published: '4. Publicado',
    archived: '5. Arquivado',
  };

  const getArticleBadge = (art: Article) => {
    if (art.status === 'published' && art.publishedAt && art.publishedAt > todayIso) {
      return { label: `Agendado (${art.publishedAt})`, className: 'text-sky-700' };
    }
    if (art.status === 'published') {
      return { label: statusLabels.published, className: 'text-emerald-700' };
    }
    if (art.status === 'in_review') {
      return { label: statusLabels.in_review, className: 'text-[#FF7900]' };
    }
    return { label: statusLabels[art.status], className: 'text-neutral-600' };
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#101010]">
            BARUK NEWS & Guia do Comprador
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Fluxo editorial com integração direta para a Sol, agenda semanal visual e revisão humana
            obrigatória antes da publicação.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-1 p-1 bg-neutral-200 rounded-md self-start">
          <button
            type="button"
            onClick={() => {
              setSubTab('news');
              setEditingArticle(false);
              setEditingGuide(false);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded cursor-pointer ${
              subTab === 'news' ? 'bg-white text-[#101010]' : 'text-neutral-600'
            }`}
          >
            Notícias ({articles.length})
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTab('sol');
              setEditingArticle(false);
              setEditingGuide(false);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded cursor-pointer ${
              subTab === 'sol' ? 'bg-white text-[#101010]' : 'text-neutral-600'
            }`}
          >
            <Inbox className="w-3.5 h-3.5" />
            Fila da Sol
            {solInbox.length > 0 && (
              <span className="px-1.5 py-0.5 text-[10px] font-bold bg-[#FF7900] text-white rounded tabular-nums">
                {solInbox.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTab('calendar');
              setEditingArticle(false);
              setEditingGuide(false);
            }}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded cursor-pointer ${
              subTab === 'calendar' ? 'bg-white text-[#101010]' : 'text-neutral-600'
            }`}
          >
            <Calendar className="w-3.5 h-3.5" />
            Agenda Editorial
          </button>
          <button
            type="button"
            onClick={() => {
              setSubTab('guides');
              setEditingArticle(false);
              setEditingGuide(false);
            }}
            className={`px-3 py-1.5 text-xs font-semibold rounded cursor-pointer ${
              subTab === 'guides' ? 'bg-white text-[#101010]' : 'text-neutral-600'
            }`}
          >
            Guia ({buyerGuides.length})
          </button>
        </div>
      </div>

      {message && (
        <div className="p-3.5 rounded-md bg-neutral-100 border border-neutral-300 text-xs font-semibold text-[#101010]">
          {message}
        </div>
      )}

      {/* ===================================================== */}
      {/* TAB 1: NOTÍCIAS (LISTA + EDITOR) */}
      {/* ===================================================== */}
      {subTab === 'news' &&
        (editingArticle ? (
          <form
            onSubmit={handleSaveArticle}
            className="bg-white border border-neutral-200 rounded-lg p-6 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
              <div>
                <h2 className="font-display text-lg font-bold">
                  {pendingSolId
                    ? 'Revisar pauta enviada pela Sol'
                    : artForm.id
                    ? 'Editar matéria'
                    : 'Nova matéria — BARUK NEWS'}
                </h2>
                {pendingSolId && (
                  <p className="text-xs text-[#FF7900] font-semibold mt-0.5">
                    Ao salvar, esta pauta será registrada no Firestore e removida da Fila da Sol.
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => {
                  setEditingArticle(false);
                  setPendingSolId(null);
                }}
                className="text-xs font-semibold text-neutral-600 cursor-pointer"
              >
                Cancelar
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1">Título *</label>
                <input
                  type="text"
                  required
                  maxLength={180}
                  value={artForm.title}
                  onChange={(e) =>
                    setArtForm({
                      ...artForm,
                      title: e.target.value,
                      slug: artForm.id ? artForm.slug : slugify(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1">Subtítulo</label>
                <input
                  type="text"
                  maxLength={280}
                  value={artForm.subtitle}
                  onChange={(e) => setArtForm({ ...artForm, subtitle: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Slug *</label>
                <input
                  type="text"
                  required
                  maxLength={160}
                  value={artForm.slug}
                  onChange={(e) => setArtForm({ ...artForm, slug: slugify(e.target.value) })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md font-mono"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Categoria editorial *</label>
                <select
                  value={artForm.categorySlug}
                  onChange={(e) => {
                    const found = DEFAULT_CATEGORIES.find((c) => c.slug === e.target.value);
                    setArtForm({
                      ...artForm,
                      categorySlug: e.target.value,
                      categoryName: found?.name || e.target.value,
                    });
                  }}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                >
                  {DEFAULT_CATEGORIES.map((c) => (
                    <option key={c.slug} value={c.slug}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Autor *</label>
                <input
                  type="text"
                  required
                  maxLength={120}
                  value={artForm.authorName}
                  onChange={(e) => setArtForm({ ...artForm, authorName: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Origem editorial</label>
                <select
                  value={artForm.editorialSource}
                  onChange={(e) =>
                    setArtForm({
                      ...artForm,
                      editorialSource: e.target.value as 'human' | 'ai_assisted_sol',
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                >
                  <option value="human">Produção própria da equipe</option>
                  <option value="ai_assisted_sol">
                    Assistido pela Sol / automação externa (revisão obrigatória)
                  </option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">URL da imagem de capa</label>
                <input
                  type="text"
                  maxLength={600}
                  value={artForm.coverImageUrl}
                  onChange={(e) => setArtForm({ ...artForm, coverImageUrl: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">Crédito da imagem</label>
                <input
                  type="text"
                  maxLength={200}
                  value={artForm.coverImageCredit}
                  onChange={(e) => setArtForm({ ...artForm, coverImageCredit: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1">Resumo *</label>
                <textarea
                  rows={2}
                  required
                  maxLength={600}
                  value={artForm.summary}
                  onChange={(e) => setArtForm({ ...artForm, summary: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1">
                  Conteúdo formatado * (use ## para subtítulos e linhas em branco para parágrafos)
                </label>
                <textarea
                  rows={10}
                  required
                  maxLength={30000}
                  value={artForm.content}
                  onChange={(e) => setArtForm({ ...artForm, content: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md font-sans leading-relaxed"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Fontes e referências (uma por linha)
                </label>
                <textarea
                  rows={3}
                  value={artForm.sourcesText}
                  onChange={(e) => setArtForm({ ...artForm, sourcesText: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Tags (separadas por vírgula)
                </label>
                <input
                  type="text"
                  value={artForm.tagsText}
                  onChange={(e) => setArtForm({ ...artForm, tagsText: e.target.value })}
                  placeholder="financiamento, FGTS, mercado imobiliário"
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Estado no fluxo editorial *
                </label>
                <select
                  value={artForm.status}
                  onChange={(e) =>
                    setArtForm({ ...artForm, status: e.target.value as ArticleWorkflowStatus })
                  }
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                >
                  <option value="draft">1. Rascunho</option>
                  <option value="in_review">2. Em revisão</option>
                  {canApproveOrPublish && (
                    <>
                      <option value="approved">3. Aprovado</option>
                      <option value="published">4. Publicado (ou agendado por data)</option>
                      <option value="archived">5. Arquivado</option>
                    </>
                  )}
                </select>
                {!canApproveOrPublish && (
                  <p className="text-[11px] text-neutral-500 mt-1">
                    Seu perfil de Editor envia matérias para revisão. Um Gestor ou Administrador
                    realiza a aprovação final.
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold mb-1">
                  Data de publicação / agendamento
                </label>
                <input
                  type="date"
                  value={artForm.publishedAt}
                  onChange={(e) => setArtForm({ ...artForm, publishedAt: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
                <p className="text-[11px] text-neutral-500 mt-1">
                  Matérias com status "Publicado" e data futura ficam agendadas e entram no ar
                  automaticamente na data escolhida.
                </p>
              </div>

              {canApproveOrPublish && (
                <div className="md:col-span-2 flex flex-wrap gap-6 pt-1">
                  <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={artForm.featured}
                      onChange={(e) => setArtForm({ ...artForm, featured: e.target.checked })}
                      className="accent-[#FF7900]"
                    />
                    Matéria em destaque na capa do BARUK NEWS
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                    <input
                      type="checkbox"
                      checked={artForm.isDemo}
                      onChange={(e) => setArtForm({ ...artForm, isDemo: e.target.checked })}
                      className="accent-[#FF7900]"
                    />
                    Marcar como demonstrativo
                  </label>
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4 border-t border-neutral-200">
              <button
                type="button"
                onClick={() => {
                  setEditingArticle(false);
                  setPendingSolId(null);
                }}
                className="px-4 py-2 text-xs font-semibold border border-neutral-300 rounded-md cursor-pointer"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md cursor-pointer disabled:opacity-50"
              >
                {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                Salvar matéria
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setPendingSolId(null);
                  setArtForm({ ...EMPTY_ARTICLE, publishedAt: getTodayIso() });
                  setEditingArticle(true);
                  setMessage('');
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Nova matéria
              </button>
            </div>

            <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
              {articles.length === 0 ? (
                <p className="p-8 text-center text-xs text-neutral-600">
                  Nenhuma matéria salva no Firestore ainda.
                </p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead className="bg-[#F5F5F5] text-neutral-600 border-b border-neutral-200">
                      <tr>
                        <th className="py-3 px-4 font-semibold">Título</th>
                        <th className="py-3 px-4 font-semibold">Categoria</th>
                        <th className="py-3 px-4 font-semibold">Origem</th>
                        <th className="py-3 px-4 font-semibold">Fluxo</th>
                        <th className="py-3 px-4 font-semibold text-right">Ações</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {articles.map((art) => {
                        const badge = getArticleBadge(art);
                        return (
                          <tr key={art.id} className="hover:bg-neutral-50">
                            <td className="py-3 px-4">
                              <p className="font-bold text-[#101010]">{art.title}</p>
                              <p className="text-neutral-500">
                                {art.authorName} · {art.publishedAt || 'Sem data'}
                              </p>
                            </td>
                            <td className="py-3 px-4 text-neutral-700">{art.categoryName}</td>
                            <td className="py-3 px-4 text-neutral-600">
                              {art.editorialSource === 'ai_assisted_sol'
                                ? 'Assistido (Sol)'
                                : 'Equipe'}
                            </td>
                            <td className="py-3 px-4 font-semibold">
                              <span className={badge.className}>{badge.label}</span>
                            </td>
                            <td className="py-3 px-4 text-right">
                              <div className="inline-flex items-center gap-1.5">
                                {canApproveOrPublish &&
                                  art.status !== 'published' &&
                                  art.status !== 'archived' && (
                                    <button
                                      type="button"
                                      disabled={busyActionId === art.id}
                                      onClick={() => void handleQuickPublishArticle(art)}
                                      className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 text-white rounded cursor-pointer disabled:opacity-50"
                                    >
                                      {busyActionId === art.id ? (
                                        <Loader2 className="w-3 h-3 animate-spin" />
                                      ) : (
                                        <Check className="w-3 h-3" />
                                      )}
                                      Publicar
                                    </button>
                                  )}
                                {art.status === 'published' && (
                                  <a
                                    href={`/mercado/${art.slug}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-1.5 text-neutral-500 hover:text-[#101010]"
                                    title="Abrir matéria publicada"
                                  >
                                    <ExternalLink className="w-3.5 h-3.5" />
                                  </a>
                                )}
                                <button
                                  type="button"
                                  onClick={() => openEditArticle(art)}
                                  className="p-1.5 text-neutral-600 hover:text-[#FF7900] cursor-pointer"
                                  title="Editar matéria"
                                >
                                  <Edit2 className="w-3.5 h-3.5" />
                                </button>
                                {role === 'admin' && (
                                  <button
                                    type="button"
                                    onClick={async () => {
                                      await deleteDocumentById(role, 'articles', art.id, art.title);
                                      await onReload();
                                    }}
                                    className="p-1.5 text-red-600 hover:text-red-800 cursor-pointer"
                                    title="Excluir matéria"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ))}

      {/* ===================================================== */}
      {/* TAB 2: FILA DA SOL (WEBHOOK + APROVAÇÃO EM 1 CLIQUE) */}
      {/* ===================================================== */}
      {subTab === 'sol' && (
        <div className="space-y-6">
          {/* Webhook Configuration & Quick Test Card */}
          <div className="bg-white border border-neutral-200 rounded-lg p-6 space-y-5">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <h2 className="font-display text-lg font-bold text-[#101010]">
                    Integração Direta com a Sol (Webhook Editorial)
                  </h2>
                  {serverStatus.solWebhookConfigured ? (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Ativo no servidor
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-amber-700">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      Pendente de SOL_WEBHOOK_SECRET
                    </span>
                  )}
                </div>
                <p className="text-xs text-neutral-600 max-w-2xl leading-relaxed">
                  Configure a agenda diária da Sol para disparar um <code>POST</code> autenticado
                  para o endpoint abaixo com o cabeçalho <code>X-Sol-Api-Key</code>. Os textos caem
                  aqui na Fila de Aprovação e nunca vão ao ar sem revisão ou aprovação da equipe.
                </p>
              </div>

              <button
                type="button"
                disabled={busyActionId === 'sol-test'}
                onClick={() => void handleTestSolSubmission()}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold bg-[#101010] hover:bg-[#FF7900] text-white rounded-md transition-colors cursor-pointer shrink-0 disabled:opacity-50"
              >
                {busyActionId === 'sol-test' ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Send className="w-3.5 h-3.5" />
                )}
                Gerar pauta de teste da Sol
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-4 bg-[#F5F5F5] border border-neutral-200 rounded-md space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-neutral-700">
                    Endpoint POST (Autenticado via X-Sol-Api-Key)
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopy('url', webhookEndpoint)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF7900] cursor-pointer"
                  >
                    {copiedField === 'url' ? (
                      <>
                        <Check className="w-3 h-3" /> Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> Copiar URL
                      </>
                    )}
                  </button>
                </div>
                <p className="text-xs font-mono text-[#101010] break-all bg-white p-2.5 rounded border border-neutral-200">
                  {webhookEndpoint}
                </p>
                <p className="text-[11px] text-neutral-600 leading-relaxed">
                  Defina a variável secreta <code>SOL_WEBHOOK_SECRET</code> no painel de Secrets do
                  servidor e informe o mesmo valor no cabeçalho <code>X-Sol-Api-Key</code> da
                  automação da Sol.
                </p>
              </div>

              <div className="p-4 bg-[#F5F5F5] border border-neutral-200 rounded-md space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-bold text-neutral-700">
                    Exemplo de Payload JSON para a Sol
                  </span>
                  <button
                    type="button"
                    onClick={() => void handleCopy('payload', examplePayload)}
                    className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF7900] cursor-pointer"
                  >
                    {copiedField === 'payload' ? (
                      <>
                        <Check className="w-3 h-3" /> Copiado
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" /> Copiar JSON
                      </>
                    )}
                  </button>
                </div>
                <pre className="text-[11px] font-mono text-neutral-800 bg-white p-2.5 rounded border border-neutral-200 overflow-x-auto max-h-36">
                  {examplePayload}
                </pre>
              </div>
            </div>

            <div className="pt-4 border-t border-neutral-200 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-bold text-[#101010]">
                  Exportar conteúdo completo do portal para a Sol revisar
                </p>
                <p className="text-[11px] text-neutral-600 max-w-2xl leading-relaxed">
                  Gera um pacote pronto com regras de marca/LGPD, WhatsApp oficial, fichas completas
                  dos empreendimentos Eco Vic, artigos do BARUK NEWS, Guia do Comprador e formato do
                  webhook para você enviar direto para a Sol.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadSolMarkdown}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Baixar pacote (.md)
                </button>
                <button
                  type="button"
                  onClick={handleDownloadSolJson}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-white border border-neutral-300 hover:border-[#101010] text-[#101010] rounded-md cursor-pointer"
                >
                  <FileCode2 className="w-3.5 h-3.5" />
                  Baixar JSON
                </button>
                <button
                  type="button"
                  onClick={() =>
                    void handleCopy('sol-pack', buildSolRevisionMarkdown(getSolExportInput()))
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[#F5F5F5] border border-neutral-300 hover:border-[#FF7900] text-[#101010] rounded-md cursor-pointer"
                >
                  {copiedField === 'sol-pack' ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-700" />
                      Copiado!
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      Copiar para colar na Sol
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Pending Sol Queue */}
          <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
            <div className="px-6 py-4 border-b border-neutral-200 flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#101010]">
                Pautas aguardando aprovação ({solInbox.length})
              </h3>
              <span className="text-xs text-neutral-500">
                Revisão humana obrigatória antes de ir ao ar
              </span>
            </div>

            {solInbox.length === 0 ? (
              <div className="p-10 text-center space-y-2">
                <p className="text-sm font-semibold text-[#101010]">
                  Nenhuma pauta pendente na Fila da Sol
                </p>
                <p className="text-xs text-neutral-500 max-w-md mx-auto">
                  Assim que a Sol enviar uma nova matéria pelo webhook (ou quando você clicar em
                  "Gerar pauta de teste da Sol"), ela aparecerá aqui pronta para revisão ou
                  aprovação em 1 clique.
                </p>
              </div>
            ) : (
              <div className="divide-y divide-neutral-200">
                {solInbox.map((item) => (
                  <div key={item.id} className="p-6 space-y-4 hover:bg-neutral-50/70">
                    <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                      <div className="space-y-1.5 max-w-3xl">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-xs">
                          <span className="font-bold text-[#FF7900]">{item.categoryName}</span>
                          <span className="text-neutral-300">·</span>
                          <span className="inline-flex items-center gap-1 text-neutral-600 font-medium">
                            <Clock className="w-3.5 h-3.5 text-neutral-400" />
                            Previsto para {item.scheduledDate}
                          </span>
                          <span className="text-neutral-300">·</span>
                          <span className="text-neutral-500">Origem: {item.sourceAgent}</span>
                        </div>
                        <h4 className="font-display text-base font-extrabold text-[#101010]">
                          {item.title}
                        </h4>
                        {item.subtitle && (
                          <p className="text-xs font-medium text-neutral-600">{item.subtitle}</p>
                        )}
                        <p className="text-xs text-neutral-700 leading-relaxed pt-1">
                          {item.summary}
                        </p>
                        {item.sources.length > 0 && (
                          <p className="text-[11px] text-neutral-500 pt-1">
                            Fontes citadas: {item.sources.join(' · ')}
                          </p>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2 shrink-0">
                        {canApproveOrPublish && (
                          <button
                            type="button"
                            disabled={busyActionId === item.id}
                            onClick={() => void handleApproveAndPublishSolItem(item)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors cursor-pointer disabled:opacity-50"
                          >
                            {busyActionId === item.id ? (
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            ) : (
                              <Check className="w-3.5 h-3.5" />
                            )}
                            {item.scheduledDate > todayIso
                              ? 'Aprovar e Agendar'
                              : 'Aprovar e Publicar'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openSolItemInEditor(item)}
                          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-neutral-300 bg-white hover:border-[#101010] text-[#101010] rounded-md cursor-pointer"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                          Revisar no Editor
                        </button>
                        <button
                          type="button"
                          disabled={busyActionId === item.id}
                          onClick={() => void handleDismissSolItem(item)}
                          className="inline-flex items-center gap-1 px-3 py-2 text-xs font-semibold text-red-600 hover:bg-red-50 rounded-md cursor-pointer disabled:opacity-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Descartar
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================== */}
      {/* TAB 3: AGENDA EDITORIAL VISUAL (CALENDÁRIO SEMANAL) */}
      {/* ===================================================== */}
      {subTab === 'calendar' && (
        <div className="space-y-5">
          <div className="bg-white border border-neutral-200 rounded-lg p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-lg font-bold text-[#101010]">
                Agenda Editorial Semanal — BARUK NEWS
              </h2>
              <p className="text-xs text-neutral-600 mt-0.5">
                Planeje pautas da equipe e acompanhe entregas da Sol por dia da semana. Matérias
                aprovadas com data futura são publicadas automaticamente no dia definido.
              </p>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w - 1)}
                className="p-2 border border-neutral-300 rounded-md hover:border-[#101010] bg-white cursor-pointer"
                title="Semana anterior"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setWeekOffset(0)}
                className="px-3 py-2 text-xs font-semibold border border-neutral-300 rounded-md hover:border-[#101010] bg-white cursor-pointer"
              >
                Semana atual ({weekDays[0]?.displayDate} – {weekDays[6]?.displayDate})
              </button>
              <button
                type="button"
                onClick={() => setWeekOffset((w) => w + 1)}
                className="p-2 border border-neutral-300 rounded-md hover:border-[#101010] bg-white cursor-pointer"
                title="Próxima semana"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3">
            {weekDays.map((day) => {
              const plan = WEEKDAY_DEFAULTS[day.dayIdx];
              const isToday = day.iso === todayIso;
              const dayArticles = articles.filter((a) => a.publishedAt === day.iso);
              const daySolItems = solInbox.filter((s) => s.scheduledDate === day.iso);

              return (
                <div
                  key={day.iso}
                  className={`bg-white rounded-lg border flex flex-col justify-between p-3.5 min-h-[260px] ${
                    isToday ? 'border-[#FF7900] ring-1 ring-[#FF7900]/30' : 'border-neutral-200'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="pb-2.5 border-b border-neutral-100">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-[#101010]">{plan.shortLabel}</span>
                        <span
                          className={`text-[11px] font-semibold tabular-nums ${
                            isToday ? 'text-[#FF7900]' : 'text-neutral-500'
                          }`}
                        >
                          {day.displayDate}
                          {isToday ? ' · Hoje' : ''}
                        </span>
                      </div>
                      <p className="text-[11px] text-neutral-500 leading-snug mt-1">{plan.focus}</p>
                    </div>

                    <div className="space-y-2">
                      {daySolItems.map((item) => (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() => openSolItemInEditor(item)}
                          className="w-full text-left p-2.5 rounded-md bg-[#FF7900]/10 border border-[#FF7900]/30 hover:border-[#FF7900] transition-colors cursor-pointer"
                        >
                          <span className="block text-[10px] font-bold text-[#FF7900]">
                            Fila da Sol · Revisar
                          </span>
                          <span className="block text-xs font-semibold text-[#101010] line-clamp-2 mt-0.5">
                            {item.title}
                          </span>
                        </button>
                      ))}

                      {dayArticles.map((art) => {
                        const isScheduled =
                          art.status === 'published' && Boolean(art.publishedAt && art.publishedAt > todayIso);
                        return (
                          <button
                            key={art.id}
                            type="button"
                            onClick={() => openEditArticle(art)}
                            className="w-full text-left p-2.5 rounded-md bg-[#F5F5F5] border border-neutral-200 hover:border-[#101010] transition-colors cursor-pointer"
                          >
                            <span
                              className={`block text-[10px] font-bold ${
                                isScheduled
                                  ? 'text-sky-700'
                                  : art.status === 'published'
                                  ? 'text-emerald-700'
                                  : art.status === 'in_review'
                                  ? 'text-[#FF7900]'
                                  : 'text-neutral-500'
                              }`}
                            >
                              {isScheduled
                                ? 'Agendado'
                                : art.status === 'published'
                                ? 'Publicado'
                                : art.status === 'in_review'
                                ? 'Em revisão'
                                : 'Rascunho'}
                            </span>
                            <span className="block text-xs font-semibold text-[#101010] line-clamp-2 mt-0.5">
                              {art.title}
                            </span>
                          </button>
                        );
                      })}

                      {dayArticles.length === 0 && daySolItems.length === 0 && (
                        <p className="text-[11px] text-neutral-400 italic py-2">
                          Sem pauta agendada
                        </p>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => openNewScheduledArticle(day.iso, plan.categorySlug)}
                    className="mt-4 w-full inline-flex items-center justify-center gap-1 py-1.5 px-2 text-[11px] font-semibold text-neutral-700 hover:text-[#FF7900] border border-dashed border-neutral-300 hover:border-[#FF7900] rounded-md transition-colors cursor-pointer"
                  >
                    <Plus className="w-3 h-3" />
                    Agendar pauta
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ===================================================== */}
      {/* TAB 4: GUIA DO COMPRADOR */}
      {/* ===================================================== */}
      {subTab === 'guides' &&
        (editingGuide ? (
          <form
            onSubmit={handleSaveGuide}
            className="bg-white border border-neutral-200 rounded-lg p-6 space-y-4"
          >
            <div className="flex items-center justify-between border-b border-neutral-200 pb-3">
              <h2 className="font-display text-lg font-bold">Capítulo do Guia do Comprador</h2>
              <button
                type="button"
                onClick={() => setEditingGuide(false)}
                className="text-xs font-semibold text-neutral-600 cursor-pointer"
              >
                Cancelar
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold mb-1">Título *</label>
                <input
                  type="text"
                  required
                  maxLength={180}
                  value={guideForm.title}
                  onChange={(e) =>
                    setGuideForm({
                      ...guideForm,
                      title: e.target.value,
                      slug: guideForm.id ? guideForm.slug : slugify(e.target.value),
                    })
                  }
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Tema *</label>
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={guideForm.topic}
                  onChange={(e) => setGuideForm({ ...guideForm, topic: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1">Resumo *</label>
                <input
                  type="text"
                  required
                  maxLength={500}
                  value={guideForm.summary}
                  onChange={(e) => setGuideForm({ ...guideForm, summary: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-semibold mb-1">Conteúdo educativo *</label>
                <textarea
                  rows={8}
                  required
                  maxLength={15000}
                  value={guideForm.content}
                  onChange={(e) => setGuideForm({ ...guideForm, content: e.target.value })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Ordem de exibição</label>
                <input
                  type="number"
                  value={guideForm.order}
                  onChange={(e) => setGuideForm({ ...guideForm, order: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              </div>
              {canApproveOrPublish && (
                <label className="inline-flex items-center gap-2 text-xs font-semibold self-end pb-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={guideForm.published}
                    onChange={(e) => setGuideForm({ ...guideForm, published: e.target.checked })}
                    className="accent-[#FF7900]"
                  />
                  Publicado no portal
                </label>
              )}
            </div>
            <div className="flex justify-end gap-3 pt-3 border-t border-neutral-200">
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 text-xs font-bold bg-[#FF7900] text-white rounded-md cursor-pointer"
              >
                Salvar capítulo
              </button>
            </div>
          </form>
        ) : (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setGuideForm(EMPTY_GUIDE);
                  setEditingGuide(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold bg-[#FF7900] text-white rounded-md cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                Novo capítulo do guia
              </button>
            </div>
            <div className="bg-white border border-neutral-200 rounded-lg divide-y divide-neutral-100">
              {buyerGuides.length === 0 ? (
                <p className="p-8 text-center text-xs text-neutral-600">
                  Nenhum capítulo salvo no Firestore ainda.
                </p>
              ) : (
                buyerGuides.map((g) => (
                  <div key={g.id} className="p-4 flex items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-[#FF7900]">
                        #{g.order} · {g.topic} · {g.published ? 'Publicado' : 'Rascunho'}
                      </p>
                      <p className="font-display text-sm font-bold text-[#101010]">{g.title}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => {
                          setGuideForm({
                            id: g.id,
                            title: g.title,
                            slug: g.slug,
                            topic: g.topic,
                            summary: g.summary,
                            content: g.content,
                            order: g.order,
                            published: g.published,
                            isDemo: g.isDemo,
                          });
                          setEditingGuide(true);
                        }}
                        className="p-1.5 text-neutral-600 hover:text-[#FF7900] cursor-pointer"
                      >
                        <Edit2 className="w-3.5 h-3.5" />
                      </button>
                      {role === 'admin' && (
                        <button
                          type="button"
                          onClick={async () => {
                            await deleteDocumentById(role, 'buyer_guides', g.id, g.title);
                            await onReload();
                          }}
                          className="p-1.5 text-red-600 hover:text-red-800 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ))}
    </div>
  );
}
