import React, { useState } from 'react';
import { Copy, Edit2, ExternalLink, Loader2, Plus, Trash2 } from 'lucide-react';
import { SafeImage } from '../../components/SafeImage';
import { BRAND_IMAGES } from '../../data/defaults';
import {
  deleteDocumentById,
  saveBanner,
  saveCampaign,
  saveMediaItem,
  slugify,
} from '../../services/cms';
import type {
  Banner,
  Campaign,
  CampaignTemplateType,
  Development,
  MediaFolder,
  MediaItem,
  PublishStatus,
  StaffRole,
} from '../../types/baruk';

// =========================================================
// CAMPAIGNS & LANDING PAGES MANAGER
// =========================================================
const CAMPAIGN_TEMPLATES: { value: CampaignTemplateType; label: string; defaultFunnel: 'real_estate' | 'recruitment' | 'institutional'; defaultEvent: string }[] = [
  { value: 'lancamento', label: 'Lançamento imobiliário', defaultFunnel: 'real_estate', defaultEvent: 'baruk_interesse_empreendimento' },
  { value: 'empreendimento', label: 'Divulgação de empreendimento', defaultFunnel: 'real_estate', defaultEvent: 'baruk_interesse_empreendimento' },
  { value: 'captacao', label: 'Captação de interessados', defaultFunnel: 'real_estate', defaultEvent: 'baruk_interesse_imobiliario' },
  { value: 'visita', label: 'Agendamento de visita', defaultFunnel: 'real_estate', defaultEvent: 'baruk_agendamento_visita' },
  { value: 'recrutamento', label: 'Recrutamento de corretores', defaultFunnel: 'recruitment', defaultEvent: 'baruk_recrutamento' },
  { value: 'institucional', label: 'Campanha institucional', defaultFunnel: 'institutional', defaultEvent: 'baruk_contato_comercial' },
  { value: 'evento', label: 'Divulgação de eventos', defaultFunnel: 'real_estate', defaultEvent: 'baruk_interesse_imobiliario' },
];

