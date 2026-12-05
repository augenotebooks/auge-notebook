import { useRef, useState } from 'react';
import {
  ChevronRight,
  Headset,
  ShieldCheck,
  Store,
  Zap,
} from 'lucide-react';
import { motion } from 'motion/react';
import {
  DOCK_CATEGORIES,
  DockCategoryItem,
  HERO_BANNER_IMAGE,
  ProductCategory,
} from '../data/storeCatalog';
import { ResilientImage } from './ResilientImage';

interface StoreHeroBannerCarouselProps {
  onSelectCategory: (category: ProductCategory) => void;
  onOpenAssistance: () => void;
  onOpenTradeIn: () => void;
}

const TRUST_BENEFITS = [
  {
    id: 'compra-segura',
    icon: ShieldCheck,
    title: 'Compra Segura',
    subtitle: 'Garantia e procedência',
  },
  {
    id: 'pagamento-ato',
    icon: Zap,
    title: 'Pagamento no Ato',
    subtitle: 'PIX e cartões',
  },
  {
    id: 'retirada-loja',
    icon: Store,
    title: 'Retirada na Loja',
    subtitle: 'Brasília / DF',
  },
  {
    id: 'suporte-especializado',
    icon: Headset,
    title: 'Suporte Especializado',
    subtitle: 'Pós-venda e manutenção',
  },
];

