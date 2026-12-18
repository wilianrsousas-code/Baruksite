import { useMemo, useState } from 'react';
import { ArrowRight, Calculator, CheckCircle2, Info } from 'lucide-react';
import { LeadCaptureForm } from './LeadCaptureForm';

interface FinancingSimulatorProps {
  defaultPropertyValue?: number;
  developmentName?: string;
  onApplyToForm?: (simulationSummary: string) => void;
  compact?: boolean;
}

type ModalityKey = 'habitacional' | 'sbpe';

const MODALITIES: Record<
  ModalityKey,
  { label: string; annualRate: number; helper: string }
> = {
  habitacional: {
    label: 'Programa Habitacional (ref. ~7,66% a.a.)',
    annualRate: 0.0766,
    helper: 'Referência orientativa para faixas habitacionais com juros reduzidos.',
  },
  sbpe: {
    label: 'Financiamento Padrão SBPE (ref. ~9,99% a.a.)',
    annualRate: 0.0999,
    helper: 'Referência orientativa para financiamento imobiliário tradicional.',
  },
};

const TERM_OPTIONS = [180, 240, 300, 360, 420];

const currencyFormatter = new Intl.NumberFormat('pt-BR', {
  style: 'currency',
  currency: 'BRL',
  maximumFractionDigits: 0,
});

function formatBRL(value: number): string {
  return currencyFormatter.format(Math.max(0, Math.round(value)));
}

