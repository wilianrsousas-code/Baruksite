import { Link } from 'react-router-dom';
import { ArrowRight, Calculator, Check, ExternalLink } from 'lucide-react';
import { SeoHead } from '../components/SeoHead';

const FAIXAS = [
  {
    faixa: 'Faixa 1',
    renda: 'Até R$ 3.200',
    teto: 'Até R$ 275 mil*',
  },
  {
    faixa: 'Faixa 2',
    renda: 'R$ 3.200,01 a R$ 5.000',
    teto: 'Até R$ 275 mil*',
  },
  {
    faixa: 'Faixa 3',
    renda: 'R$ 5.000,01 a R$ 9.600',
    teto: 'Até R$ 400 mil',
  },
  {
    faixa: 'Faixa 4 — Classe Média',
    renda: 'R$ 9.600,01 a R$ 13.000',
    teto: 'Até R$ 600 mil',
  },
];

const PASSOS = [
  {
    n: '1',
    title: 'Descubra sua faixa antes de escolher o imóvel',
    text: 'A renda bruta familiar comprovada define faixa, teto e taxa. Escolher o imóvel antes de saber a faixa é inverter a ordem — e é onde muita compra trava.',
  },
  {
    n: '2',
    title: 'Simule com a parcela real',
    text: 'A regra prática usada pelos bancos é que a parcela não comprometa mais de ~30% da renda bruta familiar. Faça a conta com a taxa da sua faixa, o prazo e a entrada que você realmente tem.',
  },
  {
    n: '3',
    title: 'Organize a entrada',
    text: 'No Minha Casa Minha Vida, a Caixa pode financiar até 90% do valor do imóvel em algumas faixas, exigindo cerca de 10% de entrada. Na Faixa 4, o financiamento é de até 80%, com entrada mínima de 20%. Verifique também o uso do FGTS.',
  },
  {
    n: '4',
    title: 'Separe os documentos e revise o cadastro',
    text: 'A análise de crédito avalia renda, score, relacionamento bancário e documentação. Pendência cadastral adia a aprovação — e, em um mercado com juros altos, tempo parado custa caro.',
  },
  {
    n: '5',
    title: 'Compare o custo total, não só a parcela',
    text: 'Taxa, prazo, sistema de amortização (SAC ou Price), seguros e o Custo Efetivo Total (CET) mudam o valor final. Uma diferença pequena na taxa, ao longo de 30 anos, vira uma diferença grande no bolso.',
  },
];

