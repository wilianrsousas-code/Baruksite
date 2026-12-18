import { Link } from 'react-router-dom';
import { ArrowRight, Building2, Target } from 'lucide-react';
import { SafeImage } from '../components/SafeImage';
import { SeoHead } from '../components/SeoHead';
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
];

export function AboutPage() {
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
                Somos a BARUK TIGERS.
              </h2>
              <div className="space-y-4 text-sm sm:text-base text-neutral-700 leading-relaxed">
                <p>
                  Somos a equipe comercial de corretores dos empreendimentos da VIC Engenharia.
                  Chegamos ao mercado com uma convicção simples: toda grande conquista começa com
                  uma decisão clara.
                </p>
                <p>
                  Por isso, preparamos cada corretor para atender com método, informação correta e
                  transparência. Para quem vai comprar, isso significa segurança para decidir. Para
                  quem quer entrar no mercado, significa um caminho com estrutura, treinamento e
                  apoio.
                </p>
                <p>
                  Tratamos cada projeto de moradia com a responsabilidade que ele merece, porque por
                  trás de cada contrato existe a história de uma família.
                </p>
                <p className="font-semibold text-[#101010]">
                  Nossa força está na união. Nossa direção, no propósito. Nossos resultados, na
                  disciplina.
                </p>
              </div>

              <div className="p-4 bg-[#F5F5F5] border border-neutral-200 rounded-md">
                <p className="text-xs sm:text-[13px] text-neutral-700 leading-relaxed">
                  Este portal é uma iniciativa comercial da equipe BARUK TIGERS e não representa o
                  site corporativo nem o RH da VIC Engenharia.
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

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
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
        </div>
      </section>
    </>
  );
}
