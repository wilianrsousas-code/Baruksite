import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AlertCircle,
  ArrowRight,
  Building2,
  Calculator,
  Check,
  ChevronDown,
  FileText,
  HelpCircle,
  Info,
  Landmark,
  MessageCircle,
  Search,
  ShieldCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { FinancingSimulator } from '../components/FinancingSimulator';
import { SeoHead } from '../components/SeoHead';
import { usePortal } from '../context/PortalContext';
import { BRAND_IMAGES } from '../data/defaults';
import { buildWhatsAppHref, trackEvent } from '../services/tracking';

interface McmvBracket {
  id: 'faixa1' | 'faixa2' | 'faixa3' | 'faixa4';
  code: string;
  label: string;
  minIncome: number;
  maxIncome: number;
  incomeDisplay: string;
  interestRange: string;
  subsidyDisplay: string;
  propertyCap: string;
  maxTerm: string;
  highlight: string;
  details: string[];
}

const MCMV_BRACKETS: McmvBracket[] = [
  {
    id: 'faixa1',
    code: 'Faixa 1',
    label: 'Renda urbana até R$ 3.200',
    minIncome: 0,
    maxIncome: 3200,
    incomeDisplay: 'Até R$ 3.200,00 / mês',
    interestRange: '4,00% a 5,25% a.a. (menor para cotista FGTS)',
    subsidyDisplay: 'Subsídio de até R$ 55.000* (até R$ 65 mil no Norte)',
    propertyCap: 'Até R$ 275.000 (varia conforme porte do município)',
    maxTerm: 'Até 420 meses (35 anos)',
    highlight: 'Maiores descontos na entrada, menores juros do país e acesso ao FGTS Futuro.',
    details: [
      'Voltada a famílias com renda bruta mensal de até R$ 3.200,00.',
      'Pode combinar subsídio federal, saldo do FGTS e parcelamento direto da entrada com a construtora.',
      'Permite utilizar o FGTS Futuro (depósitos mensais de 8% do empregador) para reforçar a capacidade de pagamento.',
    ],
  },
  {
    id: 'faixa2',
    code: 'Faixa 2',
    label: 'Renda de R$ 3.200,01 a R$ 5.000',
    minIncome: 3200.01,
    maxIncome: 5000,
    incomeDisplay: 'R$ 3.200,01 a R$ 5.000,00 / mês',
    interestRange: '4,75% a 7,00% a.a. (varia por renda e região)',
    subsidyDisplay: 'Subsídio decrescente de até R$ 55.000*',
    propertyCap: 'Até R$ 275.000 (varia conforme porte do município)',
    maxTerm: 'Até 420 meses (35 anos)',
    highlight: 'Equilíbrio entre subsídio governamental, juros reduzidos e maior poder de financiamento.',
    details: [
      'O valor exato do subsídio é calculado pela Caixa cruzando renda, número de dependentes, cidade e valor do imóvel.',
      'Aceita composição de renda com cônjuge, familiares ou amigos e uso integral do saldo do FGTS.',
      'Faixa muito comum para famílias comprando apartamentos de 2 dormitórios com lazer completo em Franco da Rocha e região.',
    ],
  },
  {
    id: 'faixa3',
    code: 'Faixa 3',
    label: 'Renda de R$ 5.000,01 a R$ 9.600',
    minIncome: 5000.01,
    maxIncome: 9600,
    incomeDisplay: 'R$ 5.000,01 a R$ 9.600,00 / mês',
    interestRange: '7,66% a 8,16% a.a.',
    subsidyDisplay: 'Sem subsídio direto do governo',
    propertyCap: 'Até R$ 400.000',
    maxTerm: 'Até 420 meses (35 anos)',
    highlight: 'Juros significativamente abaixo dos bancos privados + uso do FGTS na entrada ou amortização.',
    details: [
      'Embora não conte com subsídio direto, a diferença nas taxas de juros gera economia expressiva no custo total do financiamento.',
      'Permite financiar imóveis de até R$ 400 mil, novos ou na planta, com uso do FGTS conforme regras oficiais.',
      'Possibilidade de compor renda para ampliar o valor financiado dentro do limite usual de 30% da renda bruta.',
    ],
  },
  {
    id: 'faixa4',
    code: 'Faixa 4',
    label: 'Classe Média — R$ 9.600,01 a R$ 13.000',
    minIncome: 9600.01,
    maxIncome: 13000,
    incomeDisplay: 'R$ 9.600,01 a R$ 13.000,00 / mês',
    interestRange: 'Taxa balizada em torno de 10,00% a.a.',
    subsidyDisplay: 'Sem subsídio direto do governo',
    propertyCap: 'Até R$ 600.000',
    maxTerm: 'Até 420 meses (35 anos)',
    highlight: 'Ampliação recente do programa para a classe média, abaixo das taxas tradicionais do SBPE.',
    details: [
      'Criada para atender famílias de classe média com renda bruta mensal entre R$ 9.600,01 e R$ 13.000,00.',
      'Abrange imóveis novos, na planta (com financiamento de obra aprovado pela Caixa) ou usados até R$ 600 mil.',
      'Mantém a vantagem de usar o saldo do FGTS na entrada, amortização extraordinária ou abatimento de parcelas.',
    ],
  },
];

const JOURNEY_STEPS = [
  {
    step: '01.',
    title: 'Enquadramento da renda familiar',
    description:
      'Soma-se a renda bruta mensal (antes dos descontos) de quem vai assinar o contrato. Benefícios assistenciais como Bolsa Família e BPC não entram no limite da faixa.',
  },
  {
    step: '02.',
    title: 'Verificação do FGTS e entrada',
    description:
      'Confere-se o saldo acumulado no FGTS (para quem tem 3+ anos de registro somados), eventual subsídio federal (Faixas 1 e 2) e o plano de entrada com a construtora.',
  },
  {
    step: '03.',
    title: 'Simulação e análise na Caixa',
    description:
      'Com a documentação enviada ao correspondente bancário, a Caixa Econômica Federal avalia o crédito, define o subsídio exato e apresenta a parcela oficial.',
  },
  {
    step: '04.',
    title: 'Escolha da unidade compatível',
    description:
      'Com a carta de crédito aprovada ou pré-aprovada, você escolhe o apartamento e a planta ideal — como as opções de 2 dormitórios do Eco Vic Horizonte.',
  },
  {
    step: '05.',
    title: 'Contrato, registro e chaves',
    description:
      'Após assinatura do contrato habitacional e registro em cartório (com possibilidade de desconto de ITBI/registro no primeiro imóvel conforme lei local), inicia-se a jornada até as chaves.',
  },
];

