import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Building2,
  Copy,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  Link2,
  Lock,
  LogOut,
  Megaphone,
  Monitor,
  Settings,
  Shield,
} from 'lucide-react';
import { BrandLogo } from '../../components/BrandLogo';
import { SeoHead } from '../../components/SeoHead';
import { usePortal } from '../../context/PortalContext';
import {
  fetchAllStaffCollection,
  fetchRecentAuditLogs,
} from '../../services/cms';
import {
  fetchServerDispatchLogs,
  fetchServerIntegrationStatus,
  type ServerDispatchLog,
} from '../../services/leads';
import { fetchSolInbox } from '../../services/sol';
import type {
  Article,
  AuditLog,
  Banner,
  BuyerGuideItem,
  Campaign,
  Development,
  MediaItem,
  ServerIntegrationStatus,
  SolInboxArticle,
  StaffUser,
} from '../../types/baruk';
import { AdminArticlesTab } from './AdminArticlesTab';
import {
  AdminBannersTab,
  AdminCampaignsTab,
  AdminMediaTab,
} from './AdminCatalogModulesTab';
import { AdminDashboardTab } from './AdminDashboardTab';
import { AdminDevelopmentsTab } from './AdminDevelopmentsTab';
import {
  AdminIntegrationsTab,
  AdminSettingsTab,
  AdminUsersTab,
} from './AdminSystemTab';

type AdminTab =
  | 'dashboard'
  | 'developments'
  | 'articles'
  | 'campaigns'
  | 'banners'
  | 'media'
  | 'integrations'
  | 'settings'
  | 'users';

