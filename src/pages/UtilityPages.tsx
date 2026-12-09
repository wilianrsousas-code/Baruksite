import { Link, useLocation } from 'react-router-dom';
import { ArrowLeft, ArrowRight, CheckCircle2, Cookie, ShieldCheck } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';
import { usePortal } from '../context/PortalContext';

export function ThankYouPage() {
  const location = useLocation();
  const state = (location.state || {}) as { developmentName?: string };

  return (
    <section className="bg-[#101010] text-white py-24 sm:py-32 tiger-stripe-pattern">
      <SeoHead
        title="Solicitação Recebida"
        description="Confirmação de atendimento comercial BARUK TIGERS."
        noIndex
      />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center space-y-6">
        <CheckCircle2 className="w-12 h-12 text-[#FF7900] mx-auto" />
        <p className="text-xs font-semibold tracking-[0.16em] text-[#FF7900]">
          BARUK TIGERS · ATENDIMENTO COMERCIAL
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight">
          Recebemos sua solicitação.
        </h1>
        <p className="text-base text-white/80 leading-relaxed">
          {state.developmentName
            ? `Um especialista da equipe BARUK TIGERS entrará em contato para apresentar as informações e condições comerciais sobre ${state.developmentName}.`
            : 'Nossa equipe recebeu seus dados com sucesso e entrará em contato em breve para dar continuidade ao seu atendimento.'}
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-4">
          <Link
            to="/empreendimentos"
            className="inline-flex items-center gap-2 px-5 py-3 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md"
          >
            Explorar empreendimentos
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-3 text-xs font-bold border border-white/25 hover:border-white text-white rounded-md"
          >
            Voltar ao início
          </Link>
        </div>
      </div>
    </section>
  );
}

export function ThankYouCandidatePage() {
  return (
    <section className="bg-[#101010] text-white py-24 sm:py-32 tiger-stripe-pattern">
      <SeoHead
        title="Primeiro Passo Concluído | Seja um Tiger"
        description="Confirmação de manifestação de interesse profissional na equipe BARUK TIGERS."
        noIndex
      />
      <div className="max-w-2xl mx-auto px-4 sm:px-6 text-center space-y-6">
        <CheckCircle2 className="w-12 h-12 text-[#FF7900] mx-auto" />
        <p className="text-xs font-semibold tracking-[0.16em] text-[#FF7900]">
          RECRUTAMENTO · SEJA UM TIGER
        </p>
        <h1 className="font-display text-3xl sm:text-4xl font-black tracking-tight">
          PRIMEIRO PASSO CONCLUÍDO.
        </h1>
        <p className="text-base text-white/85 leading-relaxed">
          Recebemos sua manifestação de interesse. Nossa equipe avaliará suas informações e poderá
          entrar em contato para apresentar os próximos passos.
        </p>
        <p className="font-display text-sm font-extrabold tracking-widest text-[#FF7900]">
          BARUK TIGERS.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-4">
          <Link
            to="/sobre"
            className="inline-flex items-center gap-2 px-5 py-3 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md"
          >
            Conheça mais sobre nossa equipe
          </Link>
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-3 text-xs font-bold border border-white/25 hover:border-white text-white rounded-md"
          >
            Voltar ao início
          </Link>
        </div>
      </div>
    </section>
  );
}

export function PrivacyPage() {
  const { siteSettings } = usePortal();

  return (
    <section className="bg-white py-14 sm:py-20">
      <SeoHead
        title="Política de Privacidade"
        description="Política de Privacidade e diretrizes de proteção de dados (LGPD) do portal BARUK TIGERS."
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-3 pb-6 border-b border-neutral-200">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF7900]">
            <ShieldCheck className="w-4 h-4" />
            Privacidade & LGPD
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-[#101010]">
            Política de Privacidade
          </h1>
          <p className="text-xs text-neutral-500">
            Documento administrável pelo BARUK ADMIN. A versão inicial é apresentada como minuta
            sujeita à revisão jurídica e institucional.
          </p>
        </div>

        <div className="p-5 bg-[#F5F5F5] border border-neutral-200 rounded-lg space-y-2 text-xs sm:text-sm text-neutral-700 leading-relaxed">
          <p className="font-display font-bold text-[#101010]">
            Declaração de Titularidade e Proteção de Dados
          </p>
          <p>
            Este site pertence exclusivamente à equipe comercial de corretores{' '}
            <strong>BARUK TIGERS</strong> vinculada à atuação com empreendimentos da{' '}
            <strong>VIC Engenharia</strong>, com atendimento integrado ao RD Station Marketing. Não
            possui vínculo de imobiliária, construtora ou incorporadora, e — por diretriz de
            privacidade da LGPD — não exibe nomes individuais nem credenciamentos nominais de
            corretores.
          </p>
        </div>

        <div className="text-sm sm:text-base text-neutral-700 leading-relaxed whitespace-pre-line">
          {siteSettings.privacyPolicyText}
        </div>
      </div>
    </section>
  );
}

export function CookiesPage() {
  const { siteSettings, setCookieModalOpen } = usePortal();

  return (
    <section className="bg-white py-14 sm:py-20">
      <SeoHead
        title="Política de Cookies"
        description="Entenda como o portal BARUK TIGERS utiliza cookies essenciais, analíticos e de marketing sob seu consentimento."
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="space-y-3 pb-6 border-b border-neutral-200">
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FF7900]">
            <Cookie className="w-4 h-4" />
            Transparência e Consentimento
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-black text-[#101010]">
            Política de Cookies
          </h1>
          <div>
            <button
              type="button"
              onClick={() => setCookieModalOpen(true)}
              className="mt-2 inline-flex items-center gap-2 px-4 py-2 text-xs font-bold bg-[#101010] hover:bg-[#FF7900] text-white rounded-md transition-colors cursor-pointer"
            >
              Gerenciar minhas preferências de cookies
            </button>
          </div>
        </div>

        <div className="text-sm sm:text-base text-neutral-700 leading-relaxed whitespace-pre-line">
          {siteSettings.cookiePolicyText}
        </div>
      </div>
    </section>
  );
}

export function NotFoundPage() {
  return (
    <section className="bg-[#101010] text-white py-28 sm:py-36">
      <SeoHead
        title="Página não encontrada (404)"
        description="O endereço solicitado não existe no portal BARUK TIGERS."
        noIndex
      />
      <div className="max-w-xl mx-auto px-4 text-center space-y-5">
        <p className="font-display text-6xl font-black text-[#FF7900] tabular-nums">404</p>
        <h1 className="font-display text-2xl sm:text-3xl font-extrabold">
          Página não encontrada
        </h1>
        <p className="text-sm text-white/75 leading-relaxed">
          O endereço acessado não existe ou foi atualizado. Volte para a página inicial ou explore
          nosso catálogo de empreendimentos.
        </p>
        <div className="flex flex-wrap justify-center gap-3 pt-2">
          <Link
            to="/"
            className="inline-flex items-center gap-2 px-5 py-3 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md"
          >
            <ArrowLeft className="w-4 h-4" />
            Ir para o início
          </Link>
          <Link
            to="/empreendimentos"
            className="inline-flex items-center gap-2 px-5 py-3 text-xs font-bold border border-white/25 hover:border-white text-white rounded-md"
          >
            Ver empreendimentos
          </Link>
        </div>
      </div>
    </section>
  );
}
