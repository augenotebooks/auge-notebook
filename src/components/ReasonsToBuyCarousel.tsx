import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Check,
  ChevronRight,
  CreditCard,
  Laptop,
  MapPin,
  MessageCircle,
  ShieldCheck,
  X,
} from 'lucide-react';
import { motion, useTransform } from 'motion/react';
import {
  buildWhatsAppLink,
  formatBRLDecimal,
} from '../data/storeCatalog';
import { useSmoothScrollProgress } from '../hooks/useSmoothScrollMotion';
import { ReasonVisual } from './HardwareVisual';

export type InteractiveReasonId = 'payment' | 'tradein' | 'revision' | 'visit';

interface InteractiveReasonCard {
  id: InteractiveReasonId;
  eyebrow: string;
  titlePrefix: string;
  titleHighlight: string;
  titleSuffix: string;
  description: string;
  visualType: 'card' | 'education' | 'custom' | 'shipping';
}

const REFERENCE_REASON_CARDS: InteractiveReasonCard[] = [
  {
    id: 'payment',
    eyebrow: 'Opções de pagamento',
    titlePrefix: 'Condições no ',
    titleHighlight: 'Pix',
    titleSuffix: ' e a prazo.',
    description: 'Mais flexibilidade e segurança para você fechar seu negócio.',
    visualType: 'card',
  },
  {
    id: 'tradein',
    eyebrow: 'Compramos seu notebook',
    titlePrefix: 'Avaliação ',
    titleHighlight: 'gratuita',
    titleSuffix: ' e rápida.',
    description:
      'Envie as informações do seu equipamento e receba uma proposta na hora.',
    visualType: 'education',
  },
  {
    id: 'revision',
    eyebrow: 'Garantia técnica',
    titlePrefix: 'Seminovos ',
    titleHighlight: 'testados.',
    titleSuffix: '',
    description:
      'Bateria, tela, ciclos e funcionamento validados antes de ir ao catálogo.',
    visualType: 'custom',
  },
  {
    id: 'visit',
    eyebrow: 'Brasília – DF',
    titlePrefix: 'Combine sua ',
    titleHighlight: 'visita.',
    titleSuffix: '',
    description:
      'Confira os equipamentos pessoalmente antes de fechar negócio.',
    visualType: 'shipping',
  },
];

const PAYMENT_PRESETS = [
  { label: 'Vivobook 15', value: 2999.99 },
  { label: 'Dell G15', value: 3749.99 },
  { label: 'MacBook M3', value: 5800 },
  { label: 'MacBook M5', value: 7999 },
];

const REVISION_TABS = [
  {
    id: 'battery',
    label: 'Bateria & Ciclos',
    summary:
      'Medição real de ciclos, retenção de carga e estabilidade sob carga contínua.',
    checks: [
      'Contagem exata de ciclos informada antes da reserva',
      'Teste de descarga e autonomia mínima validada',
      'Fonte original ou homologada testada em bancada',
    ],
  },
  {
    id: 'screen',
    label: 'Tela & Carcaça',
    summary:
      'Inspeção óptica sob luz controlada para garantir transparência estética.',
    checks: [
      'Verificação de pixels, brilho uniforme e anti-reflexo',
      'Dobradiças, teclas retroiluminadas e trackpad calibrados',
      'Registro honesto de qualquer micro-marca de uso',
    ],
  },
  {
    id: 'board',
    label: 'Performance & Placa',
    summary:
      'Estresse térmico, leitura SMART do SSD NVMe e portas I/O conferidas.',
    checks: [
      'Stress test de CPU, GPU e controle térmico sem throttling',
      'Saúde do SSD NVMe, memórias e conectividade Wi-Fi / USB-C',
      'Garantia técnica ativa e suporte pós-venda em Brasília',
    ],
  },
] as const;

interface ReasonsToBuyCarouselProps {
  onOpenStoreConfigurator: () => void;
  onNavigateToTradeIn?: () => void;
  onSelectSeminovos?: () => void;
}