export function AdminPage() {
  const {
    authReady,
    firebaseUser,
    staffRole,
    siteSettings,
    integrationSettings,
    signInAdminWithGoogle,
    signOutAdmin,
    refreshPublicData,
  } = usePortal();

  const [activeTab, setActiveTab] = useState<AdminTab>('dashboard');
  const [authError, setAuthError] = useState('');
  const [copiedUid, setCopiedUid] = useState(false);

  // Live Firestore collections (admin view — includes drafts & archived)
  const [developments, setDevelopments] = useState<Development[]>([]);
  const [articles, setArticles] = useState<Article[]>([]);
  const [solInbox, setSolInbox] = useState<SolInboxArticle[]>([]);
  const [buyerGuides, setBuyerGuides] = useState<BuyerGuideItem[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [banners, setBanners] = useState<Banner[]>([]);
  const [mediaItems, setMediaItems] = useState<MediaItem[]>([]);
  const [staffUsers, setStaffUsers] = useState<StaffUser[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>([]);
  const [dispatchLogs, setDispatchLogs] = useState<ServerDispatchLog[]>([]);
  const [serverStatus, setServerStatus] = useState<ServerIntegrationStatus>({
    rdStationConfigured: false,
    rdStationMode: 'not_configured',
    metaCapiConfigured: false,
    appUrlConfigured: false,
    solWebhookConfigured: false,
  });

  const loadAdminData = useCallback(async () => {
    if (!staffRole) return;

    const status = await fetchServerIntegrationStatus();
    setServerStatus(status);

    const tasks: Promise<void>[] = [
      fetchAllStaffCollection<Development>('developments').then(setDevelopments).catch(() => {}),
      fetchAllStaffCollection<Article>('articles').then(setArticles).catch(() => {}),
      fetchSolInbox().then(setSolInbox).catch(() => {}),
      fetchAllStaffCollection<BuyerGuideItem>('buyer_guides').then(setBuyerGuides).catch(() => {}),
      fetchAllStaffCollection<Campaign>('campaigns').then(setCampaigns).catch(() => {}),
      fetchAllStaffCollection<Banner>('banners').then(setBanners).catch(() => {}),
      fetchAllStaffCollection<MediaItem>('media').then(setMediaItems).catch(() => {}),
    ];

    if (staffRole === 'admin' || staffRole === 'gestor') {
      tasks.push(
        fetchRecentAuditLogs().then(setAuditLogs).catch(() => {}),
        fetchServerDispatchLogs().then(setDispatchLogs).catch(() => {})
      );
    }

    if (staffRole === 'admin') {
      tasks.push(
        fetchAllStaffCollection<StaffUser>('users').then(setStaffUsers).catch(() => {})
      );
    }

    await Promise.all(tasks);
    await refreshPublicData();
  }, [staffRole, refreshPublicData]);

  useEffect(() => {
    if (authReady && staffRole) {
      void loadAdminData();
    }
  }, [authReady, staffRole, loadAdminData]);

  const handleGoogleLogin = async () => {
    setAuthError('');
    try {
      await signInAdminWithGoogle();
    } catch (err) {
      setAuthError(
        err instanceof Error
          ? err.message
          : 'Não foi possível concluir o login com Google.'
      );
    }
  };

  // Loading auth state
  if (!authReady) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#101010] text-white">
        <SeoHead title="BARUK ADMIN" description="Painel administrativo BARUK TIGERS." noIndex />
        <p className="text-sm text-white/70">Verificando credenciais administrativas...</p>
      </div>
    );
  }

  // Unauthenticated Login Gate
  if (!firebaseUser) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#101010] text-white p-6 tiger-stripe-pattern">
        <SeoHead title="Acesso BARUK ADMIN" description="Login administrativo protegido." noIndex />
        <div className="max-w-md w-full bg-[#1C1C1E] border border-white/15 rounded-lg p-8 space-y-6">
          <BrandLogo variant="dark" />
          <div className="space-y-2">
            <h1 className="font-display text-2xl font-extrabold">BARUK ADMIN</h1>
            <p className="text-xs text-white/70 leading-relaxed">
              Área administrativa restrita para Administradores, Gestores e Editores autorizados da
              equipe BARUK TIGERS.
            </p>
          </div>

          {authError && (
            <p className="text-xs text-red-400 bg-red-500/10 border border-red-500/30 rounded p-3">
              {authError}
            </p>
          )}

          <button
            type="button"
            onClick={() => void handleGoogleLogin()}
            className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-sm font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors cursor-pointer"
          >
            <Lock className="w-4 h-4" />
            Entrar com Conta Google Autorizada
          </button>

          <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-white/60">
            <span>Cadastro público desabilitado</span>
            <Link to="/" className="hover:text-white">
              Voltar ao portal →
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Signed in, but not authorized in /users/{uid}
  if (!staffRole) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#101010] text-white p-6">
        <SeoHead title="Acesso Restrito — BARUK ADMIN" description="Acesso pendente." noIndex />
        <div className="max-w-lg w-full bg-[#1C1C1E] border border-white/15 rounded-lg p-8 space-y-5">
          <BrandLogo variant="dark" />
          <h1 className="font-display text-xl font-extrabold">Acesso pendente de autorização</h1>
          <p className="text-sm text-white/75 leading-relaxed">
            Sua conta Google (<strong>{firebaseUser.email}</strong>) está autenticada, mas ainda não
            possui um perfil administrativo ativo (Administrador, Gestor ou Editor). Solicite a
            liberação ao Administrador enviando o identificador abaixo:
          </p>
          <div className="p-3 bg-[#101010] border border-white/10 rounded-md flex items-center justify-between gap-2 text-xs font-mono">
            <span className="truncate">{firebaseUser.uid}</span>
            <button
              type="button"
              onClick={async () => {
                await navigator.clipboard.writeText(firebaseUser.uid);
                setCopiedUid(true);
                setTimeout(() => setCopiedUid(false), 2000);
              }}
              className="inline-flex items-center gap-1 text-[#FF7900] shrink-0 cursor-pointer"
            >
              <Copy className="w-3.5 h-3.5" />
              {copiedUid ? 'Copiado' : 'Copiar UID'}
            </button>
          </div>
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="px-4 py-2 text-xs font-semibold border border-white/25 rounded-md hover:bg-white/10 cursor-pointer"
            >
              Sair da conta
            </button>
            <Link to="/" className="text-xs text-[#FF7900] hover:underline">
              Voltar ao portal
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const navItems: Array<{
    id: AdminTab;
    label: string;
    icon: typeof LayoutDashboard;
    roles: Array<'admin' | 'gestor' | 'editor'>;
  }> = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, roles: ['admin', 'gestor', 'editor'] },
    { id: 'developments', label: 'Empreendimentos', icon: Building2, roles: ['admin', 'gestor'] },
    { id: 'articles', label: 'BARUK NEWS & Guia', icon: FileText, roles: ['admin', 'gestor', 'editor'] },
    { id: 'campaigns', label: 'Campanhas & LPs', icon: Megaphone, roles: ['admin', 'gestor'] },
    { id: 'banners', label: 'Banners', icon: Monitor, roles: ['admin', 'gestor'] },
    { id: 'media', label: 'Biblioteca de Mídia', icon: ImageIcon, roles: ['admin', 'gestor', 'editor'] },
    { id: 'integrations', label: 'Integrações', icon: Link2, roles: ['admin'] },
    { id: 'settings', label: 'Configurações', icon: Settings, roles: ['admin'] },
    { id: 'users', label: 'Usuários & Permissões', icon: Shield, roles: ['admin'] },
  ];

  const allowedNav = navItems.filter((item) => item.roles.includes(staffRole));
  const currentTabLabel = allowedNav.find((n) => n.id === activeTab)?.label || 'Dashboard';

  return (
    <div className="min-h-screen flex bg-[#F5F5F5] text-[#101010]">
      <SeoHead title={`BARUK ADMIN — ${currentTabLabel}`} description="Painel BARUK TIGERS" noIndex />

      {/* Sidebar */}
      <aside className="w-64 bg-[#101010] text-white hidden lg:flex flex-col border-r border-white/10 shrink-0">
        <div className="h-16 px-5 flex items-center border-b border-white/10">
          <BrandLogo variant="dark" />
        </div>
        <nav className="flex-1 p-3 space-y-1">
          {allowedNav.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            const showSolCount = item.id === 'articles' && solInbox.length > 0;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2.5 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  active
                    ? 'bg-[#FF7900] text-white'
                    : 'text-white/75 hover:bg-white/10 hover:text-white'
                }`}
              >
                <span className="flex items-center gap-3 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {showSolCount && (
                  <span
                    className={`px-1.5 py-0.5 text-[10px] font-bold rounded tabular-nums shrink-0 ${
                      active ? 'bg-white text-[#FF7900]' : 'bg-[#FF7900] text-white'
                    }`}
                  >
                    {solInbox.length}
                  </span>
                )}
              </button>
            );
          })}
        </nav>
        <div className="p-4 border-t border-white/10 space-y-2 text-xs">
          <p className="text-white/90 font-semibold truncate">{firebaseUser.email}</p>
          <p className="text-[#FF7900] font-semibold">Perfil: {staffRole}</p>
          <div className="flex items-center justify-between pt-2">
            <Link to="/" className="text-white/65 hover:text-white">
              Ver site
            </Link>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="inline-flex items-center gap-1 text-white/65 hover:text-white cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sair
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-neutral-200 px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 text-xs text-neutral-500 min-w-0">
            <span className="font-bold text-[#101010] whitespace-nowrap">BARUK ADMIN</span>
            <span>/</span>
            <span className="truncate font-medium text-neutral-700">{currentTabLabel}</span>
          </div>

          {/* Mobile Tab Switcher */}
          <div className="flex items-center gap-3">
            <select
              aria-label="Selecionar módulo administrativo"
              value={activeTab}
              onChange={(e) => setActiveTab(e.target.value as AdminTab)}
              className="lg:hidden px-2.5 py-1.5 text-xs border border-neutral-300 rounded-md bg-white"
            >
              {allowedNav.map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                </option>
              ))}
            </select>

            <Link
              to="/"
              className="px-3 py-1.5 text-xs font-semibold border border-neutral-300 hover:border-[#101010] rounded-md whitespace-nowrap"
            >
              Abrir portal
            </Link>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-8 max-w-6xl w-full mx-auto">
          {activeTab === 'dashboard' && (
            <AdminDashboardTab
              role={staffRole}
              developments={developments}
              articles={articles}
              solInboxCount={solInbox.length}
              campaigns={campaigns}
              banners={banners}
              auditLogs={auditLogs}
              siteSettings={siteSettings}
              integrationSettings={integrationSettings}
              serverStatus={serverStatus}
              onReload={loadAdminData}
            />
          )}

          {activeTab === 'developments' && (staffRole === 'admin' || staffRole === 'gestor') && (
            <AdminDevelopmentsTab
              role={staffRole}
              developments={developments}
              onReload={loadAdminData}
            />
          )}

          {activeTab === 'articles' && (
            <AdminArticlesTab
              role={staffRole}
              articles={articles}
              solInbox={solInbox}
              serverStatus={serverStatus}
              buyerGuides={buyerGuides}
              onReload={loadAdminData}
            />
          )}

          {activeTab === 'campaigns' && (staffRole === 'admin' || staffRole === 'gestor') && (
            <AdminCampaignsTab
              role={staffRole}
              campaigns={campaigns}
              developments={developments}
              onReload={loadAdminData}
            />
          )}

          {activeTab === 'banners' && (staffRole === 'admin' || staffRole === 'gestor') && (
            <AdminBannersTab role={staffRole} banners={banners} onReload={loadAdminData} />
          )}

          {activeTab === 'media' && (
            <AdminMediaTab role={staffRole} mediaItems={mediaItems} onReload={loadAdminData} />
          )}

          {activeTab === 'integrations' && staffRole === 'admin' && (
            <AdminIntegrationsTab
              role={staffRole}
              integrationSettings={integrationSettings}
              serverStatus={serverStatus}
              dispatchLogs={dispatchLogs}
              onReload={loadAdminData}
            />
          )}

          {activeTab === 'settings' && staffRole === 'admin' && (
            <AdminSettingsTab
              role={staffRole}
              siteSettings={siteSettings}
              onReload={loadAdminData}
            />
          )}

          {activeTab === 'users' && staffRole === 'admin' && (
            <AdminUsersTab role={staffRole} staffUsers={staffUsers} onReload={loadAdminData} />
          )}
        </main>
      </div>
    </div>
  );
}
