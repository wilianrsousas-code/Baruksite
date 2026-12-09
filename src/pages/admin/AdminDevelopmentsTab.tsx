import React, { useState } from 'react';
import { Edit2, ExternalLink, Loader2, Plus, Trash2 } from 'lucide-react';
import { BRAND_IMAGES, DEFAULT_PRICE_FALLBACK } from '../../data/defaults';
import { deleteDocumentById, saveDevelopment, slugify } from '../../services/cms';
import type {
  Development,
  DevelopmentCommercialStatus,
  PublishStatus,
  StaffRole,
} from '../../types/baruk';

interface Props {
  role: StaffRole;
  developments: Development[];
  onReload: () => Promise<void>;
}

const EMPTY_FORM = {
  id: '',
  name: '',
  slug: '',
  builder: 'VIC Engenharia',
  city: '',
  neighborhood: '',
  typology: '',
  areaRange: '',
  commercialStatus: 'Lançamento' as DevelopmentCommercialStatus,
  authorizedPrice: '',
  priceDisplay: DEFAULT_PRICE_FALLBACK,
  summary: '',
  description: '',
  coverImageUrl: BRAND_IMAGES.devHorizonte as string,
  videoUrl: '',
  mapEmbedUrl: '',
  locationNotes: '',
  highlightsText: '',
  infrastructureText: '',
  leisureAreasText: '',
  floorPlansText: '',
  commercialConditions: '',
  featured: false,
  status: 'draft' as PublishStatus,
  isDemo: false,
  seoTitle: '',
  seoDescription: '',
};