function renderCardIcon(id: InteractiveReasonId) {
  const cls =
    'h-6 w-6 shrink-0 text-[#58c4ff] drop-shadow-[0_0_10px_rgba(0,168,243,0.75)]';
  switch (id) {
    case 'payment':
      return <CreditCard className={cls} strokeWidth={1.65} aria-hidden="true" />;
    case 'tradein':
      return <Laptop className={cls} strokeWidth={1.65} aria-hidden="true" />;
    case 'revision':
      return <ShieldCheck className={cls} strokeWidth={1.65} aria-hidden="true" />;
    case 'visit':
      return <MapPin className={cls} strokeWidth={1.65} aria-hidden="true" />;
  }
}

export function ReasonsToBuyCarousel({
  onOpenStoreConfigurator,
  onNavigateToTradeIn,
  onSelectSeminovos,
}: ReasonsToBuyCarouselProps) {
  const [activeCardId, setActiveCardId] =
    useState<InteractiveReasonId | null>(null);

  // Payment simulator state
  const [simAmount, setSimAmount] = useState<string>('5800');
  const [simInstallments, setSimInstallments] = useState<number>(12);

  // Revision checklist tab state
  const [revisionTabId, setRevisionTabId] =
    useState<(typeof REVISION_TABS)[number]['id']>('battery');

  // Visit scheduler state
  const [visitShift, setVisitShift] = useState<'Manhã (09h–12h)' | 'Tarde (13h–18h)'>(
    'Tarde (13h–18h)'
  );
  const [visitEquipment, setVisitEquipment] = useState<string>('MacBook Air M3 / M5');

  const sectionRef = useRef<HTMLElement>(null);
  const smoothScroll = useSmoothScrollProgress(sectionRef, [
    'start end',
    'center center',
  ]);
  const gridY = useTransform(smoothScroll, [0, 1], [28, 0]);

  useEffect(() => {
    if (!activeCardId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setActiveCardId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [activeCardId]);

  const parsedAmount = useMemo(() => {
    const cleaned = simAmount.replace(/[^\d.,]/g, '').replace(',', '.');
    const num = Number.parseFloat(cleaned);
    return Number.isFinite(num) && num > 0 ? Math.min(num, 150000) : 0;
  }, [simAmount]);

  const installmentBreakdown = useMemo(() => {
    const rateMultiplier =
      simInstallments <= 3 ? 1.045 : simInstallments <= 6 ? 1.075 : 1.119;
    const totalCard = parsedAmount * rateMultiplier;
    const perMonth = totalCard / simInstallments;
    return {
      totalCard,
      perMonth,
      savingsOnPix: Math.max(0, totalCard - parsedAmount),
    };
  }, [parsedAmount, simInstallments]);

  const activeCard = useMemo(
    () => REFERENCE_REASON_CARDS.find((c) => c.id === activeCardId) ?? null,
    [activeCardId]
  );

  const activeRevisionTab = useMemo(
    () =>
      REVISION_TABS.find((t) => t.id === revisionTabId) ?? REVISION_TABS[0],
    [revisionTabId]
  );

  const paymentWhatsAppHref = buildWhatsAppLink(
    `Olá, equipe AUGE Notebooks! Simulei no site um equipamento de ${formatBRLDecimal(parsedAmount)} no Pix ou em ${simInstallments}x de ${formatBRLDecimal(installmentBreakdown.perMonth)} e gostaria de confirmar as condições atuais.`
  );

  const visitWhatsAppHref = buildWhatsAppLink(
    `Olá, equipe AUGE Notebooks! Gostaria de agendar uma visita presencial em Brasília – DF no turno da ${visitShift} para conferir: ${visitEquipment.trim() || 'equipamentos disponíveis em estoque'}.`
  );

  return (
    <section
      ref={sectionRef}
      id="motivos"
      className="contain-section relative overflow-hidden border-t border-white/[0.06] bg-[#04060b] py-14 sm:py-20 lg:py-24 px-4 sm:px-6"
    >
      {/* Atmospheric glowing blue diagonal & horizon rays behind cards */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden"
      >
        <div className="absolute -left-24 top-1/2 h-[360px] w-[520px] -translate-y-1/3 rounded-full bg-[#0066cc]/20 blur-[110px]" />
        <div className="absolute -right-24 top-1/3 h-[380px] w-[540px] rounded-full bg-[#0099ff]/18 blur-[120px]" />
        <svg
          viewBox="0 0 1440 720"
          fill="none"
          preserveAspectRatio="none"
          className="absolute inset-0 h-full w-full opacity-90"
        >
          <defs>
            <linearGradient id="augeRayHorizon" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#00a8f3" stopOpacity="0" />
              <stop offset="45%" stopColor="#00a8f3" stopOpacity="0.22" />
              <stop offset="56%" stopColor="#7dd3fc" stopOpacity="0.88" />
              <stop offset="72%" stopColor="#0071e3" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#00a8f3" stopOpacity="0" />
            </linearGradient>
            <linearGradient id="augeRayDiag" x1="0%" y1="100%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#0071e3" stopOpacity="0.1" />
              <stop offset="35%" stopColor="#38bdf8" stopOpacity="0.72" />
              <stop offset="70%" stopColor="#00a8f3" stopOpacity="0.28" />
              <stop offset="100%" stopColor="#0071e3" stopOpacity="0.05" />
            </linearGradient>
            <filter id="augeRayGlow" x="-10%" y="-20%" width="120%" height="140%">
              <feGaussianBlur stdDeviation="5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>
          {/* Horizon luminous ray near header */}
          <path
            d="M 280 156 Q 740 132 1220 154"
            stroke="url(#augeRayHorizon)"
            strokeWidth="2.4"
            filter="url(#augeRayGlow)"
          />
          {/* Subtle diagonal cyan light beam sweeping behind cards */}
          <path
            d="M -60 660 C 320 510 920 320 1520 155"
            stroke="url(#augeRayDiag)"
            strokeWidth="2.5"
            filter="url(#augeRayGlow)"
          />
          <path
            d="M -40 705 C 380 560 980 390 1540 245"
            stroke="url(#augeRayDiag)"
            strokeWidth="1.2"
            opacity="0.45"
          />
        </svg>
      </div>

      <div className="relative z-10 mx-auto max-w-[1380px]">
        <div className="mb-9 sm:mb-12 flex flex-col gap-3 sm:gap-4 md:flex-row md:items-end md:justify-between">
          <h2 className="max-w-xl font-display text-[28px] sm:text-[42px] lg:text-[46px] font-semibold leading-[1.06] tracking-[-0.03em] text-white">
            Motivos para comprar seu
            <br className="hidden sm:block" /> equipamento na{' '}
            <span className="text-[#00a8f3] drop-shadow-[0_0_18px_rgba(0,168,243,0.45)]">
              AUGE.
            </span>
          </h2>
          <button
            type="button"
            onClick={onOpenStoreConfigurator}
            className="inline-flex items-center gap-1 self-start text-[14px] sm:text-[15px] font-medium text-[#00a8f3] whitespace-nowrap shrink-0 transition-colors hover:text-[#60c5ff] hover:underline md:self-auto"
          >
            Configurar equipamento
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <motion.div
          style={{ y: gridY }}
          className="gpu-layer grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
        >
          {REFERENCE_REASON_CARDS.map((card) => (
            <button
              key={card.id}
              type="button"
              onClick={() => setActiveCardId(card.id)}
              onMouseMove={(e) => {
                const rect = e.currentTarget.getBoundingClientRect();
                e.currentTarget.style.setProperty(
                  '--mx',
                  `${e.clientX - rect.left}px`
                );
                e.currentTarget.style.setProperty(
                  '--my',
                  `${e.clientY - rect.top}px`
                );
              }}
              aria-label={`${card.eyebrow}: ${card.titlePrefix}${card.titleHighlight}${card.titleSuffix} — Clique para interagir`}
              className="group gpu-layer relative flex flex-col justify-between overflow-hidden rounded-[24px] bg-gradient-to-b from-[#061327] via-[#050d1c] to-[#040914] p-6 pb-0 text-left shadow-[0_24px_55px_-20px_rgba(0,113,227,0.48)] transition-all duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1.5 hover:shadow-[0_28px_65px_-16px_rgba(0,168,243,0.58)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00a8f3]"
            >
              {/* Luminous blue rim border matching reference */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 rounded-[24px] border border-[#1d63b8]/75 transition-colors duration-300 group-hover:border-[#38bdf8]/90"
              />
              {/* Crisp top specular rim light */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-6 top-0 h-[1.5px] bg-gradient-to-r from-transparent via-[#7dd3fc] to-transparent opacity-85"
              />
              {/* Crisp bottom horizon glow */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-8 bottom-0 h-[2px] bg-gradient-to-r from-transparent via-[#38bdf8] to-transparent opacity-90 blur-[0.5px]"
              />
              {/* Mouse-tracking cyan spotlight */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                style={{
                  background:
                    'radial-gradient(280px circle at var(--mx, 50%) var(--my, 35%), rgba(0, 168, 243, 0.16), transparent 72%)',
                }}
              />

              <div className="relative z-10">
                <div className="flex items-center gap-2.5">
                  {renderCardIcon(card.id)}
                  <span className="text-[13px] font-medium tracking-[-0.01em] text-[#d1d5db]">
                    {card.eyebrow}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-[23px] sm:text-[24px] font-semibold leading-[1.14] tracking-[-0.025em] text-white">
                  {card.titlePrefix}
                  <span className="text-[#00a8f3]">{card.titleHighlight}</span>
                  {card.titleSuffix}
                </h3>

                <p className="mt-2.5 text-[13.5px] leading-[1.45] text-[#cbd5e1]/85">
                  {card.description}
                </p>
              </div>

              <div className="relative z-10 mt-3 w-full">
                <ReasonVisual type={card.visualType} />
              </div>
            </button>
          ))}
        </motion.div>
      </div>

      {/* Tailored interactive modal per card */}
      {activeCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          onClick={() => setActiveCardId(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeCard.eyebrow}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="gpu-layer relative w-full max-w-xl overflow-hidden rounded-[24px] border border-[#1d63b8]/70 bg-gradient-to-b from-[#07152b] via-[#050d1c] to-[#040812] p-6 sm:p-8 text-white shadow-[0_28px_80px_-15px_rgba(0,113,227,0.65)]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-center gap-3">
                {renderCardIcon(activeCard.id)}
                <div>
                  <p className="text-[12px] font-medium uppercase tracking-[0.06em] text-[#7dd3fc]">
                    {activeCard.eyebrow}
                  </p>
                  <h3 className="mt-0.5 font-display text-[22px] sm:text-[26px] font-semibold leading-[1.15] tracking-[-0.02em] text-white">
                    {activeCard.titlePrefix}
                    <span className="text-[#00a8f3]">
                      {activeCard.titleHighlight}
                    </span>
                    {activeCard.titleSuffix}
                  </h3>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setActiveCardId(null)}
                aria-label="Fechar janela"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-[#cbd5e1] transition-colors hover:bg-white/[0.14] hover:text-white"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Card 1: Simulador Pix vs Parcelado */}
            {activeCard.id === 'payment' && (
              <div className="mt-5 border-t border-white/[0.08] pt-5">
                <p className="text-[14px] leading-[1.5] text-[#cbd5e1]">
                  Simule na hora o valor à vista no Pix comparado ao parcelamento
                  em até 12x no cartão.
                </p>

                <div className="mt-4 flex flex-wrap gap-2">
                  {PAYMENT_PRESETS.map((preset) => {
                    const isSelected =
                      Math.abs(parsedAmount - preset.value) < 1;
                    return (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setSimAmount(String(preset.value))}
                        className={`rounded-lg border px-3 py-1.5 text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                          isSelected
                            ? 'border-[#00a8f3] bg-[#0071e3]/25 text-white'
                            : 'border-white/10 bg-white/[0.04] text-[#cbd5e1] hover:border-white/25'
                        }`}
                      >
                        {preset.label}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-[12px] font-medium text-[#94a3b8]">
                      Valor do equipamento (R$)
                    </span>
                    <input
                      type="text"
                      inputMode="decimal"
                      value={simAmount}
                      onChange={(e) => setSimAmount(e.target.value)}
                      placeholder="Ex: 5800"
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#040914] px-3.5 py-2.5 text-[15px] font-medium text-white tabular-nums focus:border-[#00a8f3] focus:outline-none"
                    />
                  </label>

                  <div>
                    <span className="text-[12px] font-medium text-[#94a3b8]">
                      Parcelas no cartão
                    </span>
                    <div className="mt-1.5 grid grid-cols-4 gap-1.5">
                      {[3, 6, 10, 12].map((count) => (
                        <button
                          key={count}
                          type="button"
                          onClick={() => setSimInstallments(count)}
                          className={`rounded-xl border py-2.5 text-[13px] font-semibold tabular-nums whitespace-nowrap shrink-0 transition-colors ${
                            simInstallments === count
                              ? 'border-[#00a8f3] bg-[#0071e3] text-white'
                              : 'border-white/15 bg-[#040914] text-[#cbd5e1] hover:border-white/30'
                          }`}
                        >
                          {count}x
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-3 border-t border-white/[0.08] pt-4 sm:grid-cols-2">
                  <div>
                    <p className="text-[12px] font-medium text-[#7dd3fc]">
                      À vista no Pix
                    </p>
                    <p className="mt-0.5 font-display text-[24px] font-semibold text-white tabular-nums">
                      {formatBRLDecimal(parsedAmount)}
                    </p>
                    <p className="text-[12px] text-[#94a3b8] tabular-nums">
                      Economia de {formatBRLDecimal(installmentBreakdown.savingsOnPix)} vs {simInstallments}x
                    </p>
                  </div>
                  <div>
                    <p className="text-[12px] font-medium text-[#94a3b8]">
                      Estimativa em {simInstallments}x no cartão
                    </p>
                    <p className="mt-0.5 font-display text-[24px] font-semibold text-[#cbd5e1] tabular-nums">
                      {simInstallments}x {formatBRLDecimal(installmentBreakdown.perMonth)}
                    </p>
                    <p className="text-[12px] text-[#94a3b8] tabular-nums">
                      Total estimado {formatBRLDecimal(installmentBreakdown.totalCard)}
                    </p>
                  </div>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCardId(null);
                      onOpenStoreConfigurator();
                    }}
                    className="rounded-xl border border-white/15 px-4 py-2.5 text-[13px] font-medium text-[#e2e8f0] whitespace-nowrap shrink-0 hover:bg-white/[0.06]"
                  >
                    Configurar equipamento
                  </button>
                  <a
                    href={paymentWhatsAppHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0071e3] px-4 py-2.5 text-[13px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0077ed]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Consultar condições no WhatsApp
                  </a>
                </div>
              </div>
            )}

            {/* Card 2: Compramos seu notebook */}
            {activeCard.id === 'tradein' && (
              <div className="mt-5 border-t border-white/[0.08] pt-5">
                <p className="text-[14px] leading-[1.5] text-[#cbd5e1]">
                  Receba uma proposta rápida pelo seu notebook atual para vender
                  à vista no Pix ou usar como crédito na troca por outro modelo
                  da AUGE.
                </p>

                <ul className="mt-4 space-y-2.5 border-t border-white/[0.08] pt-4">
                  {[
                    'Avaliação transparente pela configuração real e conservação',
                    'Uso imediato do valor como parte do pagamento na loja',
                    'Conferência e fechamento presencial em Brasília – DF',
                  ].map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-[13.5px] leading-[1.45] text-[#e2e8f0]"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#00a8f3]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCardId(null);
                      if (onNavigateToTradeIn) {
                        onNavigateToTradeIn();
                      } else {
                        document
                          .getElementById('compramos-seu-notebook')
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0071e3] px-5 py-2.5 text-[13px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0077ed]"
                  >
                    Preencher avaliação gratuita
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* Card 3: Garantia técnica — 3-tab checklist */}
            {activeCard.id === 'revision' && (
              <div className="mt-5 border-t border-white/[0.08] pt-5">
                <div className="flex flex-wrap gap-2">
                  {REVISION_TABS.map((tab) => {
                    const active = tab.id === activeRevisionTab.id;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setRevisionTabId(tab.id)}
                        className={`rounded-xl border px-3.5 py-2 text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                          active
                            ? 'border-[#00a8f3] bg-[#0071e3]/25 text-white'
                            : 'border-white/10 bg-white/[0.04] text-[#cbd5e1] hover:border-white/25'
                        }`}
                      >
                        {tab.label}
                      </button>
                    );
                  })}
                </div>

                <p className="mt-4 text-[14px] leading-[1.5] text-[#cbd5e1]">
                  {activeRevisionTab.summary}
                </p>

                <ul className="mt-4 space-y-2.5 border-t border-white/[0.08] pt-4">
                  {activeRevisionTab.checks.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2.5 text-[13.5px] leading-[1.45] text-[#e2e8f0]"
                    >
                      <Check
                        className="mt-0.5 h-4 w-4 shrink-0 text-[#00a8f3]"
                        aria-hidden="true"
                      />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>

                <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCardId(null);
                      if (onSelectSeminovos) {
                        onSelectSeminovos();
                      } else {
                        document
                          .getElementById('categorias')
                          ?.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0071e3] px-5 py-2.5 text-[13px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0077ed]"
                  >
                    Explorar seminovos em estoque
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}

            {/* Card 4: Brasília – DF — Agendar visita */}
            {activeCard.id === 'visit' && (
              <div className="mt-5 border-t border-white/[0.08] pt-5">
                <p className="text-[14px] leading-[1.5] text-[#cbd5e1]">
                  Reserve o equipamento para testar pessoalmente tela, teclado e
                  desempenho antes de fechar negócio em Brasília.
                </p>

                <div className="mt-4 space-y-4">
                  <div>
                    <span className="text-[12px] font-medium text-[#94a3b8]">
                      Turno preferido
                    </span>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      {(['Manhã (09h–12h)', 'Tarde (13h–18h)'] as const).map(
                        (shift) => (
                          <button
                            key={shift}
                            type="button"
                            onClick={() => setVisitShift(shift)}
                            className={`rounded-xl border px-3 py-2.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                              visitShift === shift
                                ? 'border-[#00a8f3] bg-[#0071e3]/25 text-white'
                                : 'border-white/15 bg-[#040914] text-[#cbd5e1] hover:border-white/30'
                            }`}
                          >
                            {shift}
                          </button>
                        )
                      )}
                    </div>
                  </div>

                  <label className="block">
                    <span className="text-[12px] font-medium text-[#94a3b8]">
                      Equipamento que deseja conferir
                    </span>
                    <input
                      type="text"
                      value={visitEquipment}
                      onChange={(e) => setVisitEquipment(e.target.value)}
                      placeholder="Ex: MacBook Air M5, ASUS Vivobook 15, Dell G15..."
                      className="mt-1.5 w-full rounded-xl border border-white/15 bg-[#040914] px-3.5 py-2.5 text-[14px] text-white placeholder:text-[#64748b] focus:border-[#00a8f3] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="mt-6 flex flex-wrap items-center justify-end gap-3">
                  <a
                    href={visitWhatsAppHref}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#0071e3] px-5 py-2.5 text-[13px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0077ed]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Agendar visita no WhatsApp
                  </a>
                </div>
              </div>
            )}
          </motion.div>
        </div>
      )}
    </section>
  );
}