type DocProfileKey = 'clt' | 'autonomo' | 'composicao';

const DOC_PROFILES: Record<
  DocProfileKey,
  { label: string; subtitle: string; items: string[] }
> = {
  clt: {
    label: 'Carteira Assinada (CLT)',
    subtitle: 'Documentos usuais solicitados pela Caixa Econômica Federal na análise de crédito:',
    items: [
      'RG e CPF (ou CNH válida dentro do prazo)',
      'Certidão de nascimento (solteiro) ou casamento / união estável atualizada',
      'Comprovante de residência recente (últimos 60 dias)',
      '3 últimos holerites (contracheques)',
      'Carteira de Trabalho Digital (PDF completo)',
      'Extrato analítico atualizado do FGTS (pelo app FGTS)',
      'Declaração completa do Imposto de Renda + recibo de entrega (se declarante)',
    ],
  },
  autonomo: {
    label: 'Autônomo / MEI / Empresário',
    subtitle: 'Trabalhadores sem carteira assinada também podem participar comprovando movimentação:',
    items: [
      'RG, CPF (ou CNH), certidão de estado civil e comprovante de residência atual',
      'Declaração do Imposto de Renda Pessoa Física (IRPF) com recibo de entrega',
      'Extratos bancários completos dos últimos 3 a 6 meses (conta pessoa física e/ou PJ)',
      'CCMEI e Declaração Anual do Simples Nacional (DASN-SIMEI), para microempreendedores',
      'Contrato social + pró-labore ou DECORE (quando solicitado pela instituição financeira)',
      'Extrato do FGTS, caso possua saldo de empregos anteriores com carteira assinada',
    ],
  },
  composicao: {
    label: 'Composição de Renda',
    subtitle: 'Como funciona quando 2 ou mais pessoas somam a renda para aumentar o poder de compra:',
    items: [
      'Todos os participantes devem apresentar os documentos pessoais e comprovantes de renda',
      'Pode ser feita entre cônjuges, namorados, pais, filhos, irmãos ou amigos',
      'Todos os compositores de renda passam por análise cadastral e assinam o contrato como coproprietários',
      'O prazo máximo do financiamento considera a idade do participante mais velho na composição',
      'Todos devem atender aos critérios de não possuir outro imóvel residencial elegível impedido pelas regras',
    ],
  },
};

type FaqCategory =
  | 'todas'
  | 'faixas'
  | 'subsidio'
  | 'fgts'
  | 'aprovacao'
  | 'regras';

interface McmvFaqItem {
  id: string;
  category: Exclude<FaqCategory, 'todas'>;
  categoryLabel: string;
  question: string;
  answer: string;
  keywords: string;
}

const FAQ_CATEGORIES: { key: FaqCategory; label: string }[] = [
  { key: 'todas', label: 'Todas as dúvidas' },
  { key: 'faixas', label: 'Faixas e Renda' },
  { key: 'subsidio', label: 'Subsídio e Juros' },
  { key: 'fgts', label: 'FGTS e Entrada' },
  { key: 'aprovacao', label: 'Aprovação e Documentos' },
  { key: 'regras', label: 'Regras do Programa' },
];