function RightBackgroundLines60FPS() {
  /*
    1:1 pixel-calibrated match for banner image (1921 x 819).
    Paths originate deep behind the laptop silhouette (x=1400..1440) and pass
    across an exact outer-bezel clipPath so luminous comets visibly emerge
    directly from behind the laptop and travel outward at 60fps.
  */
  const fineLines = [
    {
      id: 'upper-fine-ridge',
      d: 'M 1440 490 Q 1580 462, 1675 426 Q 1758 372, 1825 301 T 1926 172',
      haloWidth: 8.5,
      coreWidth: 2.8,
      haloDash: '130 230',
      coreDash: '95 265',
      cycle: 360,
      duration: 1.25,
      delay: 0,
      haloColor: '#00a8f3',
      coreColor: '#ffffff',
    },
    {
      id: 'lower-fine-ridge',
      d: 'M 1420 584 Q 1560 562, 1650 537 Q 1742 506, 1825 469 T 1926 432',
      haloWidth: 8.0,
      coreWidth: 2.6,
      haloDash: '135 225',
      coreDash: '100 260',
      cycle: 360,
      duration: 1.25,
      delay: 0.28,
      haloColor: '#00a8f3',
      coreColor: '#ffffff',
    },
    {
      id: 'floor-fine-ray',
      d: 'M 1400 622 Q 1540 618, 1650 618 Q 1775 617, 1926 634',
      haloWidth: 7.0,
      coreWidth: 2.2,
      haloDash: '120 240',
      coreDash: '86 274',
      cycle: 360,
      duration: 1.35,
      delay: 0.14,
      haloColor: '#0071e3',
      coreColor: '#e0f2fe',
    },
  ];

  return (
    <div
      aria-hidden="true"
      className="gpu-layer pointer-events-none absolute inset-0 overflow-hidden mix-blend-screen"
    >
      <svg
        viewBox="0 0 1921 819"
        fill="none"
        preserveAspectRatio="none"
        className="h-full w-full"
      >
        <defs>
          {/* Exact outer silver bezel contour (1758,118 -> 1621,585 -> 1608,614) */}
          <clipPath id="right-background-only-clip">
            <path d="M 1758 118 L 1921 118 L 1921 715 L 1608 715 L 1608 614 L 1621 585 Z" />
          </clipPath>
        </defs>

        <g clipPath="url(#right-background-only-clip)">
          {fineLines.map((line) => (
            <g key={line.id}>
              {/* Subtle continuous anchor beam emerging from behind the bezel */}
              <path
                d={line.d}
                stroke={line.haloColor}
                strokeWidth={3.5}
                strokeOpacity={0.2}
                strokeLinecap="round"
              />
              <motion.path
                d={line.d}
                stroke={line.haloColor}
                strokeWidth={line.haloWidth}
                strokeOpacity={0.6}
                strokeLinecap="round"
                strokeDasharray={line.haloDash}
                initial={{ strokeDashoffset: line.cycle }}
                animate={{ strokeDashoffset: 0 }}
                transition={{
                  duration: line.duration,
                  delay: line.delay,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              />
              <motion.path
                d={line.d}
                stroke={line.coreColor}
                strokeWidth={line.coreWidth}
                strokeOpacity={1}
                strokeLinecap="round"
                strokeDasharray={line.coreDash}
                initial={{ strokeDashoffset: line.cycle }}
                animate={{ strokeDashoffset: 0 }}
                transition={{
                  duration: line.duration,
                  delay: line.delay,
                  repeat: Infinity,
                  ease: 'linear',
                }}
              />
            </g>
          ))}
        </g>
      </svg>
    </div>
  );
}

function AssistanceToolsIcon() {
  return (
    <svg
      viewBox="0 0 64 64"
      fill="none"
      aria-hidden="true"
      className="h-10 w-10 sm:h-12 sm:w-12 text-[#f5f5f7]"
    >
      <path
        d="M15 49L34 30M34 30L42 22M42 22L48 16L52 20L46 26L42 22Z"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 52C10.8 50.8 10.8 48.8 12 47.6L21 38.6C22.2 37.4 24.2 37.4 25.4 38.6C26.6 39.8 26.6 41.8 25.4 43L16.4 52C15.2 53.2 13.2 53.2 12 52Z"
        fill="#0b0e14"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 22C17.2 21.3 15 18.8 15 15.8C15 14.9 15.2 14.1 15.6 13.3L19.6 17.3L22.8 14.1L18.8 10.1C19.6 9.7 20.4 9.5 21.3 9.5C24.8 9.5 27.6 12.3 27.6 15.8C27.6 16.7 27.4 17.6 27 18.4L44.2 35.6C45 35.2 45.9 35 46.8 35C50.3 35 53.1 37.8 53.1 41.3C53.1 42.2 52.9 43 52.5 43.8L48.5 39.8L45.3 43L49.3 47C48.5 47.4 47.7 47.6 46.8 47.6C43.3 47.6 40.5 44.8 40.5 41.3C40.5 40.4 40.7 39.5 41.1 38.7L23.9 21.5C22.7 22.1 21.3 22.3 20 22Z"
        fill="#0b0e14"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function TradeInExchangeIcon() {
  return (
    <svg
      viewBox="0 0 80 64"
      fill="none"
      aria-hidden="true"
      className="h-12 w-14 sm:h-14 sm:w-16"
    >
      <path
        d="M22 14C28 9.5 48 9.5 55 15.5"
        stroke="#f5f5f7"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M55 10.5L56.8 16.2L50.8 15.8"
        stroke="#f5f5f7"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect
        x="21"
        y="19"
        width="38"
        height="23"
        rx="2.5"
        fill="#141922"
        stroke="#d1d5db"
        strokeWidth="2"
      />
      <rect
        x="24"
        y="22"
        width="32"
        height="17"
        rx="1"
        fill="url(#tradein-screen-grad)"
      />
      <path
        d="M15 43.5H65L61.5 48H18.5L15 43.5Z"
        fill="#cfd5df"
        stroke="#9ca3af"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M58 51C52 55.5 32 55.5 25 49.5"
        stroke="#f5f5f7"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M25 54.5L23.2 48.8L29.2 49.2"
        stroke="#f5f5f7"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="tradein-screen-grad" x1="24" y1="22" x2="56" y2="39">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="50%" stopColor="#334155" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
    </svg>
  );
}

export function StoreHeroBannerCarousel({
  onSelectCategory,
  onOpenAssistance,
  onOpenTradeIn,
}: StoreHeroBannerCarouselProps) {
  const [activeDockDot, setActiveDockDot] = useState(0);
  const dockRef = useRef<HTMLDivElement>(null);

  const handleDockItemClick = (item: DockCategoryItem) => {
    if (item.action === 'assistance') {
      onOpenAssistance();
      return;
    }
    if (item.action === 'trade-in') {
      onOpenTradeIn();
      return;
    }
    if (item.categoryTarget) {
      onSelectCategory(item.categoryTarget);
    }
  };

  const handleDotClick = (dotIndex: number) => {
    setActiveDockDot(dotIndex);
    if (!dockRef.current) return;
    const maxScroll =
      dockRef.current.scrollWidth - dockRef.current.clientWidth;
    if (maxScroll > 0) {
      dockRef.current.scrollTo({
        left: (maxScroll / 2) * dotIndex,
        behavior: 'smooth',
      });
    }
  };

  const handleDockScroll = () => {
    if (!dockRef.current) return;
    const maxScroll =
      dockRef.current.scrollWidth - dockRef.current.clientWidth;
    if (maxScroll <= 10) return;
    const ratio = dockRef.current.scrollLeft / maxScroll;
    if (ratio < 0.33) setActiveDockDot(0);
    else if (ratio < 0.72) setActiveDockDot(1);
    else setActiveDockDot(2);
  };

  const scrollToProducts = () => {
    document
      .getElementById('categorias')
      ?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section
      id="hero"
      className="contain-section relative w-full overflow-hidden bg-[#05070b] text-[#f5f5f7]"
    >
      {/* Semantic accessible heading */}
      <h1 className="sr-only">
        AUGE Notebooks — Tecnologia em outro nível. Notebooks, Apple e muito mais, com qualidade, segurança e o melhor atendimento.
      </h1>

      {/* FULL-BLEED CUSTOM BANNER + 60FPS ANIMATED RIGHT LINES (ALL VIEWPORTS) */}
      <div className="relative w-full overflow-hidden bg-[#05070b]">
        <img
          src={HERO_BANNER_IMAGE}
          alt="AUGE Notebooks — Tecnologia em outro nível"
          decoding="async"
          className="block h-auto w-full select-none"
        />

        <RightBackgroundLines60FPS />

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-8 sm:h-16 md:h-20 bg-gradient-to-t from-[#05070b] via-[#05070b]/45 to-transparent"
        />

        {/* Desktop & Tablet Overlay CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="gpu-layer hidden sm:flex absolute left-[5.2%] top-[73.5%] md:top-[74%] z-20 items-center gap-2.5 md:gap-3.5"
        >
          <button
            type="button"
            onClick={scrollToProducts}
            className="inline-flex items-center gap-1.5 md:gap-2 rounded-full bg-gradient-to-b from-[#1785ff] to-[#0062d6] px-4 py-1.5 md:px-6 md:py-2.5 lg:px-7 lg:py-3 text-[11.5px] md:text-[13.5px] lg:text-[14px] font-semibold text-white shadow-[0_10px_28px_-4px_rgba(0,113,227,0.8)] whitespace-nowrap shrink-0 transition-transform duration-150 hover:brightness-110 active:scale-[0.98]"
          >
            Explorar produtos
            <ChevronRight className="h-3.5 w-3.5 lg:h-4 lg:w-4" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenAssistance}
            className="rounded-full border border-white/25 bg-[#080d16]/85 px-4 py-1.5 md:px-6 md:py-2.5 lg:px-7 lg:py-3 text-[11.5px] md:text-[13.5px] lg:text-[14px] font-medium text-[#f5f5f7] backdrop-blur-md whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-white/55 hover:bg-white/[0.1] active:scale-[0.98]"
          >
            Assistência Técnica
          </button>
        </motion.div>
      </div>

      {/* Mobile Compact Side-by-Side CTAs Directly Below the Banner */}
      <div className="sm:hidden relative z-10 px-4 pt-2.5 pb-1">
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={scrollToProducts}
            className="inline-flex items-center justify-center gap-1 rounded-full bg-gradient-to-b from-[#1785ff] to-[#0062d6] px-3 py-2.5 text-[12.5px] font-semibold text-white shadow-[0_8px_22px_-4px_rgba(0,113,227,0.72)] whitespace-nowrap active:scale-[0.98]"
          >
            Explorar produtos
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onOpenAssistance}
            className="inline-flex items-center justify-center rounded-full border border-white/25 bg-[#0c1119] px-3 py-2.5 text-[12.5px] font-medium text-[#f5f5f7] whitespace-nowrap active:scale-[0.98]"
          >
            Assistência Técnica
          </button>
        </div>
      </div>

      {/* 4-Column Trust & Benefits Strip (Compact 2x2 Grid on Mobile, 4-Col Divided Row on Desktop) */}
      <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-8 pt-3 sm:pt-4 pb-5 sm:pb-7">
        <div className="grid grid-cols-2 gap-2.5 sm:gap-5 lg:grid-cols-4 lg:gap-0 lg:divide-x lg:divide-white/[0.08]">
          {TRUST_BENEFITS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="flex items-center gap-2.5 sm:gap-3.5 rounded-xl border border-white/[0.06] bg-[#0b0e14]/80 px-3 py-2.5 sm:rounded-none sm:border-0 sm:bg-transparent sm:p-0 lg:justify-center lg:px-6"
              >
                <Icon
                  className="h-5 w-5 sm:h-6 sm:w-6 shrink-0 text-[#f5f5f7] stroke-[1.55]"
                  aria-hidden="true"
                />
                <div className="min-w-0">
                  <p className="truncate text-[12px] sm:text-[13.5px] font-semibold leading-tight text-[#f5f5f7]">
                    {item.title}
                  </p>
                  <p className="mt-0.5 truncate text-[10.5px] sm:text-[12px] leading-tight text-[#86868b]">
                    {item.subtitle}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Responsive 9-Card Dark Category Dock */}
      <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-8 pb-7 sm:pb-10">
        <div
          ref={dockRef}
          onScroll={handleDockScroll}
          className="grid grid-flow-col auto-cols-[116px] sm:auto-cols-[minmax(136px,1fr)] gap-2.5 sm:gap-3 overflow-x-auto pb-2 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden xl:grid-flow-row xl:grid-cols-9"
        >
          {DOCK_CATEGORIES.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => handleDockItemClick(item)}
              className="group relative flex h-[112px] sm:h-[132px] snap-start flex-col items-center justify-between overflow-hidden rounded-[16px] sm:rounded-[18px] border border-[#1d232e] bg-[#0b0e14]/95 p-2.5 sm:p-3 text-center transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#0071e3]/70 hover:bg-[#111622]"
            >
              <div className="relative flex h-[60px] sm:h-[74px] w-full items-center justify-center overflow-hidden rounded-[10px] sm:rounded-[12px]">
                {item.image ? (
                  <>
                    <ResilientImage
                      src={item.image}
                      alt={item.label}
                      fallbackTitle={item.label}
                      darkSurface
                      className="h-full w-full object-contain mix-blend-lighten transition-transform duration-200 group-hover:scale-105"
                    />
                    {item.badge4K && (
                      <span className="pointer-events-none absolute top-1.5 right-2.5 sm:top-2 sm:right-3.5 rounded px-1 py-0.5 text-[9px] sm:text-[9.5px] font-bold tracking-tight text-white drop-shadow-[0_1px_3px_rgba(0,0,0,0.9)]">
                        4K
                      </span>
                    )}
                  </>
                ) : item.iconType === 'assistance' ? (
                  <AssistanceToolsIcon />
                ) : (
                  <TradeInExchangeIcon />
                )}
              </div>

              <span className="text-[11px] sm:text-[11.5px] font-medium leading-[1.18] text-[#e5e7eb] group-hover:text-white">
                {item.label}
              </span>
            </button>
          ))}
        </div>

        {/* 3-Dot Pagination Indicator Bar */}
        <div
          aria-label="Paginação de categorias"
          className="mt-3 sm:mt-4 flex items-center justify-center gap-2"
        >
          {[0, 1, 2].map((dotIdx) => {
            const active = activeDockDot === dotIdx;
            return (
              <button
                key={dotIdx}
                type="button"
                aria-label={`Página ${dotIdx + 1} das categorias`}
                onClick={() => handleDotClick(dotIdx)}
                className={`h-1.5 rounded-full transition-all duration-200 ${
                  active
                    ? 'w-6 bg-[#0071e3] shadow-[0_0_10px_rgba(0,113,227,0.7)]'
                    : 'w-1.5 bg-[#2e3440] hover:bg-[#4b5563]'
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
