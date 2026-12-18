import { useState } from 'react';
import {
  ArrowRight,
  Award,
  Calculator,
  ChevronDown,
  Compass,
  MessageCircle,
  TrendingUp,
} from 'lucide-react';
import { LeadCaptureForm } from '../components/LeadCaptureForm';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { usePortal } from '../context/PortalContext';
import { BRAND_IMAGES } from '../data/defaults';
import { buildWhatsAppHref, trackEvent } from '../services/tracking';

const WHY_TIGER_PILLARS = [
  {
    index: '1.',
    icon: TrendingUp,
    title: 'Ganhe por resultado',
    description:
      'Comissão de até 3% sobre o valor da venda. Quanto mais você se prepara e atende bem, mais cresce o seu ganho.',
  },
  {
    index: '2.',
    icon: Award,
    title: 'Seu CRECI, com apoio',
    description:
      'Ainda não tem registro? Orientamos você em cada etapa para conquistar o CRECI e começar a atuar.',
  },
  {
    index: '3.',
    icon: Compass,
    title: 'Método, não improviso',
    description:
      'Treinamento, funil digital e atendimento consultivo. Você não vende sozinho: tem processo e equipe ao seu lado.',
  },
];

const HOW_TO_JOIN_STEPS = [
  {
    step: '01.',
    title: 'Preencha o formulário',
    description: 'Preencha o formulário e conte um pouco sobre você.',
  },
  {
    step: '02.',
    title: 'Converse com nossa equipe',
    description: 'Converse com nossa equipe e conheça o método.',
  },
  {
    step: '03.',
    title: 'Comece sua formação',
    description: 'Comece sua formação e dê o primeiro passo rumo ao CRECI.',
  },
];

const RECRUITMENT_FAQ = [
  {
    q: 'Preciso já ter CRECI ou experiência no setor para me candidatar?',
    a: 'Não obrigatoriamente. Tanto corretores experientes quanto profissionais em transição de carreira interessados em atuar com os empreendimentos da VIC Engenharia podem se inscrever. Orientamos você em cada etapa para conquistar o CRECI.',
  },
  {
    q: 'Quais documentos são solicitados nesta primeira etapa?',
    a: 'Nenhum documento pessoal sensível é solicitado neste formulário. Em conformidade com a LGPD, não pedimos CPF, RG, dados bancários ou informações pessoais desnecessárias na etapa inicial.',
  },
  {
    q: 'O envio do formulário garante ingresso imediato?',
    a: 'O formulário registra sua manifestação de interesse em integrar a equipe comercial de corretores BARUK TIGERS. Todas as candidaturas passam por avaliação da gestão para agendamento de conversa e alinhamento dos próximos passos.',
  },
];