const MCMV_FAQS: McmvFaqItem[] = [
  {
    id: 'faq-subsidio',
    category: 'subsidio',
    categoryLabel: 'Subsídio e Juros',
    question: 'O que é o subsídio de até R$ 55 mil? Eu preciso devolver esse dinheiro depois?',
    answer:
      'Não! O subsídio é um desconto direto concedido pelo Governo Federal (com recursos do FGTS/União) para abater o valor da entrada ou do financiamento — você não devolve esse valor. Ele vale para famílias das Faixas 1 e 2 (renda bruta até R$ 5.000) e pode chegar a até R$ 55.000 no Sudeste, Sul, Centro-Oeste e Nordeste (e até R$ 65.000 no Norte). O valor exato não é fixo: a Caixa calcula conforme sua renda, dependentes, cidade e valor do imóvel.',
    keywords: 'subsidio desconto governo devolver 55 mil gratuito entrada',
  },
  {
    id: 'faq-faixa4',
    category: 'faixas',
    categoryLabel: 'Faixas e Renda',
    question: 'Como funciona a nova Faixa 4 (Classe Média) do Minha Casa, Minha Vida?',
    answer:
      'A Faixa 4 ampliou o programa para famílias com renda bruta mensal de R$ 9.600,01 até R$ 13.000,00. Nela não há subsídio direto, mas o comprador financia imóveis de até R$ 600.000 (novos, na planta ou usados) com taxa de juros balizada em torno de 10% ao ano — mais competitiva que o financiamento bancário tradicional — e prazo de até 420 meses (35 anos), mantendo o direito de usar o saldo do FGTS.',
    keywords: 'faixa 4 classe media 13 mil 600 mil juros nova regra',
  },
  {
    id: 'faq-composicao',
    category: 'faixas',
    categoryLabel: 'Faixas e Renda',
    question: 'Posso compor renda com namorado(a), cônjuge, familiares ou amigos?',
    answer:
      'Sim. A composição de renda permite somar os rendimentos brutos de duas ou mais pessoas (casadas, em união estável, namorados, pais, filhos, irmãos ou até amigos) para aumentar o valor aprovado pela Caixa. Todos os participantes passam pela análise de crédito, ficam vinculados como compradores no contrato e precisam cumprir as regras do programa.',
    keywords: 'compor renda namorado esposa marido amigo mae pai juntar salario',
  },
  {
    id: 'faq-autonomo',
    category: 'aprovacao',
    categoryLabel: 'Aprovação e Documentos',
    question: 'Sou autônomo, MEI ou trabalho por conta própria. Posso financiar pelo MCMV?',
    answer:
      'Sim! Não é obrigatório ter carteira assinada (CLT) para participar do Minha Casa, Minha Vida. Profissionais autônomos e MEIs comprovam renda principalmente por meio da Declaração do Imposto de Renda (IRPF) e dos extratos bancários recentes (3 a 6 meses), demonstrando regularidade nas entradas financeiras. Manter a movimentação concentrada na conta bancária e o IR atualizado facilita muito a análise na Caixa.',
    keywords: 'autonomo mei sem carteira assinada informal extrato imposto de renda',
  },
  {
    id: 'faq-beneficios',
    category: 'faixas',
    categoryLabel: 'Faixas e Renda',
    question: 'Bolsa Família, BPC ou auxílio-doença contam na renda bruta da faixa?',
    answer:
      'Não. Segundo as normas oficiais do Ministério das Cidades, benefícios temporários de natureza indenizatória, assistencial ou previdenciária — como auxílio-doença, auxílio-acidente, seguro-desemprego, Benefício de Prestação Continuada (BPC) e Bolsa Família — não entram no cálculo do teto de enquadramento das faixas de renda familiar.',
    keywords: 'bolsa familia bpc auxilio doenca seguro desemprego calculo renda',
  },
  {
    id: 'faq-fgts',
    category: 'fgts',
    categoryLabel: 'FGTS e Entrada',
    question: 'Quais são as regras para usar o saldo do FGTS na entrada do apartamento?',
    answer:
      'Para utilizar o FGTS na compra residencial, o trabalhador precisa ter no mínimo 3 anos de trabalho sob o regime do FGTS (não precisam ser consecutivos nem na mesma empresa), não ter financiamento ativo no Sistema Financeiro de Habitação (SFH) em qualquer parte do país e não possuir outro imóvel residencial na cidade ou região metropolitana onde mora ou trabalha. O saldo pode abater a entrada, amortizar o saldo devedor ou reduzir parte das parcelas.',
    keywords: 'fgts 3 anos entrada saque saldo amortizar regras caixa',
  },
  {
    id: 'faq-fgts-futuro',
    category: 'fgts',
    categoryLabel: 'FGTS e Entrada',
    question: 'O que é o FGTS Futuro e como ele ajuda na aprovação do financiamento?',
    answer:
      'O FGTS Futuro é uma modalidade voltada principalmente a famílias de menor renda (como a Faixa 1) com carteira assinada. Ele permite usar os depósitos mensais futuros de 8% que o empregador fará na conta do FGTS para ajudar a pagar parte da prestação mensal, aumentando a capacidade de financiamento. Antes de aderir, é importante saber que esses depósitos ficam comprometidos com o pagamento do imóvel e não acumulam para saque em caso de demissão.',
    keywords: 'fgts futuro deposito empregador parcela capacidade pagamento faixa 1',
  },
  {
    id: 'faq-restricao',
    category: 'aprovacao',
    categoryLabel: 'Aprovação e Documentos',
    question: 'Consigo financiar pelo Minha Casa, Minha Vida com restrição no nome (CPF negativado)?',
    answer:
      'Para financiamentos habitacionais com recursos do FGTS na Caixa Econômica Federal (que abrangem compra de apartamentos na planta ou novos com construtoras), é necessário estar com o CPF regular, sem apontamentos ativos no SPC, Serasa, BACEN (Registrato) ou pendências com a Receita Federal. Regularizar pendências antes da análise de crédito evita reprovação e melhora as condições ofertadas.',
    keywords: 'nome sujo negativado spc serasa score cpf restricao aprovacao',
  },
  {
    id: 'faq-entrada',
    category: 'fgts',
    categoryLabel: 'FGTS e Entrada',
    question: 'Qual o valor da entrada e quanto da minha renda a parcela pode comprometer?',
    answer:
      'Em regra, a Caixa financia até 80% do valor de avaliação do imóvel (variando conforme o sistema de amortização e perfil de crédito), e a prestação mensal não pode ultrapassar cerca de 30% da renda familiar bruta comprovada. Os outros ~20% de entrada podem ser reduzidos com o subsídio federal (Faixas 1 e 2), saldo do FGTS e parcelamento direto da entrada com a construtora — no Eco Vic Horizonte, por exemplo, há condições vigentes com sinal a partir de R$ 199 e entrada em até 60x.',
    keywords: 'entrada minima 20 por cento 30 por cento parcela financiamento 60x',
  },
  {
    id: 'faq-evolucao-obra',
    category: 'regras',
    categoryLabel: 'Regras do Programa',
    question: 'O que é a taxa de evolução de obra ao comprar apartamento na planta?',
    answer:
      'Quando você assina o contrato com a Caixa de um imóvel na planta, o banco libera o dinheiro à construtora aos poucos, conforme o avanço mensal da construção. Durante a obra, o comprador paga um encargo proporcional apenas ao percentual já construído (chamado de juros de obra ou evolução de obra), que começa baixo e cresce gradualmente até a entrega das chaves — quando então passa a valer a parcela cheia do financiamento.',
    keywords: 'juros de obra evolucao de obra planta chaves construcao',
  },
  {
    id: 'faq-imovel-existente',
    category: 'regras',
    categoryLabel: 'Regras do Programa',
    question: 'Quem já tem um terreno ou recebeu parte de imóvel por herança pode participar?',
    answer:
      'Depende do enquadramento. Pelas regras do programa e do FGTS, não pode participar quem já é proprietário, promitente comprador ou usufrutuário de imóvel residencial concluído ou em construção no mesmo município ou região metropolitana onde reside ou pretende comprar. Terreno sem construção residencial ou fração ideal minoritária de herança podem ter análises específicas pela Caixa — por isso é essencial verificar a matrícula junto ao correspondente bancário.',
    keywords: 'terreno heranca ja tem imovel segundo imovel impedimento regra',
  },
  {
    id: 'faq-price-sac',
    category: 'subsidio',
    categoryLabel: 'Subsídio e Juros',
    question: 'Qual a diferença entre Tabela Price e Tabela SAC no financiamento?',
    answer:
      'Na Tabela Price, as parcelas são praticamente fixas (corrigidas pela TR) e começam mais baixas — o que costuma facilitar a aprovação para rendas menores e libera maior valor financiado. Na Tabela SAC, a primeira parcela é um pouco mais alta, porém ela vai diminuindo mês a mês porque a amortização da dívida é constante, gerando menos juros ao final do contrato.',
    keywords: 'tabela price sac diferenca parcela fixa decrescente tr juros',
  },
  {
    id: 'faq-cotista',
    category: 'subsidio',
    categoryLabel: 'Subsídio e Juros',
    question: 'Por que quem é cotista do FGTS paga juros menores no programa?',
    answer:
      'O programa concede uma redução adicional na taxa anual de juros (geralmente de 0,5 ponto percentual) para trabalhadores "cotistas do FGTS" — ou seja, quem tem no mínimo 3 anos de trabalho sob o regime do FGTS, somando períodos consecutivos ou não, mesmo que hoje esteja sem saldo na conta.',
    keywords: 'cotista fgts taxa juros desconto 0.5 3 anos carteira',
  },
  {
    id: 'faq-cartorio',
    category: 'regras',
    categoryLabel: 'Regras do Programa',
    question: 'Existem descontos em cartório e ITBI na compra do primeiro imóvel pelo MCMV?',
    answer:
      'Sim. Pela Lei Federal nº 6.015/1973 (Lei de Registros Públicos), a aquisição do primeiro imóvel residencial financiado pelo Sistema Financeiro de Habitação (SFH) tem direito a 50% de desconto nos emolumentos de registro em cartório. Já o ITBI (imposto municipal) varia conforme a legislação de cada prefeitura, e algumas construtoras também oferecem condições promocionais de documentação conforme campanha vigente.',
    keywords: 'itbi cartorio registro escritura 50 por cento desconto primeiro imovel',
  },
  {
    id: 'faq-eco-vic',
    category: 'regras',
    categoryLabel: 'Regras do Programa',
    question: 'O Eco Vic Horizonte em Franco da Rocha se enquadra no Minha Casa, Minha Vida?',
    answer:
      'Sim! O Eco Vic Horizonte (VIC Engenharia, na Vila Santista em Franco da Rocha – SP) é um empreendimento enquadrado no programa Minha Casa, Minha Vida com financiamento pela Caixa Econômica Federal, possibilidade de subsídio nas faixas elegíveis, uso do FGTS, sinal a partir de R$ 199 e entrada parcelada em até 60x conforme condições comerciais vigentes e análise de crédito.',
    keywords: 'eco vic horizonte franco da rocha vic engenharia mcmv caixa 199',
  },
];

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});

