import React, { useCallback, useEffect, useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Copy,
  ExternalLink,
  Inbox,
  Loader2,
  MessageCircle,
  RefreshCw,
  Shield,
  Trash2,
  UserPlus,
} from 'lucide-react';
import { saveIntegrationSettings, saveSiteSettings, upsertStaffUser } from '../../services/cms';
import {
  deletePendingLead,
  fetchPendingLeads,
  type PendingLead,
  type ServerDispatchLog,
} from '../../services/leads';
import { buildWhatsAppHref } from '../../services/tracking';
import type {
  IntegrationSettings,
  ServerIntegrationStatus,
  SiteSettings,
  StaffRole,
  StaffUser,
} from '../../types/baruk';

// =========================================================
// INTEGRATIONS TAB (RD Station, Meta Pixel, GA4, GTM)
// =========================================================
export function AdminIntegrationsTab({
  role,
  integrationSettings,
  serverStatus,
  dispatchLogs,
  onReload,
}: {
  role: StaffRole;
  integrationSettings: IntegrationSettings;
  serverStatus: ServerIntegrationStatus;
  dispatchLogs: ServerDispatchLog[];
  onReload: () => Promise<void>;
}) {
  const [form, setForm] = useState<IntegrationSettings>(integrationSettings);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [pendingLeads, setPendingLeads] = useState<PendingLead[]>([]);
  const [loadingPending, setLoadingPending] = useState(false);
  const [removingId, setRemovingId] = useState<string | null>(null);

  const loadPending = useCallback(async () => {
    setLoadingPending(true);
    try {
      const items = await fetchPendingLeads();
      setPendingLeads(items);
    } finally {
      setLoadingPending(false);
    }
  }, []);

  useEffect(() => {
    void loadPending();
  }, [loadPending]);

  const handleRemovePending = async (id: string) => {
    if (role !== 'admin') return;
    setRemovingId(id);
    try {
      const ok = await deletePendingLead(id);
      if (ok) {
        setPendingLeads((prev) => prev.filter((item) => item.id !== id));
      }
    } finally {
      setRemovingId(null);
    }
  };

  const formatReason = (reason: PendingLead['reason']) => {
    if (reason === 'not_configured') return 'RD não configurado';
    if (reason === 'rd_error') return 'Falha API RD Station';
    return 'Falha Webhook';
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (role !== 'admin') return;
    setSaving(true);
    setMsg('');
    try {
      await saveIntegrationSettings(role, form);
      await onReload();
      setMsg('Identificadores públicos de integração salvos com sucesso.');
    } catch (err) {
      setMsg(`Erro: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#101010]">
          Integrações & Mensuração
        </h1>
        <p className="text-sm text-neutral-600 mt-1">
          Configure RD Station Marketing, Meta Pixel, Google Analytics 4 e Google Tag Manager.
          Chaves privadas ficam exclusivamente nas variáveis de ambiente do servidor.
        </p>
      </div>

      {/* Honest Server-Side Secret Status */}
      <div className="bg-white border border-neutral-200 rounded-lg p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-[#101010]">
          Credenciais Server-Side (Segurança de API)
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="p-4 bg-[#F5F5F5] rounded-md border border-neutral-200 space-y-1.5">
            <p className="font-bold text-[#101010]">RD Station Conversions API / Webhook</p>
            {serverStatus.rdStationConfigured ? (
              <p className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Ativo no servidor ({serverStatus.rdStationMode})
              </p>
            ) : (
              <p className="inline-flex items-center gap-1.5 text-amber-700 font-semibold">
                <AlertTriangle className="w-4 h-4" />
                Não configurado
              </p>
            )}
            <p className="text-neutral-600 leading-relaxed">
              Defina <code>RD_STATION_API_KEY</code> (chave pública/API em{' '}
              <strong>RD Station Marketing → Integrações / API</strong>) ou{' '}
              <code>RD_STATION_WEBHOOK_URL</code> nos Secrets do servidor para envio real dos
              formulários.
            </p>
          </div>

          <div className="p-4 bg-[#F5F5F5] rounded-md border border-neutral-200 space-y-1.5">
            <p className="font-bold text-[#101010]">Webhook Editorial da Sol (BARUK NEWS)</p>
            {serverStatus.solWebhookConfigured ? (
              <p className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                <CheckCircle2 className="w-4 h-4" />
                Ativo no servidor (POST /api/sol/articles)
              </p>
            ) : (
              <p className="inline-flex items-center gap-1.5 text-amber-700 font-semibold">
                <AlertTriangle className="w-4 h-4" />
                Pendente de SOL_WEBHOOK_SECRET
              </p>
            )}
            <p className="text-neutral-600 leading-relaxed">
              Crie uma senha forte (ex.: <code>baruk_sol_2026_...</code>), salve em{' '}
              <code>SOL_WEBHOOK_SECRET</code> nos Secrets e configure o mesmo valor no cabeçalho{' '}
              <code>X-Sol-Api-Key</code> da automação da Sol.
            </p>
          </div>

          <div className="p-4 bg-[#F5F5F5] rounded-md border border-neutral-200 space-y-1.5">
            <p className="font-bold text-[#101010]">Meta Conversions API (Opcional Futuro)</p>
            <p className="font-semibold text-neutral-700">
              {serverStatus.metaCapiConfigured ? 'Configurado no servidor' : 'Preparado (não obrigatório nesta v1)'}
            </p>
            <p className="text-neutral-600 leading-relaxed">
              Estrutura pronta para <code>META_CONVERSIONS_API_TOKEN</code> quando habilitado.
            </p>
          </div>

          <div className="p-4 bg-[#F5F5F5] rounded-md border border-neutral-200 space-y-1.5">
            <p className="font-bold text-[#101010]">Domínio / APP_URL (SEO & Sitemap)</p>
            <p className="font-semibold text-neutral-700">
              {serverStatus.appUrlConfigured ? 'Configurado' : 'Usando host dinâmico atual'}
            </p>
            <p className="text-neutral-600 leading-relaxed">
              Configure <code>APP_URL</code> com o domínio oficial para <code>sitemap.xml</code> e{' '}
              <code>robots.txt</code>.
            </p>
          </div>
        </div>
      </div>

      {/* Public Tracking IDs & Conversion Identifiers */}
      <form onSubmit={handleSave} className="bg-white border border-neutral-200 rounded-lg p-6 space-y-5">
        <h2 className="font-display text-base font-bold text-[#101010]">
          Identificadores Públicos & Mapeamento de Eventos RD Station
        </h2>

        {msg && <p className="text-xs font-semibold text-[#FF7900]">{msg}</p>}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Meta Pixel ID (somente números)</label>
            <input
              type="text"
              maxLength={64}
              placeholder="Ex.: 123456789012345"
              value={form.metaPixelId || ''}
              onChange={(e) => setForm({ ...form, metaPixelId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Google Analytics 4 (G-XXXX)</label>
            <input
              type="text"
              maxLength={64}
              placeholder="G-XXXXXXXXXX"
              value={form.ga4MeasurementId || ''}
              onChange={(e) => setForm({ ...form, ga4MeasurementId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">Google Tag Manager (GTM-XXXX)</label>
            <input
              type="text"
              maxLength={64}
              placeholder="GTM-XXXXXXX"
              value={form.gtmContainerId || ''}
              onChange={(e) => setForm({ ...form, gtmContainerId: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md font-mono"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              URL do script oficial de monitoramento RD Station (HTTPS)
            </label>
            <input
              type="url"
              maxLength={400}
              placeholder="https://d335luupugsy2.cloudfront.net/js/loader-scripts/..."
              value={form.rdTrackingScriptUrl || ''}
              onChange={(e) => setForm({ ...form, rdTrackingScriptUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1">
              Subdomínio de campanhas RD Station
            </label>
            <input
              type="text"
              maxLength={200}
              placeholder="campanhas.baruktigers.com.br"
              value={form.rdCampaignSubdomain || ''}
              onChange={(e) => setForm({ ...form, rdCampaignSubdomain: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>

          <div className="md:col-span-2 pt-3 border-t border-neutral-200">
            <p className="text-xs font-bold text-[#101010] mb-3">
              Identificadores de conversão separados por funil (RD Station)
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold mb-1">Interesse imobiliário</label>
                <input
                  type="text"
                  required
                  value={form.rdEventRealEstate}
                  onChange={(e) => setForm({ ...form, rdEventRealEstate: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Empreendimento</label>
                <input
                  type="text"
                  required
                  value={form.rdEventDevelopment}
                  onChange={(e) => setForm({ ...form, rdEventDevelopment: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Agendamento de visita</label>
                <input
                  type="text"
                  required
                  value={form.rdEventVisit}
                  onChange={(e) => setForm({ ...form, rdEventVisit: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">
                  Recrutamento (Funil B separado)
                </label>
                <input
                  type="text"
                  required
                  value={form.rdEventRecruitment}
                  onChange={(e) => setForm({ ...form, rdEventRecruitment: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md font-mono"
                />
              </div>
              <div>
                <label className="block text-[11px] font-semibold mb-1">Contato comercial</label>
                <input
                  type="text"
                  required
                  value={form.rdEventContact}
                  onChange={(e) => setForm({ ...form, rdEventContact: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-3 border-t border-neutral-200">
          <button
            type="submit"
            disabled={saving || role !== 'admin'}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md cursor-pointer disabled:opacity-50"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Salvar configurações de integração
          </button>
        </div>
      </form>

      {/* Fila de Leads Pendentes (rede de segurança quando RD Station não está ativo ou falha) */}
      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-200 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-0.5">
            <h2 className="font-display text-base font-bold text-[#101010] inline-flex items-center gap-2">
              <Inbox className="w-4 h-4 text-[#FF7900]" />
              Fila de Leads Pendentes
              <span className="px-2 py-0.5 text-[11px] font-bold rounded bg-[#FF7900]/15 text-[#FF5100]">
                {pendingLeads.length}
              </span>
            </h2>
            <p className="text-xs text-neutral-600">
              Rede de segurança: leads validados recebidos enquanto o RD Station não estava
              configurado ou retornou erro. Nenhum contato é perdido.
            </p>
          </div>
          <button
            type="button"
            onClick={() => void loadPending()}
            disabled={loadingPending}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold bg-[#F5F5F5] hover:bg-neutral-200 text-[#101010] border border-neutral-300 rounded-md cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loadingPending ? 'animate-spin' : ''}`} />
            Atualizar fila
          </button>
        </div>

        {loadingPending && pendingLeads.length === 0 ? (
          <p className="p-6 text-xs text-neutral-500">Carregando fila de leads pendentes...</p>
        ) : pendingLeads.length === 0 ? (
          <p className="p-6 text-xs text-neutral-500">
            Nenhum lead pendente na fila no momento.
          </p>
        ) : (
          <div className="divide-y divide-neutral-100">
            {pendingLeads.map((lead) => {
              const replyHref = buildWhatsAppHref(
                lead.whatsapp,
                `Olá ${lead.name}! Recebemos seu cadastro no portal BARUK TIGERS e estamos à disposição para continuar seu atendimento.`
              );
              return (
                <div
                  key={lead.id}
                  className="p-5 flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4 text-xs"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[#101010] text-sm">{lead.name}</span>
                      <span className="px-2 py-0.5 rounded bg-neutral-100 border border-neutral-200 font-semibold text-neutral-700">
                        {lead.funnel === 'recruitment'
                          ? 'Recrutamento'
                          : lead.funnel === 'contact'
                          ? 'Contato'
                          : 'Imóveis'}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-amber-50 border border-amber-200 font-semibold text-amber-800">
                        {formatReason(lead.reason)}
                      </span>
                      <span className="text-neutral-500">
                        {new Date(lead.timestamp).toLocaleString('pt-BR')}
                      </span>
                    </div>

                    <div className="flex flex-wrap gap-x-4 gap-y-1 text-neutral-700">
                      <span>
                        <strong>WhatsApp:</strong> {lead.whatsapp}
                      </span>
                      <span>
                        <strong>E-mail:</strong> {lead.email}
                      </span>
                      {lead.city && (
                        <span>
                          <strong>Cidade:</strong> {lead.city}
                        </span>
                      )}
                      {lead.developmentName && (
                        <span>
                          <strong>Empreendimento:</strong> {lead.developmentName}
                        </span>
                      )}
                    </div>

                    {(lead.interestType || lead.experience || lead.availability) && (
                      <div className="flex flex-wrap gap-x-4 gap-y-1 text-neutral-600">
                        {lead.interestType && <span>Interesse: {lead.interestType}</span>}
                        {lead.experience && <span>Experiência: {lead.experience}</span>}
                        {lead.availability && <span>Disponibilidade: {lead.availability}</span>}
                      </div>
                    )}

                    {(lead.message || lead.presentation) && (
                      <p className="text-neutral-600 bg-[#F5F5F5] border border-neutral-200 rounded p-2.5 whitespace-pre-line">
                        {lead.message || lead.presentation}
                      </p>
                    )}

                    <p className="text-[11px] text-neutral-500 font-mono">
                      Evento: {lead.conversionIdentifier} · Origem: {lead.pagePath}
                      {lead.utmSource ? ` · UTM: ${lead.utmSource}/${lead.utmCampaign || '-'}` : ''}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 shrink-0">
                    {replyHref && (
                      <a
                        href={replyHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold bg-[#101010] hover:bg-[#FF7900] text-white rounded-md transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        Chamar no WhatsApp
                      </a>
                    )}
                    {role === 'admin' && (
                      <button
                        type="button"
                        disabled={removingId === lead.id}
                        onClick={() => void handleRemovePending(lead.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-neutral-300 hover:border-red-400 hover:text-red-700 text-neutral-700 rounded-md cursor-pointer disabled:opacity-50"
                      >
                        {removingId === lead.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                        Remover atendido
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Non-PII Server Dispatch Diagnostics */}
      <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-neutral-200">
          <h2 className="font-display text-base font-bold text-[#101010]">
            Monitoramento de Envios (Sem PII — Sessão Atual do Servidor)
          </h2>
        </div>
        {dispatchLogs.length === 0 ? (
          <p className="p-6 text-xs text-neutral-500">
            Nenhum envio de formulário registrado desde a última inicialização do servidor.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#F5F5F5] text-neutral-600 border-b border-neutral-200">
                <tr>
                  <th className="py-2.5 px-4 font-semibold">Funil</th>
                  <th className="py-2.5 px-4 font-semibold">Identificador RD</th>
                  <th className="py-2.5 px-4 font-semibold">Status</th>
                  <th className="py-2.5 px-4 font-semibold">UTM / Origem</th>
                  <th className="py-2.5 px-4 font-semibold">Detalhe</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-100">
                {dispatchLogs.map((log) => (
                  <tr key={log.id}>
                    <td className="py-2.5 px-4 font-semibold">{log.funnel}</td>
                    <td className="py-2.5 px-4 font-mono">{log.conversionIdentifier}</td>
                    <td className="py-2.5 px-4 font-semibold">
                      <span
                        className={
                          log.status === 'sent'
                            ? 'text-emerald-700'
                            : log.status === 'error'
                            ? 'text-red-700'
                            : 'text-amber-700'
                        }
                      >
                        {log.status === 'saved_pending' ? 'salvo na fila' : log.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-4 text-neutral-600">
                      {log.utmSource} / {log.utmCampaign}
                    </td>
                    <td className="py-2.5 px-4 text-neutral-600">{log.message}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

// =========================================================
// SITE SETTINGS TAB
// =========================================================
export function AdminSettingsTab({
  role,
  siteSettings,
  onReload,
}: {
  role: StaffRole;
  siteSettings: SiteSettings;
  onReload: () => Promise<void>;
}) {
  const [form, setForm] = useState<SiteSettings>(siteSettings);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');
  const [copiedWa, setCopiedWa] = useState(false);

  const previewWaHref = buildWhatsAppHref(form.whatsappNumber, form.whatsappDefaultMessage);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (role !== 'admin') return;
    setSaving(true);
    setMsg('');
    try {
      await saveSiteSettings(role, form);
      await onReload();
      setMsg('Configurações institucionais atualizadas com sucesso.');
    } catch (err) {
      setMsg(`Erro: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#101010]">
          Configurações Institucionais
        </h1>
        <p className="text-sm text-neutral-600 mt-1">
          Edite logotipo, slogans, WhatsApp central, redes sociais, aviso VIC Engenharia, políticas
          LGPD e SEO padrão.
        </p>
      </div>

      {msg && (
        <div className="p-3.5 rounded-md bg-neutral-100 border border-neutral-300 text-xs font-semibold text-[#101010]">
          {msg}
        </div>
      )}

      <div className="bg-white border border-neutral-200 rounded-lg p-6 space-y-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold mb-1">Nome institucional *</label>
            <input
              type="text"
              required
              value={form.brandName}
              onChange={(e) => setForm({ ...form, brandName: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              URL do logotipo oficial (opcional — substitui o provisório)
            </label>
            <input
              type="text"
              value={form.logoUrl || ''}
              onChange={(e) => setForm({ ...form, logoUrl: e.target.value })}
              placeholder="Deixe vazio para usar o emblema BARUK TIGERS"
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Slogan institucional *</label>
            <input
              type="text"
              required
              value={form.slogan}
              onChange={(e) => setForm({ ...form, slogan: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Slogan de recrutamento *</label>
            <input
              type="text"
              required
              value={form.recruitmentSlogan}
              onChange={(e) => setForm({ ...form, recruitmentSlogan: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">
              WhatsApp central oficial (DDD + número)
            </label>
            <input
              type="text"
              value={form.whatsappNumber || ''}
              onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              placeholder="Ex.: 5511999999999"
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">E-mail institucional oficial</label>
            <input
              type="email"
              value={form.contactEmail || ''}
              onChange={(e) => setForm({ ...form, contactEmail: e.target.value })}
              placeholder="contato@baruktigers.com.br"
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Mensagem padrão do WhatsApp</label>
            <input
              type="text"
              value={form.whatsappDefaultMessage || ''}
              onChange={(e) => setForm({ ...form, whatsappDefaultMessage: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>

          {/* Live WhatsApp Link Generator Preview */}
          <div className="md:col-span-2 p-4 rounded-md bg-[#F5F5F5] border border-neutral-200 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-bold text-[#101010] inline-flex items-center gap-1.5">
                <MessageCircle className="w-4 h-4 text-[#FF7900]" />
                Link automático de WhatsApp da gestão
              </p>
              {previewWaHref ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={async () => {
                      try {
                        await navigator.clipboard.writeText(previewWaHref);
                        setCopiedWa(true);
                        setTimeout(() => setCopiedWa(false), 2000);
                      } catch {
                        // Ignore clipboard block
                      }
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold bg-white border border-neutral-300 hover:border-[#FF7900] text-[#101010] rounded cursor-pointer"
                  >
                    <Copy className="w-3 h-3" />
                    {copiedWa ? 'Link copiado!' : 'Copiar link'}
                  </button>
                  <a
                    href={previewWaHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-2.5 py-1 text-[11px] font-bold bg-[#101010] hover:bg-[#FF7900] text-white rounded"
                  >
                    <ExternalLink className="w-3 h-3" />
                    Testar link
                  </a>
                </div>
              ) : null}
            </div>
            {previewWaHref ? (
              <>
                <p className="text-[11px] font-mono text-neutral-700 break-all bg-white p-2 rounded border border-neutral-200">
                  {previewWaHref}
                </p>
                <p className="text-[11px] text-neutral-600">
                  Ao salvar, todos os botões de WhatsApp do portal (flutuante, Empreendimentos,
                  Contato e Seja um Tiger) passam a apontar automaticamente para este número com
                  mensagens prontas para compradores e candidatos a corretor.
                </p>
              </>
            ) : (
              <p className="text-[11px] text-neutral-600">
                Digite o número do gestor acima com DDI + DDD (ex.: <code>5511999999999</code>) para
                gerar e ativar automaticamente o link de WhatsApp em todo o site.
              </p>
            )}
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Instagram (URL)</label>
            <input
              type="url"
              value={form.instagramUrl || ''}
              onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold mb-1">Facebook (URL)</label>
            <input
              type="url"
              value={form.facebookUrl || ''}
              onChange={(e) => setForm({ ...form, facebookUrl: e.target.value })}
              className="w-full px-3 py-2 text-sm border border-neutral-300 rounded-md"
            />
          </div>
          <div className="md:col-span-2 space-y-2 pt-2 border-t border-neutral-200">
            <label className="inline-flex items-center gap-2 text-xs font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={form.showVicAffiliation}
                onChange={(e) => setForm({ ...form, showVicAffiliation: e.target.checked })}
                className="accent-[#FF7900]"
              />
              Exibir aviso de equipe comercial de corretores vinculada à VIC Engenharia
            </label>
            <textarea
              rows={3}
              value={form.vicDisclaimer || ''}
              onChange={(e) => setForm({ ...form, vicDisclaimer: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">
              Política de Privacidade (LGPD — editável)
            </label>
            <textarea
              rows={6}
              value={form.privacyPolicyText || ''}
              onChange={(e) => setForm({ ...form, privacyPolicyText: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-semibold mb-1">Política de Cookies (editável)</label>
            <textarea
              rows={4}
              value={form.cookiePolicyText || ''}
              onChange={(e) => setForm({ ...form, cookiePolicyText: e.target.value })}
              className="w-full px-3 py-2 text-xs border border-neutral-300 rounded-md"
            />
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-neutral-200">
          <button
            type="submit"
            disabled={saving || role !== 'admin'}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md cursor-pointer disabled:opacity-50"
          >
            {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            Salvar configurações
          </button>
        </div>
      </div>
    </form>
  );
}

// =========================================================
// USERS & RBAC PERMISSIONS TAB (Admin Only)
// =========================================================
export function AdminUsersTab({
  role,
  staffUsers,
  onReload,
}: {
  role: StaffRole;
  staffUsers: StaffUser[];
  onReload: () => Promise<void>;
}) {
  const [uid, setUid] = useState('');
  const [email, setEmail] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [userRole, setUserRole] = useState<StaffRole>('editor');
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState('');

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    if (role !== 'admin') return;
    setSaving(true);
    setMsg('');
    try {
      const exists = staffUsers.some((u) => u.uid === uid.trim());
      await upsertStaffUser(
        role,
        { uid: uid.trim(), email: email.trim(), displayName: displayName.trim(), role: userRole, active: true },
        exists
      );
      setUid('');
      setEmail('');
      setDisplayName('');
      await onReload();
      setMsg('Permissão administrativa atualizada.');
    } catch (err) {
      setMsg(`Erro: ${err instanceof Error ? err.message : String(err)}`);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#101010]">
          Usuários & Permissões (RBAC)
        </h1>
        <p className="text-sm text-neutral-600 mt-1">
          Controle de acesso por perfil validado nas regras de segurança do Cloud Firestore. Não há
          cadastro público de administradores.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
        <div className="p-4 bg-white border border-neutral-200 rounded-lg">
          <p className="font-bold text-[#101010]">Administrador (admin)</p>
          <p className="text-neutral-600 mt-1">
            Acesso completo: configurações, integrações, permissões, exclusões e auditoria.
          </p>
        </div>
        <div className="p-4 bg-white border border-neutral-200 rounded-lg">
          <p className="font-bold text-[#101010]">Gestor (gestor)</p>
          <p className="text-neutral-600 mt-1">
            Aprovação e publicação de notícias, gerenciamento de empreendimentos, banners e
            campanhas.
          </p>
        </div>
        <div className="p-4 bg-white border border-neutral-200 rounded-lg">
          <p className="font-bold text-[#101010]">Editor (editor)</p>
          <p className="text-neutral-600 mt-1">
            Criação e edição de rascunhos e envio para revisão, sem acesso a integrações ou
            configurações críticas.
          </p>
        </div>
      </div>

      {msg && <p className="text-xs font-semibold text-[#FF7900]">{msg}</p>}

      <form onSubmit={handleAdd} className="bg-white border border-neutral-200 rounded-lg p-5 space-y-4">
        <p className="text-xs font-bold text-[#101010] inline-flex items-center gap-1.5">
          <UserPlus className="w-4 h-4 text-[#FF7900]" />
          Autorizar ou atualizar perfil da equipe
        </p>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
          <input
            type="text"
            required
            placeholder="Firebase UID do usuário"
            value={uid}
            onChange={(e) => setUid(e.target.value)}
            className="px-3 py-2 text-xs border border-neutral-300 rounded-md font-mono"
          />
          <input
            type="email"
            required
            placeholder="E-mail Google verificado"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="px-3 py-2 text-xs border border-neutral-300 rounded-md"
          />
          <input
            type="text"
            required
            placeholder="Nome do integrante"
            value={displayName}
            onChange={(e) => setDisplayName(e.target.value)}
            className="px-3 py-2 text-xs border border-neutral-300 rounded-md"
          />
          <select
            value={userRole}
            onChange={(e) => setUserRole(e.target.value as StaffRole)}
            className="px-3 py-2 text-xs border border-neutral-300 rounded-md"
          >
            <option value="editor">Editor</option>
            <option value="gestor">Gestor</option>
            <option value="admin">Administrador</option>
          </select>
        </div>
        <button
          type="submit"
          disabled={saving}
          className="px-4 py-2 text-xs font-bold bg-[#101010] hover:bg-[#FF7900] text-white rounded-md cursor-pointer"
        >
          Salvar autorização
        </button>
      </form>

      <div className="bg-white border border-neutral-200 rounded-lg divide-y divide-neutral-100">
        {staffUsers.map((u) => (
          <div key={u.id} className="p-4 flex items-center justify-between gap-4 text-xs">
            <div className="flex items-center gap-3">
              <Shield className="w-4 h-4 text-[#FF7900]" />
              <div>
                <p className="font-bold text-[#101010]">{u.displayName}</p>
                <p className="text-neutral-500">
                  {u.email} · UID: <span className="font-mono">{u.uid}</span>
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <span className="font-semibold text-[#101010]">{u.role}</span>
              <span className={u.active ? 'text-emerald-700 font-semibold' : 'text-red-600'}>
                {u.active ? 'Ativo' : 'Suspenso'}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
