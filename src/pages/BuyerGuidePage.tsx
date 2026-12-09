import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, ChevronDown } from 'lucide-react';
import { FinancingSimulator } from '../components/FinancingSimulator';
import { SeoHead } from '../components/SeoHead';
import { usePortal } from '../context/PortalContext';

const BUYER_FAQ = [
  {
    q: 'A BARUK TIGERS garante aprovação de financiamento bancário?',
    a: 'Não. A análise e a aprovação de crédito são realizadas exclusivamente pelas instituições financeiras conforme o perfil cadastral, renda comprovada e regras vigentes no momento da operação.',
  },
  {
    q: 'Posso usar meu FGTS na compra do primeiro imóvel?',
    a: 'O uso do FGTS depende do enquadramento nas normas oficiais vigentes do Conselho Curador do FGTS e da Caixa Econômica Federal (tempo de contribuição, localização do imóvel, teto de avaliação e ausência de outro imóvel residencial na mesma região). Nossa equipe orienta você sobre quais documentos reunir para essa verificação.',
  },
  {
    q: 'Como me preparar para a primeira conversa com um corretor?',
    a: 'Tenha em mente a região desejada, o prazo aproximado de mudança, a faixa de renda familiar aproximada e se pretende avaliar financiamento ou uso de FGTS. Assim o atendimento já parte de opções compatíveis com a sua realidade.',
  },
  {
    q: 'As condições de programas como o Minha Casa Minha Vida podem mudar?',
    a: 'Sim. Tetos de renda, limites de valor do imóvel e taxas de juros podem ser atualizados por atos normativos oficiais. Por isso, toda simulação deve ser validada com as regras vigentes na data do atendimento.',
  },
];

export function BuyerGuidePage() {
  const { buyerGuides } = usePortal();
  const [selectedSlug, setSelectedSlug] = useState(buyerGuides[0]?.slug || '');
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const activeGuide = buyerGuides.find((g) => g.slug === selectedSlug) || buyerGuides[0];

  return (
    <>
      <SeoHead
        title="Guia do Comprador & Simulador"
        description="Conteúdos educativos e simulador orientativo de financiamento da BARUK TIGERS sobre primeiro imóvel, entrada, FGTS e Minha Casa Minha Vida."
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: BUYER_FAQ.map((item) => ({
            '@type': 'Question',
            name: item.q,
            acceptedAnswer: { '@type': 'Answer', text: item.a },
          })),
        }}
      />

      <section className="bg-[#101010] text-white py-14 sm:py-20 tiger-stripe-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#FF7900] mb-2">
              EDUCAÇÃO IMOBILIÁRIA · PRIMEIRO IMÓVEL
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight">
              Guia do Comprador BARUK TIGERS
            </h1>
            <p className="text-sm sm:text-base text-white/75 mt-4 leading-relaxed">
              Informação clara e responsável sobre etapas do financiamento, organização documental,
              FGTS, Minha Casa Minha Vida e planejamento financeiro antes de falar com um corretor.
            </p>
            <div className="mt-6">
              <a
                href="#simulador"
                className="inline-flex items-center gap-2 px-5 py-3 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors"
              >
                <Calculator className="w-4 h-4" />
                Simular financiamento orientativo
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Financing Simulator */}
      <section id="simulador" className="bg-[#F5F5F5] py-14 sm:py-16 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FinancingSimulator />
        </div>
      </section>

      {/* Interactive Guide Reader */}
      <section className="bg-white py-14 sm:py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
          <aside className="lg:col-span-4">
            <p className="text-xs font-bold text-neutral-500 mb-3">Capítulos do guia</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
              {buyerGuides.map((guide, index) => (
                <button
                  key={guide.id}
                  type="button"
                  onClick={() => setSelectedSlug(guide.slug)}
                  aria-pressed={activeGuide?.id === guide.id}
                  className={`w-full text-left p-4 rounded-lg border transition-colors cursor-pointer ${
                    activeGuide?.id === guide.id
                      ? 'bg-[#101010] text-white border-[#101010]'
                      : 'bg-[#F5F5F5] text-[#101010] border-neutral-200 hover:border-[#FF7900]'
                  }`}
                >
                  <span
                    className={`text-xs font-semibold block ${
                      activeGuide?.id === guide.id ? 'text-[#FF7900]' : 'text-neutral-500'
                    }`}
                  >
                    0{index + 1}. {guide.topic}
                  </span>
                  <span className="font-display text-sm font-bold block mt-1">{guide.title}</span>
                </button>
              ))}
            </div>
          </aside>

          <div className="lg:col-span-8">
            {activeGuide && (
              <div className="border border-neutral-200 rounded-lg p-6 sm:p-10 space-y-6">
                <div>
                  <p className="text-xs font-semibold text-[#FF7900]">{activeGuide.topic}</p>
                  <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#101010] mt-1">
                    {activeGuide.title}
                  </h2>
                  <p className="text-sm sm:text-base text-neutral-600 mt-3">{activeGuide.summary}</p>
                </div>

                <div className="pt-6 border-t border-neutral-200 space-y-4 text-sm sm:text-base text-neutral-800 leading-relaxed whitespace-pre-line max-w-[70ch]">
                  {activeGuide.content}
                </div>

                <div className="pt-6 border-t border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-neutral-500 max-w-md">
                    Conteúdo educativo revisável pela equipe BARUK TIGERS conforme as normas
                    vigentes. Não constitui promessa de aprovação de crédito.
                  </p>
                  <Link
                    to="/contato"
                    className="inline-flex items-center gap-2 px-5 py-3 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md whitespace-nowrap shrink-0"
                  >
                    Falar com um corretor
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* FAQ Accordion */}
      <section className="bg-[#F5F5F5] py-14 sm:py-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#101010] mb-8">
            Perguntas Frequentes
          </h2>
          <div className="space-y-3">
            {BUYER_FAQ.map((item, idx) => (
              <div key={idx} className="bg-white border border-neutral-200 rounded-lg overflow-hidden">
                <button
                  type="button"
                  onClick={() => setOpenFaq(openFaq === idx ? null : idx)}
                  aria-expanded={openFaq === idx}
                  className="w-full px-6 py-4 text-left flex items-center justify-between gap-4 font-display text-sm sm:text-base font-bold text-[#101010] cursor-pointer"
                >
                  <span>{item.q}</span>
                  <ChevronDown
                    className={`w-4 h-4 text-[#FF7900] shrink-0 transition-transform ${
                      openFaq === idx ? 'rotate-180' : ''
                    }`}
                  />
                </button>
                {openFaq === idx && (
                  <div className="px-6 pb-5 text-sm text-neutral-600 leading-relaxed border-t border-neutral-100 pt-3">
                    {item.a}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
