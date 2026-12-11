import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { LeadCaptureForm } from '../components/LeadCaptureForm';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { usePortal } from '../context/PortalContext';
import { BRAND_IMAGES } from '../data/defaults';

const POR_QUE_SER_TIGER = [
  {
    title: 'Ganhe por resultado',
    description:
      'Comissão de até 3% sobre o valor da venda. Quanto mais você se prepara e atende bem, mais cresce o seu ganho.',
  },
  {
    title: 'Seu CRECI, com apoio',
    description:
      'Ainda não tem registro? Orientamos você em cada etapa para conquistar o CRECI e começar a atuar.',
  },
  {
    title: 'Método, não improviso',
    description:
      'Treinamento, funil digital e atendimento consultivo. Você não vende sozinho: tem processo e equipe ao seu lado.',
  },
];

const COMO_ENTRAR = [
  'Preencha o formulário e conte um pouco sobre você.',
  'Converse com nossa equipe e conheça o método.',
  'Comece sua formação e dê o primeiro passo rumo ao CRECI.',
];

const RECRUITMENT_FAQ = [
  {
    q: 'Preciso já ter experiência no setor para manifestar interesse?',
    a: 'Não obrigatoriamente. Tanto corretores experientes quanto profissionais em transição de carreira interessados em atuar com empreendimentos da VIC Engenharia podem preencher o formulário para avaliação.',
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
  const { integrationSettings } = usePortal();
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  return (
    <>
      <SeoHead
        title="Seja um Tiger | Carreira como corretor"
        description="Comissão de até 3% sobre o valor da venda e apoio para tirar o seu CRECI. Entre para a BARUK TIGERS, equipe de corretores dos empreendimentos da VIC Engenharia, com método, treinamento e estrutura digital."
        ogImage={BRAND_IMAGES.recruitmentTiger}
        contentName="seja_um_tiger"
        contentCategory="recrutamento"
      />

      {/* Recruitment Hero */}
      <section className="relative bg-[#101010] text-white overflow-hidden border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
            <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
              <p className="text-xs font-semibold tracking-[0.16em] text-[#FF7900]">
                SEJA UM TIGER · CARREIRA COMO CORRETOR
              </p>
              <h1
                className="font-display font-black tracking-tight leading-[1.06]"
                style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.9rem)' }}
              >
                Comissão de até 3%. Seu CRECI com a gente.
              </h1>
              <p className="text-base sm:text-lg text-white/80 leading-relaxed max-w-2xl">
                Entre para a BARUK TIGERS, equipe de corretores dos empreendimentos da VIC
                Engenharia. Você começa com método, treinamento e estrutura digital, e nós
                ajudamos você a tirar o seu CRECI para atuar com segurança.
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <a
                  href="#candidatura"
                  className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors"
                >
                  QUERO SER TIGER →
                </a>
                <a
                  href="#como-entrar"
                  className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-bold border border-white/25 hover:border-[#FF7900] text-white rounded-md transition-colors"
                >
                  SAIBA COMO FUNCIONA
                </a>
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="h-full min-h-[260px] rounded-lg overflow-hidden border border-white/15">
                <SafeImage
                  src={BRAND_IMAGES.recruitmentTiger}
                  alt="BARUK TIGERS — Carreira e Recrutamento"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Por que ser um Tiger */}
      <section className="bg-white py-16 sm:py-24 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#101010]">
            Por que ser um Tiger
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mt-8">
            {POR_QUE_SER_TIGER.map((item, idx) => (
              <div
                key={item.title}
                className="p-6 bg-[#F5F5F5] border border-neutral-200 rounded-lg space-y-3"
              >
                <span className="inline-flex w-10 h-10 rounded-full bg-[#101010] text-[#FF7900] font-display font-black items-center justify-center">
                  {idx + 1}
                </span>
                <h3 className="font-display text-base font-extrabold text-[#101010]">
                  {item.title}
                </h3>
                <p className="text-sm text-neutral-600 leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Faça a conta */}
      <section className="bg-[#F5F5F5] py-16 sm:py-24 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-4">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#101010]">
              Faça a conta
            </h2>
            <p className="text-sm sm:text-base text-neutral-600">
              Veja como a comissão funciona
            </p>
            <p className="text-base sm:text-lg text-neutral-800 leading-relaxed">
              Em uma venda de <strong className="text-[#101010]">R$ 283 mil</strong>, a comissão
              de 3% representa cerca de{' '}
              <strong className="font-display text-2xl sm:text-3xl font-black text-[#FF7900]">
                R$ 8.500
              </strong>
              .
            </p>
            <p className="text-xs text-neutral-500">Exemplo ilustrativo de cálculo.</p>
          </div>
        </div>
      </section>

      {/* Como entrar (3 passos) */}
      <section id="como-entrar" className="bg-white py-16 sm:py-24 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#101010]">
            Como entrar (3 passos)
          </h2>
          <ol className="mt-10 space-y-6 max-w-4xl">
            {COMO_ENTRAR.map((step, idx) => (
              <li key={idx} className="flex gap-4 sm:gap-6">
                <span className="shrink-0 w-10 h-10 rounded-full bg-[#101010] text-[#FF7900] font-display font-black flex items-center justify-center">
                  {idx + 1}
                </span>
                <p className="text-sm sm:text-base text-neutral-700 leading-relaxed pt-1.5">
                  {step}
                </p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Chamada final + nota legal */}
      <section className="bg-[#101010] text-white py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-6">
            <h2 className="font-display text-2xl sm:text-4xl font-black leading-tight">
              Grandes conquistas começam com uma decisão. A sua pode ser agora.
            </h2>
            <div>
              <a
                href="#candidatura"
                className="inline-flex items-center justify-center px-6 py-3.5 text-sm font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors"
              >
                QUERO SER TIGER →
              </a>
            </div>
            <p className="text-sm text-white/60 leading-relaxed max-w-2xl mx-auto pt-4">
              Comissão de até 3% sobre o valor da venda, conforme a política comercial vigente do
              empreendimento. O valor de R$ 8.500 é um exemplo ilustrativo de cálculo e não
              representa garantia de ganhos. Os resultados variam conforme o desempenho individual.
              A obtenção do CRECI depende dos requisitos legais e da aprovação do conselho
              regional.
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
                    className="w-full px-4 py-3 text-left flex items-center justify-between gap-3 text-xs font-semibold text-white cursor-pointer"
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
              submitLabel="Enviar candidatura"
              darkSurface
            />
          </div>
        </div>
      </section>
    </>
  );
}
