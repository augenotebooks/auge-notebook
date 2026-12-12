import lightBanner from '../assets/images/auge-banner-dia.jpg';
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
} from '../data/storeCatalog';
import {
  getCategoryPath,
  isModifiedMouseEvent,
  ROUTE_PATHS,
} from '../utils/navigation';
import { ResilientImage } from './ResilientImage';

interface StoreHeroBannerCarouselProps {
  onNavigatePath: (path: string) => void;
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
          <clipPath id="right-background-only-clip">
            <path d="M 1758 118 L 1921 118 L 1921 715 L 1608 715 L 1608 614 L 1621 585 Z" />
          </clipPath>
        </defs>

        <g clipPath="url(#right-background-only-clip)">
          {fineLines.map((line) => (
            <g key={line.id}>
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
      className="h-10 w-10 sm:h-11 sm:w-11 drop-shadow-[0_0_10px_rgba(0,168,243,0.35)] transition-transform duration-200 group-hover:scale-105"
    >
      <path
        d="M15 49L34 30M34 30L42 22M42 22L48 16L52 20L46 26L42 22Z"
        stroke="#38bdf8"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 52C10.8 50.8 10.8 48.8 12 47.6L21 38.6C22.2 37.4 24.2 37.4 25.4 38.6C26.6 39.8 26.6 41.8 25.4 43L16.4 52C15.2 53.2 13.2 53.2 12 52Z"
        fill="#0b1322"
        stroke="#38bdf8"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20 22C17.2 21.3 15 18.8 15 15.8C15 14.9 15.2 14.1 15.6 13.3L19.6 17.3L22.8 14.1L18.8 10.1C19.6 9.7 20.4 9.5 21.3 9.5C24.8 9.5 27.6 12.3 27.6 15.8C27.6 16.7 27.4 17.6 27 18.4L44.2 35.6C45 35.2 45.9 35 46.8 35C50.3 35 53.1 37.8 53.1 41.3C53.1 42.2 52.9 43 52.5 43.8L48.5 39.8L45.3 43L49.3 47C48.5 47.4 47.7 47.6 46.8 47.6C43.3 47.6 40.5 44.8 40.5 41.3C40.5 40.4 40.7 39.5 41.1 38.7L23.9 21.5C22.7 22.1 21.3 22.3 20 22Z"
        fill="#0b1322"
        stroke="#f5f5f7"
        strokeWidth="2.3"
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
      className="h-11 w-14 sm:h-12 sm:w-16 drop-shadow-[0_0_10px_rgba(0,168,243,0.32)] transition-transform duration-200 group-hover:scale-105"
    >
      <path
        d="M22 14C28 9.5 48 9.5 55 15.5"
        stroke="#38bdf8"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M55 10.5L56.8 16.2L50.8 15.8"
        stroke="#38bdf8"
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
        fill="#0f172a"
        stroke="#e2e8f0"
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
        fill="#dbeafe"
        stroke="#94a3b8"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="M58 51C52 55.5 32 55.5 25 49.5"
        stroke="#38bdf8"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M25 54.5L23.2 48.8L29.2 49.2"
        stroke="#38bdf8"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <defs>
        <linearGradient id="tradein-screen-grad" x1="24" y1="22" x2="56" y2="39">
          <stop offset="0%" stopColor="#38bdf8" />
          <stop offset="55%" stopColor="#0284c7" />
          <stop offset="100%" stopColor="#0f172a" />
        </linearGradient>
      </defs>
    </svg>
  );
}

function getDockItemHref(item: DockCategoryItem): string {
  if (item.action === 'assistance') return ROUTE_PATHS.assistance;
  if (item.action === 'trade-in') return ROUTE_PATHS.tradeIn;
  if (item.categoryTarget) return getCategoryPath(item.categoryTarget);
  return ROUTE_PATHS.store;
}

export function StoreHeroBannerCarousel({
  onNavigatePath,
}: StoreHeroBannerCarouselProps) {
  return (
    <section
      id="hero"
      className="contain-section relative w-full overflow-hidden bg-[#05070b] text-[#f5f5f7]"
    >
      {/* Semantic accessible heading */}
      <h1 className="sr-only">
        AUGE Notebooks — Tecnologia no nível mais alto. Notebooks, Apple e muito mais, com qualidade, segurança e o melhor atendimento.
      </h1>

      {/* FULL-BLEED CUSTOM BANNER + 60FPS ANIMATED RIGHT LINES (ALL VIEWPORTS) */}
      <div className="relative w-full overflow-hidden bg-[#05070b]">
        <img
          src={HERO_BANNER_IMAGE}
          alt="AUGE Notebooks — Tecnologia no nível mais alto"
          decoding="async"
          className="auge-hero-night block h-auto w-full select-none"
        />

        <img src={lightBanner} alt="" aria-hidden="true" decoding="async"
          className="auge-hero-day pointer-events-none absolute inset-0 h-full w-full object-fill select-none"
        />
        <RightBackgroundLines60FPS />

        <div
          aria-hidden="true"
          className="auge-hero-fade pointer-events-none absolute inset-x-0 bottom-0 h-8 sm:h-16 md:h-20 bg-gradient-to-t from-[#05070b] via-[#05070b]/45 to-transparent"
        />

        {/* Desktop & Tablet Overlay CTAs */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
          className="gpu-layer hidden sm:flex absolute left-[5.2%] top-[73.5%] md:top-[74%] z-20 items-center gap-2.5 md:gap-3.5"
        >
          <a
            href={ROUTE_PATHS.store}
            onClick={(e) => {
              if (isModifiedMouseEvent(e)) return;
              e.preventDefault();
              onNavigatePath(ROUTE_PATHS.store);
            }}
            className="inline-flex items-center gap-1.5 md:gap-2 rounded-full bg-gradient-to-b from-[#1785ff] to-[#0062d6] px-4 py-1.5 md:px-6 md:py-2.5 lg:px-7 lg:py-3 text-[11.5px] md:text-[13.5px] lg:text-[14px] font-semibold text-white shadow-[0_10px_28px_-4px_rgba(0,113,227,0.8)] whitespace-nowrap shrink-0 transition-transform duration-150 hover:brightness-110 active:scale-[0.98]"
          >
            Explorar produtos
            <ChevronRight className="h-3.5 w-3.5 lg:h-4 lg:w-4" aria-hidden="true" />
          </a>

          <a
            href={ROUTE_PATHS.assistance}
            onClick={(e) => {
              if (isModifiedMouseEvent(e)) return;
              e.preventDefault();
              onNavigatePath(ROUTE_PATHS.assistance);
            }}
            className="rounded-full border border-white/25 bg-[#080d16]/85 px-4 py-1.5 md:px-6 md:py-2.5 lg:px-7 lg:py-3 text-[11.5px] md:text-[13.5px] lg:text-[14px] font-medium text-[#f5f5f7] backdrop-blur-md whitespace-nowrap shrink-0 transition-colors duration-150 hover:border-white/55 hover:bg-white/[0.1] active:scale-[0.98]"
          >
            Assistência Técnica
          </a>
        </motion.div>
      </div>

      {/* Mobile Compact Side-by-Side CTAs Directly Below the Banner */}
      <div className="sm:hidden relative z-10 px-4 pt-2.5 pb-1">
        <div className="grid grid-cols-2 gap-2.5">
          <a
            href={ROUTE_PATHS.store}
            onClick={(e) => {
              if (isModifiedMouseEvent(e)) return;
              e.preventDefault();
              onNavigatePath(ROUTE_PATHS.store);
            }}
            className="inline-flex items-center justify-center gap-1 rounded-full bg-gradient-to-b from-[#1785ff] to-[#0062d6] px-3 py-2.5 text-[12.5px] font-semibold text-white shadow-[0_8px_22px_-4px_rgba(0,113,227,0.72)] whitespace-nowrap active:scale-[0.98]"
          >
            Explorar produtos
            <ChevronRight className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          </a>

          <a
            href={ROUTE_PATHS.assistance}
            onClick={(e) => {
              if (isModifiedMouseEvent(e)) return;
              e.preventDefault();
              onNavigatePath(ROUTE_PATHS.assistance);
            }}
            className="inline-flex items-center justify-center rounded-full border border-white/25 bg-[#0c1119] px-3 py-2.5 text-[12.5px] font-medium text-[#f5f5f7] whitespace-nowrap active:scale-[0.98]"
          >
            Assistência Técnica
          </a>
        </div>
      </div>

      {/* 4-Column Trust & Benefits Strip */}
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

      {/* Responsive 9-Card Clean Neon Category Dock */}
      <div className="relative z-10 mx-auto max-w-[1380px] px-4 sm:px-8 pb-8 sm:pb-11">
        <div className="grid grid-cols-3 gap-2.5 sm:gap-3.5 xl:grid-cols-9 xl:gap-3">
          {DOCK_CATEGORIES.map((item) => {
            const href = getDockItemHref(item);
            return (
              <a
                key={item.id}
                href={href}
                onClick={(e) => {
                  if (isModifiedMouseEvent(e)) return;
                  e.preventDefault();
                  onNavigatePath(href);
                }}
                className="group relative flex h-[112px] sm:h-[132px] xl:h-[138px] flex-col items-center justify-between overflow-hidden rounded-[18px] border border-white/[0.08] bg-gradient-to-b from-[#0d1422]/90 via-[#080d16]/95 to-[#05080e] px-2 pt-2.5 pb-2.5 sm:px-2.5 sm:pt-3 sm:pb-3 text-center transition-[transform,border-color,box-shadow] duration-200 hover:-translate-y-1 hover:border-[#00a8f3]/80 hover:shadow-[0_14px_34px_-10px_rgba(0,168,243,0.48),inset_0_1px_0_rgba(125,211,252,0.28)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#38bdf8]"
              >
                {/* Neon specular top hairline */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-4 top-0 h-px bg-gradient-to-r from-transparent via-[#38bdf8]/45 to-transparent opacity-75 transition-opacity duration-200 group-hover:via-[#38bdf8] group-hover:opacity-100"
                />

                {/* Subtle radial neon spotlight behind cutout */}
                <span
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-2 top-2 h-[66px] sm:h-[78px] rounded-full bg-[radial-gradient(circle,rgba(0,168,243,0.14)_0%,transparent_70%)] opacity-60 transition-opacity duration-200 group-hover:opacity-100"
                />

                <div className="relative z-10 flex h-[60px] sm:h-[74px] w-full items-center justify-center">
                  {item.image ? (
                    <>
                      <ResilientImage
                        src={item.image}
                        alt={item.label}
                        fallbackTitle={item.label}
                        darkSurface
                        className={`h-full w-full object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.72)] transition-transform duration-200 group-hover:scale-[1.07] ${
                          item.transparentPng ? '' : 'mix-blend-lighten'
                        }`}
                      />
                      {item.badge4K && (
                        <span className="pointer-events-none absolute top-0.5 right-0.5 sm:top-0.5 sm:right-1 rounded border border-[#38bdf8]/45 bg-[#0071e3]/20 px-1 py-0.5 text-[8.5px] sm:text-[9px] font-bold leading-none tracking-tight text-[#7dd3fc] shadow-[0_0_8px_rgba(0,168,243,0.35)]">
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

                <span className="relative z-10 text-[11px] sm:text-[12px] font-medium leading-[1.18] tracking-[-0.01em] text-[#cbd5e1] transition-colors duration-200 group-hover:text-white">
                  {item.label}
                </span>
              </a>
            );
          })}
        </div>
      </div>
    </section>
  );
}
