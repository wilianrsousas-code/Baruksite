import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Compass, ShieldCheck, Target } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
import { usePortal } from '../context/PortalContext';
import { BRAND_IMAGES } from '../data/defaults';

const DNA_VALUES = [
  'Propósito',
  'Foco',
  'Estratégia',
  'Disciplina',
  'Processo',
  'União',
  'Inteligência comercial',
  'Desenvolvimento humano',
  'Excelência',
  'Conquista',
  'Resultado',
];

const OPERATION_PILLARS = [
  {
    icon: Building2,
    title: 'Atuação Vinculada à VIC Engenharia',
    description:
      'Este site representa exclusivamente a equipe comercial de corretores BARUK TIGERS na apresentação e atendimento de empreendimentos da VIC Engenharia. Não somos uma imobiliária, construtora ou incorporadora.',
  },
  {
    icon: Target,
    title: 'Processo, Foco e Resultado',
    description:
      'Trabalhamos com método comercial estruturado, atendimento consultivo transparente e clareza em todas as etapas da jornada de aquisição do imóvel.',
  },
  {
    icon: Compass,
    title: 'Captação Integrada ao RD Station',
    description:
      'Nossos formulários e campanhas digitais são integrados ao RD Station Marketing, garantindo organização, agilidade no retorno e separação rigorosa entre clientes e candidatos.',
  },
  {
    icon: ShieldCheck,
    title: 'Privacidade e Proteção (LGPD)',
    description:
      'Em conformidade com a Lei Geral de Proteção de Dados (LGPD), protegemos os dados pessoais dos nossos profissionais e não exibimos nomes individuais, fotos pessoais ou registros profissionais de corretores nesta página.',
  },
];

export function AboutPage() {
  const { siteSettings } = usePortal();

  return (
    <>
      <SeoHead
        title="Nossa Equipe"
        description="Conheça a BARUK TIGERS: equipe comercial de corretores comissionados vinculada à VIC Engenharia, guiada por foco, propósito, estratégia e conformidade com a LGPD."
        ogImage={BRAND_IMAGES.recruitmentTiger}
      />

      {/* Header Banner */}
      <section className="bg-[#101010] text-white py-16 sm:py-24 border-b border-white/10 tiger-stripe-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#FF7900]">
              NOSSA EQUIPE · EQUIPE COMERCIAL DE CORRETORES (VIC ENGENHARIA)
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight leading-tight">
              Foco no propósito. Estratégia que constrói conquistas.
            </h1>
            <p className="text-base sm:text-lg text-white/80 leading-relaxed">
              A BARUK TIGERS é uma equipe comercial de corretores vinculada à atuação com
              empreendimentos da VIC Engenharia, unindo processo, inteligência comercial e
              atendimento consultivo para transformar decisões em conquistas reais.
            </p>
          </div>
        </div>
      </section>

      {/* Manifesto & Institutional Image */}
      <section className="bg-white py-16 sm:py-24 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-stretch">
            <div className="lg:col-span-6 space-y-5">
              <p className="text-xs font-semibold text-[#FF7900]">Manifesto da Equipe</p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#101010]">
                Somos a equipe comercial BARUK TIGERS.
              </h2>
              <div className="space-y-4 text-sm sm:text-base text-neutral-700 leading-relaxed">
                <p>
                  Somos movidos por propósito, direcionados pelo foco, guiados pela estratégia e
                  comprometidos com resultados concretos.
                </p>
                <p>
                  Acreditamos que cada conquista começa com uma decisão clara, cada oportunidade
                  exige preparação técnica e cada projeto de moradia merece ser tratado com
                  responsabilidade e transparência.
                </p>
                <p>
                  Atuamos como uma equipe de corretores comissionados dedicada aos empreendimentos
                  da VIC Engenharia, conectando clientes às informações certas com apoio de
                  atendimento estruturado e ferramentas digitais integradas ao RD Station. Este
                  portal é uma iniciativa comercial da equipe e não representa o site corporativo ou
                  o RH da VIC Engenharia.
                </p>
                <p>
                  Nossa força está na união. Nossa direção está no foco e no propósito. Nossa
                  conquista está na disciplina e na execução.
                </p>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[16/10] lg:aspect-auto lg:h-full lg:min-h-[340px] rounded-lg overflow-hidden border border-neutral-200 bg-[#101010]">
                <SafeImage
                  src={BRAND_IMAGES.recruitmentTiger}
                  alt="Tigre em obsidiana — identidade visual da equipe comercial BARUK TIGERS"
                  priority
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          </div>

          {/* Missão, Visão e DNA */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-16 mt-16 border-t border-neutral-200">
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#101010] mb-2">Missão</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Atender compradores e famílias interessados nos empreendimentos da VIC Engenharia
                com transparência, preparo técnico e agilidade, enquanto desenvolvemos corretores
                éticos e orientados a processo e resultado.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#101010] mb-2">Visão</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Consolidar a BARUK TIGERS como equipe comercial de alta performance em organização
                de processos, inteligência digital e qualidade no atendimento consultivo.
              </p>
            </div>
            <div>
              <h3 className="font-display text-lg font-extrabold text-[#101010] mb-2">
                DNA da Equipe
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                {DNA_VALUES.join(' · ')}
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Posicionamento Claro, Operação e Proteção LGPD */}
      <section className="bg-[#F5F5F5] py-16 sm:py-24">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#FF7900] mb-2">
                Posicionamento & Governança
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#101010]">
                Transparência sobre quem somos e como atuamos
              </h2>
            </div>
            <Link
              to="/seja-um-tiger"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#FF7900] hover:text-[#FF5100] whitespace-nowrap"
            >
              Quer integrar nossa equipe?
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {OPERATION_PILLARS.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <div
                  key={pillar.title}
                  className="bg-white border border-neutral-200 rounded-lg p-6 sm:p-7 space-y-3"
                >
                  <Icon className="w-6 h-6 text-[#FF7900]" strokeWidth={1.75} />
                  <h3 className="font-display text-lg font-extrabold text-[#101010]">
                    {pillar.title}
                  </h3>
                  <p className="text-sm text-neutral-600 leading-relaxed">{pillar.description}</p>
                </div>
              );
            })}
          </div>

          <div className="bg-[#101010] text-white rounded-lg p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
            <div className="space-y-2 max-w-3xl">
              <p className="text-xs font-semibold tracking-[0.14em] text-[#FF7900]">
                ESCLARECIMENTO INSTITUCIONAL
              </p>
              <p className="text-sm text-white/85 leading-relaxed">
                {siteSettings.vicDisclaimer}
              </p>
            </div>
            <Link
              to="/contato"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors whitespace-nowrap shrink-0"
            >
              Fale com a equipe
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