export function RecruitmentPage() {
  const { siteSettings, integrationSettings, cookieConsent } = usePortal();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const waRecruitmentHref = buildWhatsAppHref(
    siteSettings.whatsappNumber,
    'Olá! Acessei a página Seja um Tiger no portal BARUK TIGERS e tenho interesse em atuar como corretor na equipe.'
  );

  return (
    <>
      <SeoHead
        title="Seja um Tiger | Carreira como Corretor"
        description="Entre para a BARUK TIGERS, equipe de corretores dos empreendimentos da VIC Engenharia. Comissão de até 3%, método, treinamento e apoio para tirar seu CRECI."
        ogImage={BRAND_IMAGES.recruitmentTiger}
        contentName="seja_um_tiger"
        contentCategory="recrutamento"
      />

      {/* Hero: Seja um Tiger */}
      <section className="relative bg-[#101010] text-white overflow-hidden border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold tracking-[0.16em] text-[#FF7900]">
                SEJA UM TIGER · CARREIRA COMO CORRETOR
              </p>
              <h1
                className="font-display font-black tracking-tight leading-[1.06]"
                style={{ fontSize: 'clamp(2.2rem, 4.4vw, 3.75rem)' }}
              >
                Comissão de até 3%. Seu CRECI com a gente.
              </h1>
              <p className="text-base sm:text-lg text-white/80 leading-relaxed max-w-2xl">
                Entre para a BARUK TIGERS, equipe de corretores dos empreendimentos da VIC
                Engenharia. Você começa com método, treinamento e estrutura digital, e nós ajudamos
                você a tirar o seu CRECI para atuar com segurança.
              </p>

              <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap gap-3">
                <a
                  href="#candidatura"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[44px] text-sm font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors whitespace-nowrap"
                >
                  QUERO SER TIGER
                  <ArrowRight className="w-4 h-4" />
                </a>
                <a
                  href="#como-entrar"
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[44px] text-sm font-bold border border-white/25 hover:border-[#FF7900] text-white rounded-md transition-colors whitespace-nowrap"
                >
                  SAIBA COMO FUNCIONA
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[300px] rounded-lg overflow-hidden border border-white/15">
                <SafeImage
                  src={BRAND_IMAGES.recruitmentTiger}
                  alt="BARUK TIGERS — Carreira como Corretor"
                  priority
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bloco: Por que ser um Tiger */}
      <section className="bg-white py-16 sm:py-24 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#FF7900] mb-2">
              POR QUE SER UM TIGER
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#101010] tracking-tight">
              Estrutura real para construir resultados consistentes
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {WHY_TIGER_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 sm:p-7 bg-[#F5F5F5] border border-neutral-200 rounded-lg space-y-3 flex flex-col"
                >
                  <div className="flex items-center justify-between">
                    <Icon className="w-6 h-6 text-[#FF7900]" strokeWidth={1.75} />
                    <span className="font-display text-sm font-black text-[#FF7900] tabular-nums">
                      {item.index}
                    </span>
                  </div>
                  <h3 className="font-display text-lg font-extrabold text-[#101010]">
                    {item.title}
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Bloco: Faça a conta */}
      <section className="bg-[#101010] text-white py-16 sm:py-20 border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="bg-[#1C1C1E] border border-white/10 rounded-lg p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.16em] text-[#FF7900]">
                <Calculator className="w-4 h-4" />
                FAÇA A CONTA
              </p>
              <h2 className="font-display text-2xl sm:text-4xl font-black tracking-tight">
                Veja como a comissão funciona
              </h2>
              <p className="text-base sm:text-lg text-white/85 leading-relaxed">
                Em uma venda de <strong className="text-white">R$ 283 mil</strong>, a comissão de{' '}
                <strong className="text-[#FF7900]">3%</strong> representa cerca de{' '}
                <strong className="text-white">R$ 8.500</strong>.
              </p>
              <p className="text-xs text-white/60">Exemplo ilustrativo de cálculo.</p>
            </div>

            <div className="lg:col-span-5 grid grid-cols-3 gap-3 text-center">
              <div className="p-4 rounded-md bg-[#101010] border border-white/10">
                <p className="text-[11px] text-white/60">Venda exemplo</p>
                <p className="font-display text-lg sm:text-xl font-black text-white mt-1 tabular-nums">
                  R$ 283 mil
                </p>
              </div>
              <div className="p-4 rounded-md bg-[#101010] border border-white/10">
                <p className="text-[11px] text-white/60">Comissão</p>
                <p className="font-display text-lg sm:text-xl font-black text-[#FF7900] mt-1 tabular-nums">
                  até 3%
                </p>
              </div>
              <div className="p-4 rounded-md bg-[#FF7900]/15 border border-[#FF7900]/50">
                <p className="text-[11px] text-white/80">Estimativa</p>
                <p className="font-display text-lg sm:text-xl font-black text-white mt-1 tabular-nums">
                  ~R$ 8.500
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Bloco: Como entrar (3 passos) + Chamada final + Nota legal */}
      <section id="como-entrar" className="bg-[#F5F5F5] py-16 sm:py-24 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#FF7900] mb-2">
              COMO ENTRAR · 3 PASSOS
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#101010] tracking-tight">
              Seu caminho até a equipe BARUK TIGERS
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {HOW_TO_JOIN_STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-white border border-neutral-200 rounded-lg p-6 sm:p-7 space-y-2.5"
              >
                <span className="font-display text-sm font-black text-[#FF7900] tabular-nums">
                  {item.step}
                </span>
                <h3 className="font-display text-lg font-extrabold text-[#101010]">{item.title}</h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>

          {/* Chamada final */}
          <div className="bg-[#101010] text-white rounded-lg p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#FF7900]">
                DECISÃO DE CARREIRA
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-black leading-tight">
                Grandes conquistas começam com uma decisão. A sua pode ser agora.
              </h2>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 shrink-0">
              <a
                href="#candidatura"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[44px] text-sm font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors whitespace-nowrap"
              >
                QUERO SER TIGER
                <ArrowRight className="w-4 h-4" />
              </a>
              {waRecruitmentHref && (
                <a
                  href={waRecruitmentHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent('WhatsAppClick', cookieConsent, {
                      contentName: 'recrutamento_seja_um_tiger',
                      contentCategory: 'recrutamento',
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[44px] text-sm font-bold border border-white/25 hover:border-[#FF7900] text-white rounded-md transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-[#FF7900]" />
                  WhatsApp
                </a>
              )}
            </div>
          </div>

          {/* Nota legal legível */}
          <div className="bg-white border border-neutral-200 rounded-lg p-5 sm:p-6">
            <p className="text-xs sm:text-sm text-neutral-700 leading-relaxed">
              <strong className="text-[#101010]">Nota legal:</strong> Comissão de até 3% sobre o
              valor da venda, conforme a política comercial vigente do empreendimento. O valor de
              R$ 8.500 é um exemplo ilustrativo de cálculo e não representa garantia de ganhos. Os
              resultados variam conforme o desempenho individual. A obtenção do CRECI depende dos
              requisitos legais e da aprovação do conselho regional.
            </p>
          </div>
        </div>
      </section>

      {/* Recruitment Form (Funil B — Completely Separated from Real Estate Leads) */}
      <section id="candidatura" className="bg-[#101010] text-white py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-5">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#FF7900]">
              FUNIL EXCLUSIVO DE TALENTOS
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-black leading-tight">
              Dê o primeiro passo para integrar a BARUK TIGERS.
            </h2>
            <p className="text-sm sm:text-base text-white/75 leading-relaxed">
              Preencha suas informações iniciais. Sua candidatura é direcionada a um fluxo exclusivo
              de recrutamento, totalmente separado dos atendimentos a compradores de imóveis.
            </p>
            <div className="pt-4 border-t border-white/15 space-y-3">
              <p className="text-xs font-bold text-white">Perguntas frequentes</p>
              {RECRUITMENT_FAQ.map((item, idx) => (
                <div key={idx} className="border border-white/10 rounded-md bg-[#1C1C1E]">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                    aria-expanded={openFaq === idx}
                    className="w-full px-4 py-3 min-h-[44px] text-left flex items-center justify-between gap-3 text-xs font-semibold text-white cursor-pointer"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#FF7900] shrink-0 transition-transform ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <p className="px-4 pb-3.5 text-xs text-white/70 leading-relaxed">{item.a}</p>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 bg-[#1C1C1E] border border-white/10 rounded-lg p-6 sm:p-8">
            <LeadCaptureForm
              funnel="recruitment"
              conversionIdentifier={integrationSettings.rdEventRecruitment}
              campaignTag="seja_um_tiger"
              title="Manifestação de interesse profissional"
              subtitle="Leva menos de 2 minutos. Todos os campos com * são obrigatórios."
              submitLabel="QUERO SER TIGER"
              darkSurface
            />
          </div>
        </div>
      </section>
    </>
  );
}