function resolveBracketByIncome(income: number): McmvBracket | null {
  if (income <= 3200) return MCMV_BRACKETS[0];
  if (income <= 5000) return MCMV_BRACKETS[1];
  if (income <= 9600) return MCMV_BRACKETS[2];
  if (income <= 13000) return MCMV_BRACKETS[3];
  return null;
}

export function MinhaCasaMinhaVidaPage() {
  const { siteSettings, cookieConsent } = usePortal();

  const [incomeInput, setIncomeInput] = useState<number>(4200);
  const [selectedBracketId, setSelectedBracketId] = useState<McmvBracket['id']>('faixa2');
  const [docProfile, setDocProfile] = useState<DocProfileKey>('clt');

  // Dynamic FAQ state
  const [faqSearch, setFaqSearch] = useState('');
  const [faqCategory, setFaqCategory] = useState<FaqCategory>('todas');
  const [openFaqIds, setOpenFaqIds] = useState<string[]>(['faq-subsidio', 'faq-faixa4']);

  const detectedBracket = useMemo(() => resolveBracketByIncome(incomeInput), [incomeInput]);

  const activeBracket = useMemo(
    () => MCMV_BRACKETS.find((b) => b.id === selectedBracketId) || MCMV_BRACKETS[0],
    [selectedBracketId]
  );

  const handleIncomeChange = (nextValue: number) => {
    const clamped = Math.max(1000, Math.min(18000, nextValue || 0));
    setIncomeInput(clamped);
    const match = resolveBracketByIncome(clamped);
    if (match) {
      setSelectedBracketId(match.id);
    }
  };

  const filteredFaqs = useMemo(() => {
    const q = faqSearch.trim().toLowerCase();
    return MCMV_FAQS.filter((item) => {
      if (faqCategory !== 'todas' && item.category !== faqCategory) return false;
      if (!q) return true;
      const haystack = `${item.question} ${item.answer} ${item.keywords} ${item.categoryLabel}`.toLowerCase();
      return haystack.includes(q);
    });
  }, [faqSearch, faqCategory]);

  const toggleFaq = (id: string) => {
    setOpenFaqIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allFilteredExpanded =
    filteredFaqs.length > 0 && filteredFaqs.every((f) => openFaqIds.includes(f.id));

  const toggleExpandAllFaqs = () => {
    if (allFilteredExpanded) {
      setOpenFaqIds([]);
    } else {
      setOpenFaqIds(filteredFaqs.map((f) => f.id));
    }
  };

  const waHref = buildWhatsAppHref(
    siteSettings.whatsappNumber,
    'Olá! Li a página do Minha Casa, Minha Vida no portal BARUK TIGERS e gostaria de fazer uma simulação com um corretor.'
  );

  return (
    <>
      <SeoHead
        title="Minha Casa, Minha Vida — Regras, Faixas e Tire suas Dúvidas"
        description="Guia completo e atualizado do programa Minha Casa, Minha Vida: faixas de renda (1 a 4), subsídio de até R$ 55 mil, juros, uso do FGTS, FGTS Futuro e FAQ interativo."
        ogImage={BRAND_IMAGES.ecoVicHorizonte}
        contentName="minha_casa_minha_vida"
        contentCategory="educacao_imobiliaria"
        jsonLd={{
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: MCMV_FAQS.map((item) => ({
            '@type': 'Question',
            name: item.question,
            acceptedAnswer: {
              '@type': 'Answer',
              text: item.answer,
            },
          })),
        }}
      />

      {/* Hero Editorial */}
      <section className="bg-[#101010] text-white py-14 sm:py-20 border-b border-white/10 tiger-stripe-pattern">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl space-y-5">
            <p className="text-xs font-semibold tracking-[0.16em] text-[#FF7900]">
              GUIA COMPLETO · PROGRAMA HABITACIONAL DO GOVERNO FEDERAL
            </p>
            <h1
              className="font-display font-black tracking-tight leading-[1.06]"
              style={{ fontSize: 'clamp(2.1rem, 4.4vw, 3.6rem)' }}
            >
              Minha Casa, Minha Vida: regras atuais, faixas e como funciona.
            </h1>
            <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl">
              Entenda de forma clara e concreta como funcionam as 4 faixas de renda urbana (incluindo
              a Faixa 4 para Classe Média), o subsídio federal de até R$ 55 mil, o uso do FGTS e do
              FGTS Futuro e todas as etapas até a aprovação na Caixa Econômica Federal.
            </p>

            <div className="flex flex-col sm:flex-row sm:flex-wrap gap-3 pt-1">
              <a
                href="#faixas"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[44px] text-sm font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors whitespace-nowrap"
              >
                Descobrir minha faixa
                <ArrowRight className="w-4 h-4" />
              </a>
              <a
                href="#faq"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 min-h-[44px] text-sm font-bold border border-white/25 hover:border-[#FF7900] text-white rounded-md transition-colors whitespace-nowrap"
              >
                <HelpCircle className="w-4 h-4 text-[#FF7900]" />
                Tire suas dúvidas (FAQ)
              </a>
            </div>
          </div>

          {/* 4 Concrete Program Numbers */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-6 border-t border-white/10">
            <div className="p-5 rounded-lg bg-[#1C1C1E] border border-white/10">
              <p className="font-display text-2xl font-black text-[#FF7900] tabular-nums">
                Até R$ 55 mil
              </p>
              <p className="text-xs font-semibold text-white mt-1">Subsídio federal (Faixas 1 e 2)</p>
              <p className="text-[11px] text-white/60 mt-1">
                Desconto direto que não precisa ser devolvido (até R$ 65 mil no Norte).
              </p>
            </div>
            <div className="p-5 rounded-lg bg-[#1C1C1E] border border-white/10">
              <p className="font-display text-2xl font-black text-white tabular-nums">
                Até R$ 13 mil
              </p>
              <p className="text-xs font-semibold text-white mt-1">4 faixas de renda familiar</p>
              <p className="text-[11px] text-white/60 mt-1">
                Inclui a nova Faixa 4 (Classe Média) para imóveis de até R$ 600 mil.
              </p>
            </div>
            <div className="p-5 rounded-lg bg-[#1C1C1E] border border-white/10">
              <p className="font-display text-2xl font-black text-white tabular-nums">
                4,00% a.a.*
              </p>
              <p className="text-xs font-semibold text-white mt-1">Menores juros habitacionais</p>
              <p className="text-[11px] text-white/60 mt-1">
                Taxas reduzidas com recursos do FGTS e desconto para cotistas.
              </p>
            </div>
            <div className="p-5 rounded-lg bg-[#1C1C1E] border border-white/10">
              <p className="font-display text-2xl font-black text-white tabular-nums">
                Até 420 meses
              </p>
              <p className="text-xs font-semibold text-white mt-1">Prazo máximo de pagamento</p>
              <p className="text-[11px] text-white/60 mt-1">
                Até 35 anos para pagar, com parcelas planejadas dentro da renda.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Bracket Finder & Full Table */}
      <section id="faixas" className="bg-white py-14 sm:py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold text-[#FF7900] mb-2">
              ENQUADRAMENTO INTERATIVO · REGRAS URBANAS VIGENTES
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#101010] tracking-tight">
              Descubra sua faixa no Minha Casa, Minha Vida
            </h2>
            <p className="text-sm sm:text-base text-neutral-600 mt-2 leading-relaxed">
              Informe sua renda familiar bruta mensal (soma dos salários de quem vai comprar junto,
              antes dos descontos) ou clique em uma das 4 faixas para consultar juros, subsídio e
              limite do imóvel.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left: Income Slider + Bracket Buttons */}
            <div className="lg:col-span-5 bg-[#F5F5F5] border border-neutral-200 rounded-lg p-6 space-y-6">
              <div>
                <div className="flex items-center justify-between gap-2 mb-2">
                  <label htmlFor="mcmv-income" className="text-xs font-bold text-[#101010]">
                    Renda familiar bruta mensal
                  </label>
                  <span className="font-display text-lg font-black text-[#FF7900] tabular-nums">
                    {currencyFormatter.format(incomeInput)}
                  </span>
                </div>
                <input
                  id="mcmv-income"
                  type="range"
                  min={1500}
                  max={15000}
                  step={100}
                  value={Math.min(15000, Math.max(1500, incomeInput))}
                  onChange={(e) => handleIncomeChange(Number(e.target.value))}
                  className="w-full accent-[#FF7900] cursor-pointer"
                />
                <div className="flex justify-between text-[11px] text-neutral-500 mt-1 tabular-nums">
                  <span>R$ 1.500</span>
                  <span>R$ 5.000</span>
                  <span>R$ 9.600</span>
                  <span>R$ 15.000</span>
                </div>
              </div>

              <div>
                <label htmlFor="mcmv-income-num" className="block text-xs font-semibold text-neutral-700 mb-1.5">
                  Ou digite o valor exato (R$):
                </label>
                <input
                  id="mcmv-income-num"
                  type="number"
                  min={1000}
                  max={30000}
                  step={100}
                  value={incomeInput}
                  onChange={(e) => handleIncomeChange(Number(e.target.value))}
                  className="w-full px-3.5 py-2.5 text-sm bg-white border border-neutral-300 rounded-md tabular-nums focus:border-[#FF7900] focus:outline-none"
                />
              </div>

              {detectedBracket ? (
                <div className="p-4 rounded-md bg-[#101010] text-white space-y-1">
                  <p className="text-[11px] font-semibold text-[#FF7900]">
                    Enquadramento orientativo para {currencyFormatter.format(incomeInput)}/mês
                  </p>
                  <p className="font-display text-lg font-extrabold">
                    {detectedBracket.code} — {detectedBracket.label}
                  </p>
                  <p className="text-xs text-white/75">{detectedBracket.subsidyDisplay}</p>
                </div>
              ) : (
                <div className="p-4 rounded-md bg-amber-50 border border-amber-300 text-amber-950 space-y-1">
                  <p className="text-xs font-bold">Acima do teto de R$ 13.000/mês do MCMV</p>
                  <p className="text-xs leading-relaxed">
                    Para rendas superiores a R$ 13.000, o financiamento imobiliário segue as
                    modalidades do SBPE (Sistema Brasileiro de Poupança e Empréstimo), também com
                    possibilidade de uso do FGTS dentro das regras vigentes.
                  </p>
                </div>
              )}

              <div className="space-y-2">
                <p className="text-xs font-bold text-neutral-600">Explorar todas as faixas:</p>
                <div className="grid grid-cols-2 gap-2">
                  {MCMV_BRACKETS.map((b) => (
                    <button
                      key={b.id}
                      type="button"
                      onClick={() => {
                        setSelectedBracketId(b.id);
                        setIncomeInput(
                          b.id === 'faixa1'
                            ? 2600
                            : b.id === 'faixa2'
                            ? 4200
                            : b.id === 'faixa3'
                            ? 7200
                            : 11000
                        );
                      }}
                      aria-pressed={selectedBracketId === b.id}
                      className={`px-3 py-2.5 min-h-[42px] text-left rounded-md border transition-colors cursor-pointer ${
                        selectedBracketId === b.id
                          ? 'bg-[#101010] text-white border-[#101010]'
                          : 'bg-white text-[#101010] border-neutral-300 hover:border-[#FF7900]'
                      }`}
                    >
                      <span
                        className={`block text-xs font-extrabold ${
                          selectedBracketId === b.id ? 'text-[#FF7900]' : 'text-[#101010]'
                        }`}
                      >
                        {b.code}
                      </span>
                      <span
                        className={`block text-[11px] tabular-nums ${
                          selectedBracketId === b.id ? 'text-white/75' : 'text-neutral-500'
                        }`}
                      >
                        {b.id === 'faixa1'
                          ? 'Até R$ 3,2 mil'
                          : b.id === 'faixa2'
                          ? 'R$ 3,2 a 5 mil'
                          : b.id === 'faixa3'
                          ? 'R$ 5 a 9,6 mil'
                          : 'R$ 9,6 a 13 mil'}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Active Bracket Detailed Card */}
            <div className="lg:col-span-7 border border-neutral-200 rounded-lg overflow-hidden bg-white">
              <div className="bg-[#101010] text-white p-6 sm:p-7 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold tracking-[0.14em] text-[#FF7900]">
                    CONDIÇÕES DA {activeBracket.code.toUpperCase()}
                  </p>
                  <h3 className="font-display text-2xl font-black mt-1">{activeBracket.label}</h3>
                </div>
                <span className="text-xs font-bold text-white/80 tabular-nums shrink-0">
                  {activeBracket.maxTerm}
                </span>
              </div>

              <div className="p-6 sm:p-7 space-y-6">
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="p-4 rounded-md bg-[#F5F5F5] border border-neutral-200">
                    <dt className="text-xs text-neutral-500 font-semibold">Faixa de Renda Bruta</dt>
                    <dd className="font-display text-base font-extrabold text-[#101010] mt-1 tabular-nums">
                      {activeBracket.incomeDisplay}
                    </dd>
                  </div>
                  <div className="p-4 rounded-md bg-[#F5F5F5] border border-neutral-200">
                    <dt className="text-xs text-neutral-500 font-semibold">Teto do Imóvel</dt>
                    <dd className="font-display text-base font-extrabold text-[#101010] mt-1">
                      {activeBracket.propertyCap}
                    </dd>
                  </div>
                  <div className="p-4 rounded-md bg-[#F5F5F5] border border-neutral-200">
                    <dt className="text-xs text-neutral-500 font-semibold">Taxas de Juros Oficiais</dt>
                    <dd className="font-display text-sm sm:text-base font-extrabold text-[#101010] mt-1">
                      {activeBracket.interestRange}
                    </dd>
                  </div>
                  <div className="p-4 rounded-md bg-[#FF7900]/10 border border-[#FF7900]/30">
                    <dt className="text-xs text-[#101010] font-semibold">Subsídio Federal</dt>
                    <dd className="font-display text-sm sm:text-base font-extrabold text-[#101010] mt-1">
                      {activeBracket.subsidyDisplay}
                    </dd>
                  </div>
                </dl>

                <p className="text-sm font-semibold text-[#101010]">{activeBracket.highlight}</p>

                <ul className="space-y-2.5 text-sm text-neutral-700 leading-relaxed">
                  {activeBracket.details.map((line, i) => (
                    <li key={i} className="flex items-start gap-2.5">
                      <Check className="w-4 h-4 text-[#FF7900] shrink-0 mt-0.5" />
                      <span>{line}</span>
                    </li>
                  ))}
                </ul>

                <div className="pt-4 border-t border-neutral-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <p className="text-xs text-neutral-500 leading-relaxed">
                    *Valores de referência urbana sujeitos às regras vigentes do Conselho Curador do
                    FGTS e à análise individual da Caixa Econômica Federal.
                  </p>
                  <a
                    href="#simulador-mcmv"
                    className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 min-h-[42px] text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors whitespace-nowrap shrink-0"
                  >
                    <Calculator className="w-4 h-4" />
                    Simular parcela agora
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Clean Full Comparison Matrix */}
          <div className="overflow-x-auto border border-neutral-200 rounded-lg">
            <table className="w-full text-left border-collapse min-w-[680px]">
              <thead>
                <tr className="bg-[#101010] text-white text-xs">
                  <th className="py-3.5 px-4 font-bold">Faixa</th>
                  <th className="py-3.5 px-4 font-bold">Renda Familiar Bruta</th>
                  <th className="py-3.5 px-4 font-bold">Juros Nominais (Ref.)</th>
                  <th className="py-3.5 px-4 font-bold">Subsídio Federal</th>
                  <th className="py-3.5 px-4 font-bold">Teto do Imóvel</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-neutral-200 text-xs sm:text-sm">
                {MCMV_BRACKETS.map((b) => (
                  <tr
                    key={b.id}
                    className={
                      selectedBracketId === b.id
                        ? 'bg-[#FF7900]/5 font-medium'
                        : 'bg-white hover:bg-neutral-50'
                    }
                  >
                    <td className="py-3.5 px-4 font-display font-extrabold text-[#101010] whitespace-nowrap">
                      {b.code}
                    </td>
                    <td className="py-3.5 px-4 text-neutral-700 tabular-nums">{b.incomeDisplay}</td>
                    <td className="py-3.5 px-4 text-neutral-700">{b.interestRange}</td>
                    <td className="py-3.5 px-4 text-neutral-700">{b.subsidyDisplay}</td>
                    <td className="py-3.5 px-4 text-neutral-700">{b.propertyCap}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* Como Funciona Passo a Passo */}
      <section id="como-funciona" className="bg-[#F5F5F5] py-14 sm:py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold text-[#FF7900] mb-2">PASSO A PASSO CONCRETO</p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#101010] tracking-tight">
              Como funciona o programa do início até as chaves
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
            {JOURNEY_STEPS.map((item) => (
              <div
                key={item.step}
                className="bg-white border border-neutral-200 rounded-lg p-5 flex flex-col"
              >
                <span className="font-display text-sm font-black text-[#FF7900] tabular-nums">
                  {item.step}
                </span>
                <h3 className="font-display text-base font-extrabold text-[#101010] mt-2 mb-2">
                  {item.title}
                </h3>
                <p className="text-xs sm:text-sm text-neutral-600 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Requisitos, Impedimentos, FGTS e Documentação */}
      <section className="bg-white py-14 sm:py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Quem pode */}
            <div className="p-6 sm:p-7 bg-[#F5F5F5] border border-neutral-200 rounded-lg space-y-4">
              <div className="flex items-center gap-2.5">
                <ShieldCheck className="w-5 h-5 text-[#FF7900]" />
                <h2 className="font-display text-xl font-extrabold text-[#101010]">
                  Requisitos oficiais — Quem pode participar
                </h2>
              </div>
              <ul className="space-y-2.5 text-sm text-neutral-700 leading-relaxed">
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#FF7900] shrink-0 mt-0.5" />
                  <span>Ser brasileiro nato, naturalizado ou estrangeiro com visto permanente.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#FF7900] shrink-0 mt-0.5" />
                  <span>Ter 18 anos completos ou ser legalmente emancipado.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#FF7900] shrink-0 mt-0.5" />
                  <span>Comprovar renda familiar bruta compatível com uma das 4 faixas urbanas.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#FF7900] shrink-0 mt-0.5" />
                  <span>Passar pela análise cadastral e de crédito da Caixa Econômica Federal.</span>
                </li>
                <li className="flex items-start gap-2">
                  <Check className="w-4 h-4 text-[#FF7900] shrink-0 mt-0.5" />
                  <span>
                    Escolher imóvel residencial enquadrado nos tetos e normas técnicas do programa.
                  </span>
                </li>
              </ul>
            </div>

            {/* Impedimentos */}
            <div className="p-6 sm:p-7 bg-[#101010] text-white border border-white/10 rounded-lg space-y-4">
              <div className="flex items-center gap-2.5">
                <AlertCircle className="w-5 h-5 text-[#FF7900]" />
                <h2 className="font-display text-xl font-extrabold">
                  Atenção — Principais impedimentos legais
                </h2>
              </div>
              <ul className="space-y-2.5 text-sm text-white/80 leading-relaxed">
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-[#FF7900] shrink-0 mt-0.5" />
                  <span>
                    Já ser proprietário, promitente comprador ou detentor de financiamento de outro
                    imóvel residencial no município onde mora ou deseja comprar.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-[#FF7900] shrink-0 mt-0.5" />
                  <span>
                    Já ter sido beneficiado anteriormente por programa habitacional federal com
                    subsídio (subvenção econômica).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-[#FF7900] shrink-0 mt-0.5" />
                  <span>
                    Possuir restrições cadastrais ativas (SPC, Serasa, CADIN ou pendência fiscal) no
                    momento da contratação do financiamento com recursos do FGTS.
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <X className="w-4 h-4 text-[#FF7900] shrink-0 mt-0.5" />
                  <span>
                    Comprometer mais de 30% da renda bruta familiar comprovada com a prestação
                    habitacional (critério usual de crédito bancário).
                  </span>
                </li>
              </ul>
            </div>
          </div>

          {/* FGTS & FGTS Futuro Highlight Row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 border border-neutral-200 rounded-lg space-y-2.5">
              <Wallet className="w-6 h-6 text-[#FF7900]" strokeWidth={1.75} />
              <h3 className="font-display text-base font-extrabold text-[#101010]">
                Uso do Saldo do FGTS
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Quem soma pelo menos 3 anos sob o regime do FGTS pode utilizar o saldo acumulado para
                compor a entrada, reduzir o valor financiado ou amortizar prestações ao longo do
                contrato.
              </p>
            </div>
            <div className="p-6 border border-neutral-200 rounded-lg space-y-2.5">
              <Landmark className="w-6 h-6 text-[#FF7900]" strokeWidth={1.75} />
              <h3 className="font-display text-base font-extrabold text-[#101010]">FGTS Futuro</h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                Modalidade que permite a trabalhadores com carteira assinada nas faixas iniciais usar
                os depósitos mensais futuros (8% pagos pelo empregador) para complementar a parcela e
                ampliar o poder de aprovação.
              </p>
            </div>
            <div className="p-6 border border-neutral-200 rounded-lg space-y-2.5">
              <Users className="w-6 h-6 text-[#FF7900]" strokeWidth={1.75} />
              <h3 className="font-display text-base font-extrabold text-[#101010]">
                Composição de Renda
              </h3>
              <p className="text-sm text-neutral-600 leading-relaxed">
                É possível somar a renda de cônjuges, namorados, familiares ou amigos no mesmo
                contrato. A soma amplia o financiamento aprovado e facilita o planejamento da entrada.
              </p>
            </div>
          </div>

          {/* Interactive Document Checklist by Profile */}
          <div className="border border-neutral-200 rounded-lg overflow-hidden">
            <div className="bg-[#F5F5F5] p-6 border-b border-neutral-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <FileText className="w-5 h-5 text-[#FF7900] shrink-0 mt-0.5" />
                <div>
                  <h3 className="font-display text-lg font-extrabold text-[#101010]">
                    Checklist de Documentação por Perfil Profissional
                  </h3>
                  <p className="text-xs text-neutral-600 mt-0.5">
                    Selecione seu perfil para ver os documentos normalmente pedidos pela Caixa na
                    análise de crédito.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(DOC_PROFILES) as DocProfileKey[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setDocProfile(key)}
                    aria-pressed={docProfile === key}
                    className={`px-3.5 py-2 min-h-[40px] text-xs font-bold rounded-md border transition-colors cursor-pointer whitespace-nowrap ${
                      docProfile === key
                        ? 'bg-[#101010] text-white border-[#101010]'
                        : 'bg-white text-neutral-700 border-neutral-300 hover:border-[#FF7900]'
                    }`}
                  >
                    {DOC_PROFILES[key].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-6 bg-white space-y-4">
              <p className="text-sm font-semibold text-[#101010]">
                {DOC_PROFILES[docProfile].subtitle}
              </p>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm text-neutral-700">
                {DOC_PROFILES[docProfile].items.map((docItem, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <Check className="w-4 h-4 text-[#FF7900] shrink-0 mt-0.5" />
                    <span>{docItem}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Dynamic Educational FAQ */}
      <section id="faq" className="bg-[#F5F5F5] py-14 sm:py-20 border-b border-neutral-200">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="space-y-3">
            <p className="text-xs font-semibold tracking-[0.14em] text-[#FF7900]">
              TIRE SUAS DÚVIDAS · FAQ INTERATIVO E EDUCATIVO
            </p>
            <h2 className="font-display text-2xl sm:text-4xl font-extrabold text-[#101010] tracking-tight">
              Perguntas frequentes sobre o Minha Casa, Minha Vida
            </h2>
            <p className="text-sm sm:text-base text-neutral-600">
              Use a busca ou filtre por assunto para encontrar respostas diretas e reais sobre
              subsídio, FGTS, autônomos, entrada, juros de obra e aprovação bancária.
            </p>
          </div>

          {/* Search & Topic Filters */}
          <div className="bg-white border border-neutral-200 rounded-lg p-5 space-y-4">
            <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-neutral-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={faqSearch}
                  onChange={(e) => setFaqSearch(e.target.value)}
                  placeholder="Digite uma palavra-chave (ex: FGTS, subsídio, autônomo, nome sujo, entrada)..."
                  aria-label="Pesquisar nas perguntas frequentes do Minha Casa, Minha Vida"
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-[#F5F5F5] border border-neutral-300 rounded-md focus:bg-white focus:border-[#FF7900] focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-between sm:justify-end gap-3 text-xs shrink-0">
                <span className="text-neutral-600 tabular-nums">
                  {filteredFaqs.length}{' '}
                  {filteredFaqs.length === 1 ? 'pergunta' : 'perguntas'}
                </span>
                {filteredFaqs.length > 0 && (
                  <button
                    type="button"
                    onClick={toggleExpandAllFaqs}
                    className="font-bold text-[#FF7900] hover:text-[#FF5100] cursor-pointer whitespace-nowrap"
                  >
                    {allFilteredExpanded ? 'Recolher todas' : 'Abrir todas'}
                  </button>
                )}
              </div>
            </div>

            <div className="flex flex-wrap gap-1.5">
              {FAQ_CATEGORIES.map((cat) => (
                <button
                  key={cat.key}
                  type="button"
                  onClick={() => setFaqCategory(cat.key)}
                  aria-pressed={faqCategory === cat.key}
                  className={`px-3 py-2 min-h-[38px] text-xs font-semibold rounded-md border transition-colors cursor-pointer ${
                    faqCategory === cat.key
                      ? 'bg-[#101010] text-white border-[#101010]'
                      : 'bg-[#F5F5F5] text-neutral-700 border-neutral-200 hover:border-[#101010]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>
          </div>

          {/* FAQ Accordion List */}
          {filteredFaqs.length === 0 ? (
            <div className="bg-white border border-neutral-200 rounded-lg p-10 text-center space-y-3">
              <p className="font-display text-base font-bold text-[#101010]">
                Nenhuma pergunta encontrada para “{faqSearch}”
              </p>
              <p className="text-sm text-neutral-600">
                Limpe o filtro ou fale diretamente com um corretor da equipe BARUK TIGERS para tirar
                sua dúvida específica.
              </p>
              <button
                type="button"
                onClick={() => {
                  setFaqSearch('');
                  setFaqCategory('todas');
                }}
                className="px-4 py-2.5 text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md cursor-pointer"
              >
                Mostrar todas as perguntas
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredFaqs.map((item) => {
                const isOpen = openFaqIds.includes(item.id);
                return (
                  <div
                    key={item.id}
                    className="bg-white border border-neutral-200 rounded-lg overflow-hidden"
                  >
                    <button
                      type="button"
                      onClick={() => toggleFaq(item.id)}
                      aria-expanded={isOpen}
                      className="w-full px-5 sm:px-6 py-4 min-h-[52px] text-left flex items-start sm:items-center justify-between gap-4 cursor-pointer hover:bg-neutral-50 transition-colors"
                    >
                      <div className="space-y-1">
                        <span className="block text-[11px] font-bold text-[#FF7900]">
                          {item.categoryLabel}
                        </span>
                        <span className="font-display text-sm sm:text-base font-bold text-[#101010] block leading-snug">
                          {item.question}
                        </span>
                      </div>
                      <ChevronDown
                        className={`w-5 h-5 text-[#FF7900] shrink-0 mt-1 sm:mt-0 transition-transform ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="px-5 sm:px-6 pb-5 pt-3 text-sm text-neutral-700 leading-relaxed border-t border-neutral-100">
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Embedded Financing Simulator */}
      <section id="simulador-mcmv" className="bg-white py-14 sm:py-20 border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <FinancingSimulator />
        </div>
      </section>

      {/* Eco Vic Horizonte CTA + Legal Transparency */}
      <section className="bg-[#F5F5F5] py-14 sm:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <div className="bg-[#101010] text-white rounded-lg p-6 sm:p-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-2xl">
              <p className="inline-flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#FF7900]">
                <Building2 className="w-4 h-4" />
                EMPREENDIMENTO ENQUADRADO NO PROGRAMA
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-black leading-tight">
                Conheça o Eco Vic Horizonte em Franco da Rocha (SP)
              </h2>
              <p className="text-sm text-white/80 leading-relaxed">
                Apartamentos de 2 dormitórios com lazer completo entregue equipado e decorado,
                financiamento pelo Minha Casa, Minha Vida na Caixa, uso do FGTS, sinal a partir de
                R$ 199 e entrada em até 60x conforme condições vigentes.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row lg:flex-col xl:flex-row gap-3 shrink-0">
              <Link
                to="/empreendimentos/eco-vic-horizonte"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[44px] text-xs font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors whitespace-nowrap"
              >
                Ver Eco Vic Horizonte
                <ArrowRight className="w-4 h-4" />
              </Link>
              {waHref && (
                <a
                  href={waHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() =>
                    trackEvent('WhatsAppClick', cookieConsent, {
                      contentName: 'pagina_mcmv',
                      contentCategory: 'atendimento',
                    })
                  }
                  className="inline-flex items-center justify-center gap-2 px-5 py-3.5 min-h-[44px] text-xs font-bold border border-white/25 hover:border-[#FF7900] text-white rounded-md transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4 text-[#FF7900]" />
                  Simular no WhatsApp
                </a>
              )}
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-xs text-neutral-600 leading-relaxed max-w-5xl">
            <Info className="w-4 h-4 text-[#FF7900] shrink-0 mt-0.5" />
            <p>
              <strong>Aviso de transparência:</strong> as faixas de renda, tetos de imóveis,
              subsídios, taxas de juros e normas do programa Minha Casa, Minha Vida são definidos
              exclusivamente pelo Governo Federal, Ministério das Cidades, Conselho Curador do FGTS
              e Caixa Econômica Federal, podendo sofrer atualizações normativas. A equipe BARUK
              TIGERS realiza orientação consultiva e não garante aprovação de crédito bancário.
            </p>
          </div>
        </div>
      </section>
    </>
  );
}