export function AdminCampaignsTab({
  role,
  campaigns,
  developments,
  onReload,
}: {
  role: StaffRole;
  campaigns: Campaign[];
  developments: Development[];
  onReload: () => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [form, setForm] = useState({
    id: '',
    name: '',
    slug: '',
    templateType: 'captacao' as CampaignTemplateType,
    developmentId: '',
    isExternal: false,
    externalUrl: '',
    heroImageUrl: BRAND_IMAGES.heroArchitecture as string,
    title: '',
    subtitle: '',
    videoUrl: '',
    benefitsText: '',
    description: '',
    funnelType: 'real_estate' as 'real_estate' | 'recruitment' | 'institutional',
    rdConversionIdentifier: 'baruk_interesse_imobiliario',
    whatsappMessage: '',
    campaignTag: '',
    startDate: '',
    endDate: '',
    status: 'draft' as PublishStatus,
    isDemo: false,
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMsg('');
    try {
      await saveCampaign(role, {
        ...form,
        id: form.id || undefined,
        slug: form.slug || slugify(form.name),
        benefits: form.benefitsText.split('\n').filter((s) => s.trim()),
      });
      await onReload();
      setEditing(false);
      setMsg('Campanha / Landing page salva.');
    } catch (err) {
      setMsg(`Erro: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#101010]">
            Campanhas & Landing Pages
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Crie landing pages nativas em <code>/campanhas/:slug</code> ou vincule páginas externas
            do RD Station.
          </p>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={() => {
              setForm({
                id: '',
                name: '',
                slug: '',
                templateType: 'captacao',
                developmentId: '',
                isExternal: false,
                externalUrl: '',
                heroImageUrl: BRAND_IMAGES.heroArchitecture,
                title: '',
                subtitle: '',
                videoUrl: '',
                benefitsText: '',
                description: '',
                funnelType: 'real_estate',
                rdConversionIdentifier: 'baruk_interesse_imobiliario',
                whatsappMessage: '',
                campaignTag: '',
                startDate: new Date().toISOString().split('T')[0],
                endDate: '',
                status: 'draft',
                isDemo: false,
              });
              setEditing(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Nova campanha
          </button>
        )}
      </div>

      {msg && <p className="text-xs font-semibold text-[#FF7900]">{msg}</p>}

      {editing ? (
        <form onSubmit={handleSave} className="bg-white border border-neutral-200 rounded-lg p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Modelo de campanha *</label>
              <select
                value={form.templateType}
                onChange={(e) => {
                  const tpl = CAMPAIGN_TEMPLATES.find((t) => t.value === e.target.value);
                  setForm({
                    ...form,
                    templateType: e.target.value as CampaignTemplateType,
                    funnelType: tpl?.defaultFunnel || form.funnelType,
                    rdConversionIdentifier: tpl?.defaultEvent || form.rdConversionIdentifier,
                  });
                }}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              >
                {CAMPAIGN_TEMPLATES.map((t) => (
                  <option key={t.value} value={t.value}>
                    {t.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Funil de conversão *</label>
              <select
                value={form.funnelType}
                onChange={(e) =>
                  setForm({
                    ...form,
                    funnelType: e.target.value as 'real_estate' | 'recruitment' | 'institutional',
                  })
                }
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              >
                <option value="real_estate">Funil A — Compradores de imóveis</option>
                <option value="recruitment">Funil B — Recrutamento (Seja um Tiger)</option>
                <option value="institutional">Contato Institucional</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Nome interno da campanha *</label>
              <input
                type="text"
                required
                maxLength={160}
                value={form.name}
                onChange={(e) =>
                  setForm({
                    ...form,
                    name: e.target.value,
                    slug: form.id ? form.slug : slugify(e.target.value),
                    campaignTag: form.id ? form.campaignTag : slugify(e.target.value),
                  })
                }
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Slug (/campanhas/:slug) *</label>
              <input
                type="text"
                required
                maxLength={140}
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md font-mono"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Título principal da LP *</label>
              <input
                type="text"
                required
                maxLength={180}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Subtítulo</label>
              <input
                type="text"
                maxLength={360}
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Identificador de conversão RD Station *
              </label>
              <input
                type="text"
                required
                maxLength={120}
                value={form.rdConversionIdentifier}
                onChange={(e) => setForm({ ...form, rdConversionIdentifier: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Empreendimento vinculado</label>
              <select
                value={form.developmentId}
                onChange={(e) => setForm({ ...form, developmentId: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              >
                <option value="">Nenhum</option>
                {developments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">URL da imagem de capa</label>
              <input
                type="text"
                maxLength={600}
                value={form.heroImageUrl}
                onChange={(e) => setForm({ ...form, heroImageUrl: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Status</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as PublishStatus })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              >
                <option value="draft">Rascunho</option>
                <option value="published">Publicada</option>
                <option value="archived">Arquivada</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Benefícios (um por linha)</label>
              <textarea
                rows={3}
                value={form.benefitsText}
                onChange={(e) => setForm({ ...form, benefitsText: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">
                Mensagem personalizada de WhatsApp para esta campanha
              </label>
              <input
                type="text"
                maxLength={400}
                value={form.whatsappMessage}
                onChange={(e) => setForm({ ...form, whatsappMessage: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div className="md:col-span-2 flex flex-wrap items-center gap-4">
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isExternal}
                  onChange={(e) => setForm({ ...form, isExternal: e.target.checked })}
                  className="accent-[#FF7900]"
                />
                Vincular URL externa do RD Station
              </label>
              {form.isExternal && (
                <input
                  type="url"
                  maxLength={600}
                  value={form.externalUrl}
                  onChange={(e) => setForm({ ...form, externalUrl: e.target.value })}
                  placeholder="https://campanhas.baruktigers.com.br/..."
                  className="flex-1 min-w-[260px] px-3 py-2 text-sm border border-neutral-300 rounded-md"
                />
              )}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-4 border-t border-neutral-200">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-4 py-2 text-xs font-semibold border border-neutral-300 rounded-md cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold bg-[#FF7900] text-white rounded-md cursor-pointer"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Salvar campanha
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-white border border-neutral-200 rounded-lg divide-y divide-neutral-100">
          {campaigns.length === 0 ? (
            <p className="p-8 text-center text-xs text-neutral-600">
              Nenhuma campanha cadastrada no Firestore ainda.
            </p>
          ) : (
            campaigns.map((c) => (
              <div key={c.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-display text-sm font-bold text-[#101010]">{c.name}</p>
                  <p className="text-xs text-neutral-500">
                    /campanhas/{c.slug} · {c.rdConversionIdentifier} · {c.status}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <a
                    href={`/campanhas/${c.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-1.5 text-neutral-500 hover:text-[#101010]"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setForm({
                        id: c.id,
                        name: c.name,
                        slug: c.slug,
                        templateType: c.templateType,
                        developmentId: c.developmentId || '',
                        isExternal: c.isExternal,
                        externalUrl: c.externalUrl || '',
                        heroImageUrl: c.heroImageUrl || '',
                        title: c.title,
                        subtitle: c.subtitle,
                        videoUrl: c.videoUrl || '',
                        benefitsText: (c.benefits || []).join('\n'),
                        description: c.description || '',
                        funnelType: c.funnelType,
                        rdConversionIdentifier: c.rdConversionIdentifier,
                        whatsappMessage: c.whatsappMessage || '',
                        campaignTag: c.campaignTag || '',
                        startDate: c.startDate || '',
                        endDate: c.endDate || '',
                        status: c.status,
                        isDemo: c.isDemo,
                      });
                      setEditing(true);
                    }}
                    className="p-1.5 text-neutral-600 hover:text-[#FF7900] cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  {role === 'admin' && (
                    <button
                      type="button"
                      onClick={async () => {
                        await deleteDocumentById(role, 'campaigns', c.id, c.name);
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
      )}
    </div>
  );
}

// =========================================================
// BANNERS MANAGER
// =========================================================
export function AdminBannersTab({
  role,
  banners,
  onReload,
}: {
  role: StaffRole;
  banners: Banner[];
  onReload: () => Promise<void>;
}) {
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState({
    id: '',
    title: 'GRANDES CONQUISTAS COMEÇAM COM UMA DECISÃO.',
    subtitle:
      'Conheça a equipe comercial de corretores da VIC Engenharia movida por foco, propósito, estratégia e compromisso com resultados.',
    imageUrl: BRAND_IMAGES.heroArchitecture as string,
    primaryCtaLabel: 'ENCONTRE SEU IMÓVEL',
    primaryCtaHref: '/empreendimentos',
    secondaryCtaLabel: 'SEJA UM TIGER',
    secondaryCtaHref: '/seja-um-tiger',
    order: 1,
    active: true,
    isDemo: false,
  });

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveBanner(role, { ...form, id: form.id || undefined });
      await onReload();
      setEditing(false);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#101010]">Banners da Home</h1>
          <p className="text-sm text-neutral-600 mt-1">
            Altere títulos, imagens de fundo e botões do banner principal sem modificar o código.
          </p>
        </div>
        {!editing && (
          <button
            type="button"
            onClick={() => {
              setForm({
                id: '',
                title: '',
                subtitle: '',
                imageUrl: BRAND_IMAGES.heroArchitecture,
                primaryCtaLabel: 'ENCONTRE SEU IMÓVEL',
                primaryCtaHref: '/empreendimentos',
                secondaryCtaLabel: 'SEJA UM TIGER',
                secondaryCtaHref: '/seja-um-tiger',
                order: banners.length + 1,
                active: true,
                isDemo: false,
              });
              setEditing(true);
            }}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold bg-[#FF7900] text-white rounded-md cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Novo banner
          </button>
        )}
      </div>

      {editing ? (
        <form onSubmit={handleSave} className="bg-white border border-neutral-200 rounded-lg p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Título do banner *</label>
              <input
                type="text"
                required
                maxLength={180}
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Subtítulo</label>
              <textarea
                rows={2}
                maxLength={360}
                value={form.subtitle}
                onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">URL da imagem *</label>
              <input
                type="text"
                required
                maxLength={600}
                value={form.imageUrl}
                onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Botão principal (texto)</label>
              <input
                type="text"
                required
                value={form.primaryCtaLabel}
                onChange={(e) => setForm({ ...form, primaryCtaLabel: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Botão principal (rota)</label>
              <input
                type="text"
                required
                value={form.primaryCtaHref}
                onChange={(e) => setForm({ ...form, primaryCtaHref: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Botão secundário (texto)</label>
              <input
                type="text"
                value={form.secondaryCtaLabel}
                onChange={(e) => setForm({ ...form, secondaryCtaLabel: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Botão secundário (rota)</label>
              <input
                type="text"
                value={form.secondaryCtaHref}
                onChange={(e) => setForm({ ...form, secondaryCtaHref: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Ordem</label>
              <input
                type="number"
                value={form.order}
                onChange={(e) => setForm({ ...form, order: Number(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-xs font-semibold self-end pb-2 cursor-pointer">
              <input
                type="checkbox"
                checked={form.active}
                onChange={(e) => setForm({ ...form, active: e.target.checked })}
                className="accent-[#FF7900]"
              />
              Banner ativo
            </label>
          </div>
          <div className="flex justify-end gap-3 pt-4 border-t border-neutral-200">
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="px-4 py-2 text-xs font-semibold border border-neutral-300 rounded-md cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2 text-xs font-bold bg-[#FF7900] text-white rounded-md cursor-pointer"
            >
              Salvar banner
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-white border border-neutral-200 rounded-lg divide-y divide-neutral-100">
          {banners.length === 0 ? (
            <p className="p-8 text-center text-xs text-neutral-600">
              Nenhum banner personalizado salvo no Firestore (usando banner padrão da marca).
            </p>
          ) : (
            banners.map((b) => (
              <div key={b.id} className="p-4 flex items-center justify-between gap-4">
                <div>
                  <p className="font-display text-sm font-bold text-[#101010]">{b.title}</p>
                  <p className="text-xs text-neutral-500">
                    Ordem #{b.order} · {b.active ? 'Ativo' : 'Inativo'}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setForm({
                        id: b.id,
                        title: b.title,
                        subtitle: b.subtitle,
                        imageUrl: b.imageUrl,
                        primaryCtaLabel: b.primaryCtaLabel,
                        primaryCtaHref: b.primaryCtaHref,
                        secondaryCtaLabel: b.secondaryCtaLabel || '',
                        secondaryCtaHref: b.secondaryCtaHref || '',
                        order: b.order,
                        active: b.active,
                        isDemo: b.isDemo,
                      });
                      setEditing(true);
                    }}
                    className="p-1.5 text-neutral-600 hover:text-[#FF7900] cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await deleteDocumentById(role, 'banners', b.id, b.title);
                      await onReload();
                    }}
                    className="p-1.5 text-red-600 hover:text-red-800 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}

// =========================================================
// MEDIA LIBRARY MANAGER
// =========================================================
const BUILTIN_ASSETS = [
  { title: 'Hero Tigre Obsidiana (Perfil Cortado)', url: BRAND_IMAGES.heroTigerSplit, folder: 'banners' as MediaFolder },
  { title: 'Identidade Tigre Obsidiana (Equipe)', url: BRAND_IMAGES.recruitmentTiger, folder: 'equipe' as MediaFolder },
  { title: 'Eco Vic Horizonte — Lazer Geral (Oficial)', url: BRAND_IMAGES.ecoVicHorizonte, folder: 'empreendimentos' as MediaFolder },
  { title: 'Eco Vic Horizonte — Fachada Diurna', url: '/assets/eco-vic/horizonte/fachada-diurna.webp', folder: 'empreendimentos' as MediaFolder },
  { title: 'Eco Vic Horizonte — Decorado (Real)', url: '/assets/eco-vic/horizonte/decorado-tour.jpg', folder: 'empreendimentos' as MediaFolder },
  { title: 'Eco Vic Panorama — Lazer Geral (Oficial)', url: BRAND_IMAGES.ecoVicPanorama, folder: 'empreendimentos' as MediaFolder },
  { title: 'Eco Vic Panorama — Decorado Sala (Real)', url: '/assets/eco-vic/panorama/foto-real-1.webp', folder: 'empreendimentos' as MediaFolder },
  { title: 'Eco Vic Vista — Torres Drone (Real)', url: BRAND_IMAGES.ecoVicVista, folder: 'empreendimentos' as MediaFolder },
  { title: 'Eco Vic Vista — Lazer Geral (Oficial)', url: '/assets/eco-vic/vista/lazer-geral.webp', folder: 'empreendimentos' as MediaFolder },
  { title: 'Editorial BARUK NEWS', url: BRAND_IMAGES.newsBlueprint, folder: 'noticias' as MediaFolder },
];

export function AdminMediaTab({
  role,
  mediaItems,
  onReload,
}: {
  role: StaffRole;
  mediaItems: MediaItem[];
  onReload: () => Promise<void>;
}) {
  const [title, setTitle] = useState('');
  const [url, setUrl] = useState('');
  const [alt, setAlt] = useState('');
  const [credit, setCredit] = useState('');
  const [folder, setFolder] = useState<MediaFolder>('empreendimentos');
  const [saving, setSaving] = useState(false);
  const [copiedId, setCopiedId] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveMediaItem(role, { title, url, alt: alt || title, credit, folder });
      setTitle('');
      setUrl('');
      setAlt('');
      setCredit('');
      await onReload();
    } finally {
      setSaving(false);
    }
  };

  const copyUrl = async (id: string, value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedId(id);
      setTimeout(() => setCopiedId(''), 2000);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#101010]">Biblioteca de Mídia</h1>
        <p className="text-sm text-neutral-600 mt-1">
          Organize e reutilize URLs de imagens autorizadas em banners, empreendimentos, notícias e
          campanhas.
        </p>
      </div>

      <form onSubmit={handleAdd} className="bg-white border border-neutral-200 rounded-lg p-5 grid grid-cols-1 md:grid-cols-5 gap-3">
        <input
          type="text"
          required
          placeholder="Título do arquivo"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          className="px-3 py-2 text-xs border border-neutral-300 rounded-md"
        />
        <input
          type="text"
          required
          placeholder="URL HTTPS ou caminho /src/assets/..."
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          className="md:col-span-2 px-3 py-2 text-xs border border-neutral-300 rounded-md"
        />
        <select
          value={folder}
          onChange={(e) => setFolder(e.target.value as MediaFolder)}
          className="px-3 py-2 text-xs border border-neutral-300 rounded-md"
        >
          <option value="empreendimentos">Empreendimentos</option>
          <option value="banners">Banners</option>
          <option value="noticias">Notícias</option>
          <option value="campanhas">Campanhas</option>
          <option value="equipe">Equipe</option>
          <option value="institucional">Institucional</option>
        </select>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md cursor-pointer"
        >
          Registrar mídia
        </button>
      </form>

      <div>
        <h2 className="font-display text-sm font-bold text-[#101010] mb-3">
          Acervo Padrão BARUK TIGERS (pronto para reutilizar)
        </h2>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
          {BUILTIN_ASSETS.map((item) => (
            <div key={item.url} className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
              <div className="aspect-[4/3] bg-[#1C1C1E]">
                <SafeImage src={item.url} alt={item.title} className="w-full h-full object-cover" />
              </div>
              <div className="p-2.5 space-y-1.5">
                <p className="text-[11px] font-bold text-[#101010] truncate">{item.title}</p>
                <button
                  type="button"
                  onClick={() => void copyUrl(item.url, item.url)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF7900] hover:underline cursor-pointer"
                >
                  <Copy className="w-3 h-3" />
                  {copiedId === item.url ? 'Copiado!' : 'Copiar URL'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {mediaItems.length > 0 && (
        <div>
          <h2 className="font-display text-sm font-bold text-[#101010] mb-3">
            Mídias registradas pela equipe
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {mediaItems.map((m) => (
              <div key={m.id} className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <div className="aspect-[4/3] bg-[#1C1C1E]">
                  <SafeImage src={m.url} alt={m.alt} className="w-full h-full object-cover" />
                </div>
                <div className="p-3 space-y-2">
                  <p className="text-xs font-bold text-[#101010] truncate">{m.title}</p>
                  <p className="text-[11px] text-neutral-500">{m.folder}</p>
                  <div className="flex items-center justify-between pt-1">
                    <button
                      type="button"
                      onClick={() => void copyUrl(m.id, m.url)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-[#FF7900] cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      {copiedId === m.id ? 'Copiado!' : 'Copiar URL'}
                    </button>
                    {(role === 'admin' || role === 'gestor') && (
                      <button
                        type="button"
                        onClick={async () => {
                          await deleteDocumentById(role, 'media', m.id, m.title);
                          await onReload();
                        }}
                        className="text-red-600 hover:text-red-800 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