export function AdminDevelopmentsTab({ role, developments, onReload }: Props) {
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  const canManage = role === 'admin' || role === 'gestor';

  const openNew = () => {
    setForm(EMPTY_FORM);
    setMessage('');
    setEditing(true);
  };

  const openEdit = (dev: Development) => {
    setForm({
      id: dev.id,
      name: dev.name,
      slug: dev.slug,
      builder: dev.builder,
      city: dev.city,
      neighborhood: dev.neighborhood,
      typology: dev.typology,
      areaRange: dev.areaRange || '',
      commercialStatus: dev.commercialStatus,
      authorizedPrice: dev.authorizedPrice ? String(dev.authorizedPrice) : '',
      priceDisplay: dev.priceDisplay || DEFAULT_PRICE_FALLBACK,
      summary: dev.summary,
      description: dev.description,
      coverImageUrl: dev.coverImageUrl || '',
      videoUrl: dev.videoUrl || '',
      mapEmbedUrl: dev.mapEmbedUrl || '',
      locationNotes: dev.locationNotes || '',
      highlightsText: (dev.highlights || []).join('\n'),
      infrastructureText: (dev.infrastructure || []).join('\n'),
      leisureAreasText: (dev.leisureAreas || []).join('\n'),
      floorPlansText: (dev.floorPlans || []).join('\n'),
      commercialConditions: dev.commercialConditions || '',
      featured: dev.featured,
      status: dev.status,
      isDemo: dev.isDemo,
      seoTitle: dev.seoTitle || '',
      seoDescription: dev.seoDescription || '',
    });
    setMessage('');
    setEditing(true);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!canManage) return;
    setSaving(true);
    setMessage('');
    try {
      const parsedPrice = form.authorizedPrice ? Number(form.authorizedPrice) : undefined;
      await saveDevelopment(role, {
        id: form.id || undefined,
        name: form.name,
        slug: form.slug || slugify(form.name),
        builder: form.builder,
        city: form.city,
        neighborhood: form.neighborhood,
        typology: form.typology,
        areaRange: form.areaRange,
        commercialStatus: form.commercialStatus,
        authorizedPrice: parsedPrice && parsedPrice > 0 ? parsedPrice : undefined,
        priceDisplay: form.priceDisplay || DEFAULT_PRICE_FALLBACK,
        summary: form.summary,
        description: form.description,
        coverImageUrl: form.coverImageUrl,
        videoUrl: form.videoUrl,
        mapEmbedUrl: form.mapEmbedUrl,
        locationNotes: form.locationNotes,
        highlights: form.highlightsText.split('\n').filter((s) => s.trim()),
        infrastructure: form.infrastructureText.split('\n').filter((s) => s.trim()),
        leisureAreas: form.leisureAreasText.split('\n').filter((s) => s.trim()),
        floorPlans: form.floorPlansText.split('\n').filter((s) => s.trim()),
        commercialConditions: form.commercialConditions,
        featured: form.featured,
        status: form.status,
        isDemo: form.isDemo,
        seoTitle: form.seoTitle,
        seoDescription: form.seoDescription,
      });
      await onReload();
      setEditing(false);
      setMessage('Empreendimento salvo com sucesso.');
    } catch (err) {
      setMessage(`Erro ao salvar: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (dev: Development) => {
    if (role !== 'admin') return;
    setSaving(true);
    try {
      await deleteDocumentById(role, 'developments', dev.id, dev.name);
      await onReload();
      setMessage(`Empreendimento "${dev.name}" excluído.`);
    } catch (err) {
      setMessage(`Erro ao excluir: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#101010]">
            Empreendimentos (BARUK IMÓVEIS)
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Cadastre, publique ou arquive empreendimentos da VIC Engenharia e produtos autorizados.
          </p>
        </div>
        {canManage && !editing && (
          <button
            type="button"
            onClick={openNew}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md cursor-pointer self-start"
          >
            <Plus className="w-4 h-4" />
            Novo empreendimento
          </button>
        )}
      </div>

      {message && (
        <div className="p-3.5 rounded-md bg-neutral-100 border border-neutral-300 text-xs font-semibold text-[#101010]">
          {message}
        </div>
      )}

      {editing ? (
        <form
          onSubmit={handleSave}
          className="bg-white border border-neutral-200 rounded-lg p-6 space-y-5"
        >
          <div className="flex items-center justify-between border-b border-neutral-200 pb-4">
            <h2 className="font-display text-lg font-bold">
              {form.id ? 'Editar empreendimento' : 'Cadastrar empreendimento'}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(false)}
              className="text-xs font-semibold text-neutral-600 hover:text-[#101010] cursor-pointer"
            >
              Cancelar
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold mb-1">Nome do empreendimento *</label>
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
                  })
                }
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Slug (URL amigável) *</label>
              <input
                type="text"
                required
                maxLength={140}
                value={form.slug}
                onChange={(e) => setForm({ ...form, slug: slugify(e.target.value) })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Construtora / Incorporadora *</label>
              <input
                type="text"
                required
                maxLength={120}
                value={form.builder}
                onChange={(e) => setForm({ ...form, builder: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Estágio comercial *</label>
              <select
                value={form.commercialStatus}
                onChange={(e) =>
                  setForm({
                    ...form,
                    commercialStatus: e.target.value as DevelopmentCommercialStatus,
                  })
                }
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              >
                <option value="Pré-lançamento">Pré-lançamento</option>
                <option value="Lançamento">Lançamento</option>
                <option value="Em obras">Em obras</option>
                <option value="Pronto para morar">Pronto para morar</option>
                <option value="100% Vendido">100% Vendido</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Cidade *</label>
              <input
                type="text"
                required
                maxLength={100}
                value={form.city}
                onChange={(e) => setForm({ ...form, city: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Bairro *</label>
              <input
                type="text"
                required
                maxLength={120}
                value={form.neighborhood}
                onChange={(e) => setForm({ ...form, neighborhood: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Tipologia *</label>
              <input
                type="text"
                required
                maxLength={120}
                placeholder="Ex.: 2 dormitórios com varanda"
                value={form.typology}
                onChange={(e) => setForm({ ...form, typology: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Metragem (se autorizada)</label>
              <input
                type="text"
                maxLength={80}
                placeholder="Ex.: 44m² a 52m²"
                value={form.areaRange}
                onChange={(e) => setForm({ ...form, areaRange: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Texto de preço / condição comercial *
              </label>
              <input
                type="text"
                required
                maxLength={160}
                value={form.priceDisplay}
                onChange={(e) => setForm({ ...form, priceDisplay: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Valor numérico autorizado (opcional, apenas se aprovado)
              </label>
              <input
                type="number"
                min={0}
                value={form.authorizedPrice}
                onChange={(e) => setForm({ ...form, authorizedPrice: e.target.value })}
                placeholder="Deixe vazio se sob consulta"
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">URL da imagem principal</label>
              <input
                type="text"
                maxLength={600}
                value={form.coverImageUrl}
                onChange={(e) => setForm({ ...form, coverImageUrl: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Resumo para card e SEO *</label>
              <textarea
                rows={2}
                required
                maxLength={500}
                value={form.summary}
                onChange={(e) => setForm({ ...form, summary: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Descrição institucional *</label>
              <textarea
                rows={5}
                required
                maxLength={8000}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Diferenciais (um por linha)
              </label>
              <textarea
                rows={3}
                value={form.highlightsText}
                onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Áreas de lazer (um por linha)
              </label>
              <textarea
                rows={3}
                value={form.leisureAreasText}
                onChange={(e) => setForm({ ...form, leisureAreasText: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                Infraestrutura (um por linha)
              </label>
              <textarea
                rows={3}
                value={form.infrastructureText}
                onChange={(e) => setForm({ ...form, infrastructureText: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Plantas (uma por linha)</label>
              <textarea
                rows={3}
                value={form.floorPlansText}
                onChange={(e) => setForm({ ...form, floorPlansText: e.target.value })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">
                URL de incorporação do Google Maps (opcional)
              </label>
              <input
                type="url"
                maxLength={600}
                value={form.mapEmbedUrl}
                onChange={(e) => setForm({ ...form, mapEmbedUrl: e.target.value })}
                placeholder="https://www.google.com/maps/embed?..."
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold mb-1">Status de publicação</label>
              <select
                value={form.status}
                onChange={(e) => setForm({ ...form, status: e.target.value as PublishStatus })}
                className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
              >
                <option value="draft">Rascunho</option>
                <option value="published">Publicado</option>
                <option value="archived">Arquivado</option>
              </select>
            </div>

            <div className="md:col-span-2 flex flex-wrap gap-6 pt-2">
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(e) => setForm({ ...form, featured: e.target.checked })}
                  className="accent-[#FF7900]"
                />
                Exibir em destaque na página inicial
              </label>
              <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.isDemo}
                  onChange={(e) => setForm({ ...form, isDemo: e.target.checked })}
                  className="accent-[#FF7900]"
                />
                Marcar como registro demonstrativo
              </label>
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
              className="inline-flex items-center gap-2 px-5 py-2 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md cursor-pointer disabled:opacity-50"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              Salvar empreendimento
            </button>
          </div>
        </form>
      ) : (
        <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
          {developments.length === 0 ? (
            <div className="p-10 text-center space-y-2">
              <p className="text-sm font-bold text-[#101010]">
                Nenhum empreendimento salvo no banco de dados ainda
              </p>
              <p className="text-xs text-neutral-600">
                Clique em “Novo empreendimento” para cadastrar o primeiro produto real da equipe.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F5F5F5] text-neutral-600 border-b border-neutral-200">
                  <tr>
                    <th className="py-3 px-4 font-semibold">Empreendimento</th>
                    <th className="py-3 px-4 font-semibold">Localização</th>
                    <th className="py-3 px-4 font-semibold">Estágio</th>
                    <th className="py-3 px-4 font-semibold">Status</th>
                    <th className="py-3 px-4 font-semibold text-right">Ações</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {developments.map((dev) => (
                    <tr key={dev.id} className="hover:bg-neutral-50">
                      <td className="py-3 px-4">
                        <p className="font-bold text-[#101010]">{dev.name}</p>
                        <p className="text-neutral-500">
                          {dev.builder} {dev.featured ? '· Destaque' : ''}{' '}
                          {dev.isDemo ? '· Demo' : ''}
                        </p>
                      </td>
                      <td className="py-3 px-4 text-neutral-700">
                        {dev.city} — {dev.neighborhood}
                      </td>
                      <td className="py-3 px-4 text-neutral-700">{dev.commercialStatus}</td>
                      <td className="py-3 px-4 font-semibold">
                        <span
                          className={
                            dev.status === 'published'
                              ? 'text-emerald-700'
                              : dev.status === 'archived'
                              ? 'text-neutral-500'
                              : 'text-amber-700'
                          }
                        >
                          {dev.status === 'published'
                            ? 'Publicado'
                            : dev.status === 'archived'
                            ? 'Arquivado'
                            : 'Rascunho'}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <a
                            href={`/empreendimentos/${dev.slug}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Abrir página"
                            className="p-1.5 text-neutral-500 hover:text-[#101010]"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          {canManage && (
                            <button
                              type="button"
                              onClick={() => openEdit(dev)}
                              title="Editar"
                              className="p-1.5 text-neutral-600 hover:text-[#FF7900] cursor-pointer"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {role === 'admin' && (
                            <button
                              type="button"
                              onClick={() => void handleDelete(dev)}
                              title="Excluir"
                              className="p-1.5 text-red-600 hover:text-red-800 cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
