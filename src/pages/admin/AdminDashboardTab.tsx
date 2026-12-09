import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  Loader2,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import { purgeDemoContent, seedDemoContent } from '../../services/cms';
import type {
  Article,
  AuditLog,
  Banner,
  Campaign,
  Development,
  IntegrationSettings,
  ServerIntegrationStatus,
  SiteSettings,
  StaffRole,
} from '../../types/baruk';

interface Props {
  role: StaffRole;
  developments: Development[];
  articles: Article[];
  solInboxCount: number;
  campaigns: Campaign[];
  banners: Banner[];
  auditLogs: AuditLog[];
  siteSettings: SiteSettings;
  integrationSettings: IntegrationSettings;
  serverStatus: ServerIntegrationStatus;
  onReload: () => Promise<void>;
}

export function AdminDashboardTab({
  role,
  developments,
  articles,
  solInboxCount,
  campaigns,
  banners,
  auditLogs,
  siteSettings,
  integrationSettings,
  serverStatus,
  onReload,
}: Props) {
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState('');

  const publishedDevs = developments.filter((d) => d.status === 'published').length;
  const publishedArticles = articles.filter((a) => a.status === 'published').length;
  const pendingReview = articles.filter((a) => a.status === 'in_review').length;
  const activeCampaigns = campaigns.filter((c) => c.status === 'published').length;
  const activeBanners = banners.filter((b) => b.active).length;

  const hasDemoItems =
    developments.some((d) => d.isDemo) ||
    articles.some((a) => a.isDemo) ||
    campaigns.some((c) => c.isDemo) ||
    banners.some((b) => b.isDemo);

  const handleSeedDemo = async () => {
    setBusy(true);
    setFeedback('');
    try {
      const count = await seedDemoContent(role);
      await onReload();
      setFeedback(`${count} modelos demonstrativos salvos no Firestore com sucesso.`);
    } catch (e) {
      setFeedback(`Erro ao carregar modelos: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  };

  const handlePurgeDemo = async () => {
    setBusy(true);
    setFeedback('');
    try {
      const removed = await purgeDemoContent(role);
      await onReload();
      setFeedback(`${removed} registros demonstrativos removidos do banco de dados.`);
    } catch (e) {
      setFeedback(`Erro ao remover modelos: ${e instanceof Error ? e.message : String(e)}`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#101010]">
            Visão Geral — BARUK ADMIN
          </h1>
          <p className="text-sm text-neutral-600 mt-1">
            Indicadores reais lidos diretamente do Cloud Firestore e do servidor de integrações.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void onReload()}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold border border-neutral-300 bg-white hover:border-[#101010] rounded-md cursor-pointer self-start"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Atualizar dados
        </button>
      </div>

      {/* Real Database KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-neutral-200 rounded-lg p-5">
          <p className="text-xs text-neutral-500">Empreendimentos</p>
          <p className="font-display text-3xl font-black text-[#101010] mt-1 tabular-nums">
            {developments.length}
          </p>
          <p className="text-xs text-neutral-600 mt-1 tabular-nums">
            {publishedDevs} publicados no portal
          </p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-5">
          <p className="text-xs text-neutral-500">Notícias (BARUK NEWS)</p>
          <p className="font-display text-3xl font-black text-[#101010] mt-1 tabular-nums">
            {publishedArticles}
          </p>
          <p className="text-xs text-neutral-600 mt-1 tabular-nums">
            {pendingReview} em revisão · {solInboxCount} na Fila da Sol
          </p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-5">
          <p className="text-xs text-neutral-500">Campanhas ativas</p>
          <p className="font-display text-3xl font-black text-[#101010] mt-1 tabular-nums">
            {activeCampaigns}
          </p>
          <p className="text-xs text-neutral-600 mt-1 tabular-nums">
            {activeBanners} banners ativos na Home
          </p>
        </div>

        <div className="bg-white border border-neutral-200 rounded-lg p-5">
          <p className="text-xs text-neutral-500">Visitas / Leads (Analytics)</p>
          <p className="font-display text-lg font-bold text-neutral-500 mt-2">Indisponível</p>
          <p className="text-xs text-neutral-500 mt-1">
            Acompanhe diretamente no GA4 e RD Station após conectar as credenciais.
          </p>
        </div>
      </div>

      {/* Integration Status Summary */}
      <div className="bg-white border border-neutral-200 rounded-lg p-6 space-y-4">
        <h2 className="font-display text-base font-bold text-[#101010]">
          Status das Integrações e Canais
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 text-xs">
          <div className="p-4 bg-[#F5F5F5] rounded-md border border-neutral-200">
            <p className="font-bold text-[#101010]">RD Station Marketing</p>
            <p
              className={`mt-1.5 inline-flex items-center gap-1.5 font-semibold ${
                serverStatus.rdStationConfigured ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {serverStatus.rdStationConfigured ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Configurado ({serverStatus.rdStationMode})
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Pendente no servidor
                </>
              )}
            </p>
          </div>

          <div className="p-4 bg-[#F5F5F5] rounded-md border border-neutral-200">
            <p className="font-bold text-[#101010]">Webhook da Sol (News)</p>
            <p
              className={`mt-1.5 inline-flex items-center gap-1.5 font-semibold ${
                serverStatus.solWebhookConfigured ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {serverStatus.solWebhookConfigured ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Ativo no servidor
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Pendente (SOL_WEBHOOK_SECRET)
                </>
              )}
            </p>
          </div>

          <div className="p-4 bg-[#F5F5F5] rounded-md border border-neutral-200">
            <p className="font-bold text-[#101010]">Meta Pixel</p>
            <p
              className={`mt-1.5 inline-flex items-center gap-1.5 font-semibold ${
                integrationSettings.metaPixelId ? 'text-emerald-700' : 'text-neutral-500'
              }`}
            >
              {integrationSettings.metaPixelId
                ? `ID (${integrationSettings.metaPixelId})`
                : 'Não configurado'}
            </p>
          </div>

          <div className="p-4 bg-[#F5F5F5] rounded-md border border-neutral-200">
            <p className="font-bold text-[#101010]">GA4 / GTM</p>
            <p
              className={`mt-1.5 font-semibold ${
                integrationSettings.ga4MeasurementId || integrationSettings.gtmContainerId
                  ? 'text-emerald-700'
                  : 'text-neutral-500'
              }`}
            >
              {integrationSettings.ga4MeasurementId ||
                integrationSettings.gtmContainerId ||
                'Não configurado'}
            </p>
          </div>

          <div className="p-4 bg-[#F5F5F5] rounded-md border border-neutral-200">
            <p className="font-bold text-[#101010]">WhatsApp Central</p>
            <p
              className={`mt-1.5 font-semibold ${
                siteSettings.whatsappNumber ? 'text-emerald-700' : 'text-amber-700'
              }`}
            >
              {siteSettings.whatsappNumber || 'Não cadastrado'}
            </p>
          </div>
        </div>
      </div>

      {/* Explicit Demo Content Management (Admin / Gestor) */}
      {(role === 'admin' || role === 'gestor') && (
        <div className="bg-white border border-neutral-200 rounded-lg p-6 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-base font-bold text-[#101010]">
                Conteúdos Demonstrativos do Banco de Dados
              </h2>
              <p className="text-xs text-neutral-600 max-w-2xl leading-relaxed">
                O portal exibe modelos demonstrativos até que a equipe grave seus registros reais no
                Firestore. Você pode importar os modelos iniciais para editá-los ou remover todos os
                itens demonstrativos antes do lançamento oficial.
              </p>
            </div>
            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                disabled={busy}
                onClick={() => void handleSeedDemo()}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold bg-[#101010] hover:bg-[#FF7900] text-white rounded-md transition-colors cursor-pointer disabled:opacity-50"
              >
                {busy ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Database className="w-3.5 h-3.5" />}
                Importar modelos editáveis
              </button>
              {role === 'admin' && hasDemoItems && (
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handlePurgeDemo()}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold border border-red-300 text-red-700 hover:bg-red-50 rounded-md transition-colors cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  Remover todos os demonstrativos
                </button>
              )}
            </div>
          </div>
          {feedback && <p className="text-xs font-semibold text-[#FF7900]">{feedback}</p>}
        </div>
      )}

      {/* Recent Administrative Audit Trail */}
      {(role === 'admin' || role === 'gestor') && (
        <div className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-neutral-200">
            <h2 className="font-display text-base font-bold text-[#101010]">
              Registro Recente de Auditoria
            </h2>
          </div>
          {auditLogs.length === 0 ? (
            <p className="p-6 text-xs text-neutral-500">
              Nenhuma alteração administrativa registrada ainda nesta base.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-[#F5F5F5] text-neutral-600 border-b border-neutral-200">
                  <tr>
                    <th className="py-2.5 px-4 font-semibold">Ação</th>
                    <th className="py-2.5 px-4 font-semibold">Módulo</th>
                    <th className="py-2.5 px-4 font-semibold">Resumo</th>
                    <th className="py-2.5 px-4 font-semibold">Responsável</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {auditLogs.slice(0, 10).map((log) => (
                    <tr key={log.id} className="hover:bg-neutral-50">
                      <td className="py-2.5 px-4 font-semibold text-[#101010]">{log.action}</td>
                      <td className="py-2.5 px-4 text-neutral-600">{log.collectionName}</td>
                      <td className="py-2.5 px-4 text-neutral-800">{log.summary}</td>
                      <td className="py-2.5 px-4 text-neutral-500">
                        {log.actorEmail} ({log.actorRole})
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