export function FinancingSimulator({
  defaultPropertyValue,
  developmentName,
  onApplyToForm,
  compact = false,
}: FinancingSimulatorProps) {
  const initialProperty =
    defaultPropertyValue && defaultPropertyValue >= 150000 && defaultPropertyValue <= 1500000
      ? Math.round(defaultPropertyValue / 5000) * 5000
      : 260000;

  const [propertyValue, setPropertyValue] = useState<number>(initialProperty);
  const [monthlyIncome, setMonthlyIncome] = useState<number>(5500);
  const [downPayment, setDownPayment] = useState<number>(Math.round(initialProperty * 0.1));
  const [fgtsBalance, setFgtsBalance] = useState<number>(15000);
  const [termMonths, setTermMonths] = useState<number>(360);
  const [modality, setModality] = useState<ModalityKey>('habitacional');
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [sentToSidebar, setSentToSidebar] = useState(false);

  const calculation = useMemo(() => {
    const safeProperty = Math.max(100000, Math.min(2000000, propertyValue || 0));
    const safeIncome = Math.max(1500, monthlyIncome || 1500);
    const safeDown = Math.max(0, Math.min(safeProperty, downPayment || 0));
    const safeFgts = Math.max(0, Math.min(safeProperty - safeDown, fgtsBalance || 0));

    const totalEntry = safeDown + safeFgts;
    const financedAmount = Math.max(0, safeProperty - totalEntry);
    const entryPercent = safeProperty > 0 ? (totalEntry / safeProperty) * 100 : 0;

    const annualRate = MODALITIES[modality].annualRate;
    const monthlyRate = Math.pow(1 + annualRate, 1 / 12) - 1;
    const n = termMonths;

    // Tabela Price (estimativa de parcela fixa)
    let priceInstallment = 0;
    if (financedAmount > 0 && monthlyRate > 0) {
      const factor = Math.pow(1 + monthlyRate, n);
      priceInstallment = (financedAmount * (monthlyRate * factor)) / (factor - 1);
    }

    // Tabela SAC (1ª parcela estimada — decrescente)
    const sacFirstInstallment =
      financedAmount > 0 ? financedAmount / n + financedAmount * monthlyRate : 0;

    const incomeCommitment = safeIncome > 0 ? (priceInstallment / safeIncome) * 100 : 0;
    const withinRecommendedLimit = incomeCommitment <= 30;

    return {
      safeProperty,
      safeIncome,
      safeDown,
      safeFgts,
      totalEntry,
      financedAmount,
      entryPercent,
      priceInstallment,
      sacFirstInstallment,
      incomeCommitment,
      withinRecommendedLimit,
    };
  }, [propertyValue, monthlyIncome, downPayment, fgtsBalance, termMonths, modality]);

  const simulationSummary = useMemo(() => {
    const target = developmentName ? ` (${developmentName})` : '';
    return [
      `Simulação orientativa${target}:`,
      `Imóvel ${formatBRL(calculation.safeProperty)}`,
      `Entrada ${formatBRL(calculation.safeDown)}`,
      `FGTS ${formatBRL(calculation.safeFgts)}`,
      `Valor a financiar ${formatBRL(calculation.financedAmount)}`,
      `Prazo ${termMonths} meses`,
      `Parcela estimada (Price) ${formatBRL(calculation.priceInstallment)}/mês`,
      `Renda familiar informada ${formatBRL(calculation.safeIncome)}/mês.`,
    ].join(' | ');
  }, [calculation, developmentName, termMonths]);

  const handleSendSimulation = () => {
    if (onApplyToForm) {
      onApplyToForm(simulationSummary);
      setSentToSidebar(true);
      setTimeout(() => setSentToSidebar(false), 4000);
      return;
    }
    setShowLeadForm(true);
  };

  return (
    <div
      className={`bg-white border border-neutral-200 rounded-lg overflow-hidden ${
        compact ? '' : 'shadow-sm'
      }`}
    >
      <div className="bg-[#101010] text-white px-6 py-5 border-b border-white/10">
        <div className="flex items-center gap-2 text-xs font-semibold tracking-[0.14em] text-[#FF7900] mb-1">
          <Calculator className="w-4 h-4" />
          SIMULADOR ORIENTATIVO DE FINANCIAMENTO
        </div>
        <h2 className="font-display text-xl sm:text-2xl font-extrabold">
          {developmentName
            ? `Estime seu planejamento para ${developmentName}`
            : 'Simule entrada, FGTS e parcela estimada'}
        </h2>
        <p className="text-xs sm:text-sm text-white/70 mt-1">
          Ferramenta educativa para planejar seu primeiro imóvel antes de conversar com um corretor
          da equipe BARUK TIGERS.
        </p>
      </div>

      <div className="p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Controls */}
        <div className="lg:col-span-7 space-y-5">
          {/* Property Value */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
              <label htmlFor="sim-property" className="text-[#1C1C1E]">
                Valor estimado do imóvel
              </label>
              <span className="font-display text-sm font-extrabold text-[#101010] tabular-nums">
                {formatBRL(propertyValue)}
              </span>
            </div>
            <input
              id="sim-property"
              type="range"
              min={150000}
              max={1000000}
              step={5000}
              value={Math.min(1000000, Math.max(150000, propertyValue))}
              onChange={(e) => setPropertyValue(Number(e.target.value))}
              className="w-full accent-[#FF7900] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-neutral-500 mt-0.5 tabular-nums">
              <span>R$ 150 mil</span>
              <span>R$ 1 milhão</span>
            </div>
          </div>

          {/* Monthly Family Income */}
          <div>
            <div className="flex items-center justify-between text-xs font-semibold mb-1.5">
              <label htmlFor="sim-income" className="text-[#1C1C1E]">
                Renda familiar bruta mensal
              </label>
              <span className="font-display text-sm font-extrabold text-[#101010] tabular-nums">
                {formatBRL(monthlyIncome)}
              </span>
            </div>
            <input
              id="sim-income"
              type="range"
              min={2000}
              max={30000}
              step={250}
              value={Math.min(30000, Math.max(2000, monthlyIncome))}
              onChange={(e) => setMonthlyIncome(Number(e.target.value))}
              className="w-full accent-[#FF7900] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-neutral-500 mt-0.5 tabular-nums">
              <span>R$ 2.000</span>
              <span>R$ 30.000</span>
            </div>
          </div>

          {/* Down payment & FGTS */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="sim-down" className="block text-xs font-semibold text-[#1C1C1E] mb-1.5">
                Entrada disponível (R$)
              </label>
              <input
                id="sim-down"
                type="number"
                min={0}
                max={propertyValue}
                step={1000}
                value={downPayment}
                onChange={(e) => setDownPayment(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md tabular-nums focus:border-[#FF7900] focus:outline-none"
              />
            </div>

            <div>
              <label htmlFor="sim-fgts" className="block text-xs font-semibold text-[#1C1C1E] mb-1.5">
                FGTS estimado (R$)
              </label>
              <input
                id="sim-fgts"
                type="number"
                min={0}
                max={propertyValue}
                step={1000}
                value={fgtsBalance}
                onChange={(e) => setFgtsBalance(Math.max(0, Number(e.target.value) || 0))}
                className="w-full px-3.5 py-2.5 text-sm border border-neutral-300 rounded-md tabular-nums focus:border-[#FF7900] focus:outline-none"
              />
            </div>
          </div>

          {/* Term selector */}
          <div>
            <p className="text-xs font-semibold text-[#1C1C1E] mb-2">Prazo estimado (meses)</p>
            <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
              {TERM_OPTIONS.map((months) => (
                <button
                  key={months}
                  type="button"
                  onClick={() => setTermMonths(months)}
                  aria-pressed={termMonths === months}
                  className={`py-2 min-h-[40px] text-xs font-bold rounded-md border transition-colors cursor-pointer tabular-nums ${
                    termMonths === months
                      ? 'bg-[#101010] text-white border-[#101010]'
                      : 'bg-[#F5F5F5] text-neutral-700 border-neutral-200 hover:border-[#FF7900]'
                  }`}
                >
                  {months}m
                </button>
              ))}
            </div>
          </div>

          {/* Modality selector */}
          <div>
            <p className="text-xs font-semibold text-[#1C1C1E] mb-2">
              Referência de taxa anual estimada
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {(Object.keys(MODALITIES) as ModalityKey[]).map((key) => {
                const mod = MODALITIES[key];
                const active = modality === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setModality(key)}
                    className={`p-3 text-left rounded-md border transition-colors cursor-pointer ${
                      active
                        ? 'bg-[#FF7900]/10 border-[#FF7900] text-[#101010]'
                        : 'bg-white border-neutral-200 text-neutral-700 hover:border-neutral-400'
                    }`}
                  >
                    <span className="block text-xs font-bold">{mod.label}</span>
                    <span className="block text-[11px] text-neutral-600 mt-0.5">{mod.helper}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-5 flex flex-col justify-between bg-[#F5F5F5] border border-neutral-200 rounded-lg p-6 space-y-5">
          <div className="space-y-4">
            <div className="pb-4 border-b border-neutral-200">
              <p className="text-xs font-semibold text-neutral-500">
                Parcela estimada (Tabela Price · referência)
              </p>
              <p className="font-display text-3xl sm:text-4xl font-black text-[#101010] mt-1 tabular-nums">
                {formatBRL(calculation.priceInstallment)}
                <span className="text-sm font-semibold text-neutral-500">/mês</span>
              </p>
              <p className="text-xs text-neutral-600 mt-1 tabular-nums">
                1ª parcela estimada na Tabela SAC:{' '}
                <strong className="text-[#101010]">
                  {formatBRL(calculation.sacFirstInstallment)}
                </strong>
              </p>
            </div>

            <dl className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between">
                <dt className="text-neutral-600">Entrada + FGTS ({calculation.entryPercent.toFixed(0)}%)</dt>
                <dd className="font-bold text-[#101010] tabular-nums">
                  {formatBRL(calculation.totalEntry)}
                </dd>
              </div>
              <div className="flex items-center justify-between">
                <dt className="text-neutral-600">Valor estimado a financiar</dt>
                <dd className="font-bold text-[#101010] tabular-nums">
                  {formatBRL(calculation.financedAmount)}
                </dd>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-neutral-200">
                <dt className="text-neutral-600">Comprometimento estimado da renda</dt>
                <dd
                  className={`font-bold tabular-nums ${
                    calculation.withinRecommendedLimit ? 'text-emerald-700' : 'text-amber-700'
                  }`}
                >
                  {calculation.incomeCommitment.toFixed(1)}%
                </dd>
              </div>
            </dl>

            <p
              className={`text-[11px] leading-relaxed p-3 rounded-md border ${
                calculation.withinRecommendedLimit
                  ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  : 'bg-amber-50 border-amber-200 text-amber-900'
              }`}
            >
              {calculation.withinRecommendedLimit
                ? 'Dentro da faixa usual de comprometimento bancário (até 30% da renda bruta familiar).'
                : 'Acima da referência usual de 30% da renda. Um corretor pode orientar alternativas de prazo, entrada ou composição de renda.'}
            </p>
          </div>

          <div className="space-y-3">
            <button
              type="button"
              onClick={handleSendSimulation}
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 text-xs sm:text-sm font-bold bg-[#FF7900] hover:bg-[#FF5100] text-white rounded-md transition-colors cursor-pointer"
            >
              {sentToSidebar ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Simulação preenchida no formulário ao lado
                </>
              ) : (
                <>
                  Enviar simulação para um corretor
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>

            <div className="flex items-start gap-2 text-[11px] text-neutral-500 leading-relaxed">
              <Info className="w-3.5 h-3.5 shrink-0 mt-0.5 text-neutral-400" />
              <span>
                Cálculo estritamente orientativo (não inclui seguros MIP/DFI, taxas bancárias,
                correção TR ou subsídios). Não constitui proposta oficial nem garantia de aprovação
                de crédito bancário.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Inline RD Station Lead Capture when used standalone (e.g. Guia do Comprador) */}
      {showLeadForm && !onApplyToForm && (
        <div className="px-6 sm:px-8 pb-8 pt-6 bg-[#F5F5F5] border-t border-neutral-200">
          <div className="max-w-2xl mx-auto bg-white border border-neutral-200 rounded-lg p-6">
            <LeadCaptureForm
              funnel="real_estate"
              developmentName={developmentName}
              campaignTag="simulador_financiamento"
              initialMessage={simulationSummary}
              title="Receba uma análise real com a equipe BARUK TIGERS"
              subtitle="Seus dados da simulação já foram preenchidos abaixo para agilizar o atendimento com nossa equipe."
              submitLabel="Enviar simulação para atendimento"
            />
          </div>
        </div>
      )}
    </div>
  );
}