export function MinhaCasaMinhaVidaPage() {
  return (
    <>
      <SeoHead
        title="Minha Casa Minha Vida | Faixas, tetos e juros 2026"
        description="O Minha Casa Minha Vida ampliou em 2026 e passou a atender renda de até R$ 13 mil e imóveis de até R$ 600 mil na faixa de classe média. Veja as faixas, os juros e o passo a passo da BARUK TIGERS."
        contentName="minha_casa_minha_vida"
        contentCategory="minha_casa_minha_vida"
      />

      {/* Hero */}
      <section className="bg-[#101010] text-white py-14 sm:py-20 tiger-stripe-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#FF7900] mb-2">
              MINHA CASA MINHA VIDA · PROGRAMA HABITACIONAL
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-black tracking-tight">
              Minha Casa Minha Vida
            </h1>
            <p className="text-sm sm:text-base text-white/75 mt-4 leading-relaxed">
              O programa ampliou em 2026 e passou a atender famílias com renda de até R$ 13 mil e
              imóveis de até R$ 600 mil na faixa de classe média — com juros subsidiados, bem
              abaixo do crédito fora do programa.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/guia-do-comprador#simulador"
                className="inline-flex items-center gap-2 px-5 py-3 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors"
              >
                <Calculator className="w-4 h-4" />
                Simular financiamento orientativo
              </Link>
              <Link
                to="/contato"
                className="inline-flex items-center gap-2 px-5 py-3 text-xs font-bold border border-white/25 hover:border-[#FF7900] text-white rounded-md transition-colors"
              >
                Falar com um corretor
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Tabela de faixas */}
      <section className="bg-white py-14 sm:py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#101010]">
              As faixas atuais, em uma tabela
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 mt-3 leading-relaxed">
              Regras vigentes em dezembro de 2026, conforme a Portaria MCID nº 333. As condições
              exatas variam conforme perfil, região e análise de crédito —{' '}
              <strong className="text-[#101010]">
                confirme a tabela vigente na Caixa antes de fechar qualquer conta.
              </strong>
            </p>
          </div>

          <div className="mt-8 overflow-x-auto rounded-lg border border-neutral-200">
            <table className="w-full min-w-[560px] text-left text-sm">
              <thead>
                <tr className="bg-[#101010] text-white">
                  <th className="px-5 py-3.5 font-display font-bold">Faixa</th>
                  <th className="px-5 py-3.5 font-display font-bold">
                    Renda familiar bruta mensal
                  </th>
                  <th className="px-5 py-3.5 font-display font-bold">Valor máximo do imóvel</th>
                </tr>
              </thead>
              <tbody>
                {FAIXAS.map((row, idx) => (
                  <tr
                    key={row.faixa}
                    className={idx % 2 === 0 ? 'bg-white' : 'bg-[#F5F5F5]'}
                  >
                    <td className="px-5 py-3.5 font-semibold text-[#101010]">{row.faixa}</td>
                    <td className="px-5 py-3.5 text-neutral-700">{row.renda}</td>
                    <td className="px-5 py-3.5 text-neutral-700">{row.teto}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-neutral-500 mt-3">
            * Os limites podem variar conforme o porte e a localização do município.
          </p>

          {/* Juros por faixa */}
          <div className="mt-10 grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="p-6 bg-[#F5F5F5] border border-neutral-200 rounded-lg space-y-2">
              <p className="text-xs font-semibold tracking-wide text-[#FF7900]">
                FAIXA 4 — CLASSE MÉDIA
              </p>
              <p className="font-display text-3xl font-black text-[#101010]">10% ao ano</p>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Taxa nominal de juros, com prazo de até 35 anos (420 meses).
              </p>
            </div>
            <div className="p-6 bg-[#F5F5F5] border border-neutral-200 rounded-lg space-y-2">
              <p className="text-xs font-semibold tracking-wide text-[#FF7900]">FAIXA 3</p>
              <p className="font-display text-3xl font-black text-[#101010]">~8,16% ao ano</p>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Juros em torno de 8,16% ao ano, conforme as regras vigentes do programa.
              </p>
            </div>
            <div className="p-6 bg-[#F5F5F5] border border-neutral-200 rounded-lg space-y-2">
              <p className="text-xs font-semibold tracking-wide text-[#FF7900]">
                FAIXAS SUBSIDIADAS
              </p>
              <p className="font-display text-3xl font-black text-[#101010]">a partir de 4% ao ano</p>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Nas faixas subsidiadas, as taxas partem de 4% ao ano. O FGTS pode ser usado na
                entrada, na amortização ou na quitação, conforme as regras do programa.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Por que importa agora */}
      <section className="bg-[#F5F5F5] py-14 sm:py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#FF7900]">
              POR QUE ISSO IMPORTA AGORA
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#101010]">
              Fora do programa, o crédito está caro
            </h2>
            <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
              A Selic está em <strong className="text-[#101010]">13,75% ao ano</strong>, conforme
              decisão do Copom de 09/12/2026 — por unanimidade, pela segunda manutenção seguida.
              Quem financia fora do programa paga o preço cheio desse juro alto.
            </p>
            <p className="text-sm sm:text-base text-neutral-700 leading-relaxed">
              As taxas do Minha Casa Minha Vida são subsidiadas e{' '}
              <strong className="text-[#101010]">não seguem a Selic diretamente</strong>. Por
              isso, quem se enquadra no programa paga menos juro do que quem financia fora dele —
              e é aí que o enquadramento correto faz diferença no bolso.
            </p>
          </div>
        </div>
      </section>

      {/* Passo a passo */}
      <section className="bg-white py-14 sm:py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#101010]">
              O passo a passo, com estratégia
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 mt-3 leading-relaxed">
              Cinco passos para organizar a compra antes de visitar o decorado — com foco,
              propósito, estratégia, disciplina e resultado.
            </p>
          </div>

          <ol className="mt-10 space-y-6 max-w-4xl">
            {PASSOS.map((step) => (
              <li key={step.n} className="flex gap-4 sm:gap-6">
                <span className="shrink-0 w-10 h-10 rounded-full bg-[#101010] text-[#FF7900] font-display font-black flex items-center justify-center">
                  {step.n}
                </span>
                <div className="pt-1">
                  <h3 className="font-display text-base sm:text-lg font-bold text-[#101010]">
                    {step.title}
                  </h3>
                  <p className="text-sm sm:text-base text-neutral-600 leading-relaxed mt-1">
                    {step.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Franco da Rocha / Eco Vic Horizonte */}
      <section className="bg-[#101010] text-white py-14 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-xs font-semibold tracking-[0.16em] text-[#FF7900]">
                FRANCO DA ROCHA · ECO VIC HORIZONTE
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-extrabold">
                Com os tetos ampliados, mais imóveis novos cabem nas faixas
              </h2>
              <p className="text-sm sm:text-base text-white/75 leading-relaxed">
                No ECO VIC Horizonte, as condições anunciadas são{' '}
                <strong className="text-white">sinal a partir de R$ 199</strong> e{' '}
                <strong className="text-white">entrada em até 60x</strong>, com Minha Casa Minha
                Vida e FGTS. Confirme na simulação individual, pois as condições variam conforme
                renda, faixa e análise de crédito.
              </p>
              <p className="text-xs text-white/60 leading-relaxed">
                Consulte as condições vigentes na Caixa. Nada aqui garante aprovação de crédito —
                cada proposta passa por análise da instituição financeira, com as regras vigentes
                no momento da contratação.
              </p>
            </div>
            <div className="lg:col-span-5 flex flex-col gap-3">
              <Link
                to="/empreendimentos/eco-vic-horizonte"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors"
              >
                Conhecer o Eco Vic Horizonte
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/guia-do-comprador#simulador"
                className="inline-flex items-center justify-center gap-2 px-6 py-3.5 text-sm font-bold border border-white/25 hover:border-[#FF7900] text-white rounded-md transition-colors"
              >
                <Calculator className="w-4 h-4" />
                Simular financiamento orientativo
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* CTA final + fontes */}
      <section className="bg-white py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl mx-auto text-center space-y-5">
            <h2 className="font-display text-2xl sm:text-3xl font-extrabold text-[#101010]">
              Pronto para descobrir a sua faixa?
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 leading-relaxed">
              Simule com a parcela real e converse com a equipe para validar as condições vigentes
              na Caixa antes de fechar qualquer conta.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                to="/guia-do-comprador#simulador"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors"
              >
                <Calculator className="w-4 h-4" />
                Simular financiamento orientativo
              </Link>
              <Link
                to="/contato"
                className="inline-flex items-center gap-2 px-6 py-3.5 text-sm font-bold border border-neutral-300 hover:border-[#FF7900] text-[#101010] rounded-md transition-colors"
              >
                Falar com um corretor
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>

          <div className="max-w-3xl mx-auto mt-12 pt-6 border-t border-neutral-200 space-y-3 text-xs text-neutral-500 leading-relaxed">
            <p className="flex items-start gap-2">
              <Check className="w-4 h-4 text-[#FF7900] shrink-0 mt-0.5" />
              <span>
                Conteúdo educativo. Consulte as condições vigentes na Caixa Econômica Federal. Nada
                aqui garante aprovação de crédito — cada proposta passa por análise da instituição
                financeira.
              </span>
            </p>
            <p>
              <strong className="text-neutral-700">Fontes:</strong> Ministério das Cidades
              (Portaria MCID nº 333/2026); Caixa Econômica Federal; Banco Central do Brasil (Selic
              de 13,75% ao ano, decisão do Copom de 09/12/2026).{' '}
              <a
                href="https://www.gov.br/cidades/pt-br"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#FF7900] hover:underline"
              >
                Ministério das Cidades
                <ExternalLink className="w-3 h-3" />
              </a>
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
