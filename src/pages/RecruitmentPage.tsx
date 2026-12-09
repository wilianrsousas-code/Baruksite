import { useState } from 'react';
import { ChevronDown, Compass, MessageCircle, Shield, Target, Users } from 'lucide-react';
import { LeadCaptureForm } from '../components/LeadCaptureForm';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { usePortal } from '../context/PortalContext';
import { BRAND_IMAGES } from '../data/defaults';
import { buildWhatsAppHref, trackEvent } from '../services/tracking';

const CULTURE_PILLARS = [
  {
    icon: Target,
    title: 'Processo e Método',
    description:
      'Rotina comercial estruturada, acompanhamento disciplinado de oportunidades e foco em atendimento consultivo.',
  },
  {
    icon: Users,
    title: 'Desenvolvimento Humano',
    description:
      'Ambiente colaborativo com gestão comercial próxima, voltado à evolução técnica e profissional contínua dos corretores.',
  },
  {
    icon: Compass,
    title: 'Atuação Estruturada',
    description:
      'Apoio de presença digital, campanhas de geração de leads e integração ao RD Station para potencializar sua rotina comercial.',
  },
  {
    icon: Shield,
    title: 'Ética e Respeito',
    description:
      'Processo seletivo transparente, inclusivo e baseado em compromisso, postura profissional e foco em crescimento.',
  },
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
  const { siteSettings, integrationSettings, cookieConsent } = usePortal();
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const waRecruitmentHref = buildWhatsAppHref(
    siteSettings.whatsappNumber,
    'Olá! Acessei a página Seja um Tiger no portal BARUK TIGERS e tenho interesse em atuar como corretor na equipe.'
  );

  return (
    <>
      <SeoHead
        title="Seja um Tiger | Recrutamento"
        description="Desenvolva sua carreira no mercado imobiliário com a equipe BARUK TIGERS. Envie sua manifestação de interesse no funil exclusivo de talentos."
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
                CARREIRA IMOBILIÁRIA · BARUK TIGERS
              </p>
              <h1
                className="font-display font-black tracking-tight leading-[1.06]"
                style={{ fontSize: 'clamp(2.25rem, 4.5vw, 3.9rem)' }}
              >
                SEJA UM TIGER VOCÊ TAMBÉM!
              </h1>
              <p className="text-base sm:text-lg text-white/80 leading-relaxed max-w-2xl">
                Desenvolva sua carreira na equipe comercial de corretores vinculada à VIC Engenharia,
                movida por foco, propósito, estratégia e conquista.
              </p>
              <div className="pt-2 flex flex-col sm:flex-row sm:flex-wrap gap-3">
                <a
                  href="#candidatura"
                  className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 min-h-[44px] text-sm font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors"
                >
                  Manifestar interesse agora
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
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[44px] text-sm font-bold border border-white/25 hover:border-[#FF7900] text-white rounded-md transition-colors"
                  >
                    <MessageCircle className="w-4 h-4 text-[#FF7900]" />
                    Falar no WhatsApp da gestão
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-5">
              <div className="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[300px] rounded-lg overflow-hidden border border-white/15">
                <SafeImage
                  src={BRAND_IMAGES.recruitmentTiger}
                  alt="BARUK TIGERS — Carreira e Recrutamento"
                  priority
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Culture & Profile */}
      <section className="bg-white py-16 sm:py-24 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {CULTURE_PILLARS.map((item) => {
              const Icon = item.icon;
              return (
                <div
                  key={item.title}
                  className="p-6 bg-[#F5F5F5] border border-neutral-200 rounded-lg space-y-3"
                >
                  <Icon className="w-6 h-6 text-[#FF7900]" strokeWidth={1.75} />
                  <h2 className="font-display text-base font-extrabold text-[#101010]">
                    {item.title}
                  </h2>
                  <p className="text-sm text-neutral-600 leading-relaxed">{item.description}</p>
                </div>
              );
            })}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 pt-8 border-t border-neutral-200">
            <div className="space-y-4">
              <h2 className="font-display text-2xl font-extrabold text-[#101010]">
                Perfil dos profissionais que procuramos
              </h2>
              <ul className="space-y-2.5 text-sm sm:text-base text-neutral-700 leading-relaxed">
                <li>— Comprometimento com disciplina, pontualidade e aprendizado contínuo.</li>
                <li>— Comunicação clara, escuta ativa e respeito ao sonho de cada cliente.</li>
                <li>— Interesse em atuar com método comercial e ferramentas digitais.</li>
                <li>— Espírito de equipe, ética profissional e disposição para construir resultados consistentes.</li>
              </ul>
            </div>

            <div className="space-y-4">
              <h2 className="font-display text-2xl font-extrabold text-[#101010]">
                Oportunidades comerciais e transparência
              </h2>
              <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
                A atuação comercial na equipe BARUK TIGERS envolve dedicação, domínio sobre os
                empreendimentos da VIC Engenharia e atendimento estruturado com apoio do RD Station.
              </p>
              <p className="text-xs text-neutral-500 leading-relaxed">
                Nota de transparência: não prometemos ganhos fixos, ingresso automático ou
                benefícios não aprovados pela gestão. O processo respeita integralmente a
                diversidade e a legislação vigente.
              </p>
            </div>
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
              submitLabel="Enviar candidatura"
              darkSurface
            />
          </div>
        </div>
      </section>
    </>
  );
}
