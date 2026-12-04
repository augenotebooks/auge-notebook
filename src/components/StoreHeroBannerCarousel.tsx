import { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Laptop,
  Pause,
  Play,
  RotateCw,
} from 'lucide-react';
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useTransform,
} from 'motion/react';
import { HERO_BANNER_SLIDES, ProductCategory } from '../data/storeCatalog';
import { useSmoothScrollProgress } from '../hooks/useSmoothScrollMotion';
import { MacBook3D, MacBookViewPreset } from './MacBook3D';
import { ResilientImage } from './ResilientImage';

interface StoreHeroBannerCarouselProps {
  onExploreProduct: (productId: string) => void;
  onSelectCategory: (category: ProductCategory) => void;
}

const VIEW_PRESETS: { id: MacBookViewPreset; label: string }[] = [
  { id: 'hero', label: 'Frente 3/4' },
  { id: 'side', label: 'Lateral · Portas' },
  { id: 'keyboard', label: 'Teclado' },
  { id: 'rear', label: 'Tampa 360°' },
];

export function StoreHeroBannerCarousel({
  onExploreProduct,
  onSelectCategory,
}: StoreHeroBannerCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);
  const [viewPreset, setViewPreset] = useState<MacBookViewPreset>('hero');
  const [viewNonce, setViewNonce] = useState(0);
  const [lidOpen, setLidOpen] = useState(true);

  const heroRef = useRef<HTMLElement>(null);
  const scrollProgressRef = useRef(0);

  const smoothScroll = useSmoothScrollProgress(heroRef, [
    'start start',
    'end start',
  ]);

  useMotionValueEvent(smoothScroll, 'change', (latest) => {
    scrollProgressRef.current = latest;
  });

  const topArcScale = useTransform(smoothScroll, [0, 0.7], [1, 1.07]);
  const topStageY = useTransform(smoothScroll, [0, 1], [0, 28]);
  const showcaseY = useTransform(smoothScroll, [0, 1], [0, -18]);
  const mediaScale = useTransform(smoothScroll, [0, 1], [1.01, 1.06]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_BANNER_SLIDES.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const current = HERO_BANNER_SLIDES[activeIndex];

  const handleSelectPreset = (id: MacBookViewPreset) => {
    setViewPreset(id);
    setViewNonce((n) => n + 1);
  };

  const handlePrev = () => {
    setIsPlaying(false);
    setActiveIndex((prev) =>
      prev === 0 ? HERO_BANNER_SLIDES.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setIsPlaying(false);
    setActiveIndex((prev) => (prev + 1) % HERO_BANNER_SLIDES.length);
  };

  return (
    <section
      ref={heroRef}
      id="hero"
      className="contain-section relative w-full overflow-hidden bg-gradient-to-b from-[#020510] via-[#040d21] to-[#06142e] text-white"
    >
      {/* ARCHITECTURAL 3D STUDIO CYCLORAMA BACKGROUND */}
      <motion.div
        aria-hidden="true"
        style={{ scale: topArcScale }}
        className="gpu-layer pointer-events-none absolute inset-x-0 top-0 h-[560px] overflow-hidden"
      >
        {/* Top Atmospheric Cobalt Horizon Aura */}
        <div className="absolute inset-x-0 -top-16 h-[320px] bg-[radial-gradient(ellipse_at_top,rgba(56,189,248,0.28),rgba(37,99,235,0.14)_52%,transparent_78%)]" />

        {/* Soft Studio Halo Behind the 3D MacBook Center */}
        <div className="absolute left-1/2 top-[190px] h-[340px] w-[760px] -translate-x-1/2 -translate-y-1/2 bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.18),rgba(29,78,216,0.08)_50%,transparent_75%)]" />

        {/* Layer A: Receding Perspective Architectural Grid Floor Under the MacBook */}
        <div
          className="absolute inset-x-0 top-[235px] h-[310px] overflow-hidden opacity-55"
          style={{
            maskImage:
              'radial-gradient(ellipse 75% 85% at 50% 45%, rgba(0,0,0,1) 15%, rgba(0,0,0,0) 80%)',
            WebkitMaskImage:
              'radial-gradient(ellipse 75% 85% at 50% 45%, rgba(0,0,0,1) 15%, rgba(0,0,0,0) 80%)',
          }}
        >
          <div
            className="h-full w-full"
            style={{
              perspective: '620px',
            }}
          >
            <motion.div
              animate={{ backgroundPositionY: ['0px', '64px'] }}
              transition={{ duration: 3.4, repeat: Infinity, ease: 'linear' }}
              className="h-[220%] w-full origin-top"
              style={{
                transform: 'rotateX(68deg) translateY(-10%)',
                backgroundImage:
                  'linear-gradient(to right, rgba(56,189,248,0.22) 1px, transparent 1px), linear-gradient(to bottom, rgba(56,189,248,0.22) 1px, transparent 1px)',
                backgroundSize: '64px 64px',
              }}
            />
          </div>
        </div>

        {/* Layer B: Continuous Flowing Wave Ribbon Lines */}
        <motion.div
          animate={{ x: ['0%', '-50%'] }}
          transition={{ duration: 16, repeat: Infinity, ease: 'linear' }}
          className="gpu-layer absolute top-16 left-0 flex h-[250px] w-[200%]"
        >
          {[0, 1].map((copy) => (
            <svg
              key={copy}
              viewBox="0 0 1440 250"
              fill="none"
              preserveAspectRatio="none"
              className="h-full w-1/2 shrink-0"
            >
              <path
                d="M 0 135 C 240 50, 480 215, 720 135 C 960 50, 1200 215, 1440 135"
                stroke="#38bdf8"
                strokeOpacity="0.38"
                strokeWidth="1.75"
              />
              <path
                d="M 0 170 C 260 230, 460 85, 720 170 C 980 250, 1180 85, 1440 170"
                stroke="#60a5fa"
                strokeOpacity="0.2"
                strokeWidth="1.25"
              />
            </svg>
          ))}
        </motion.div>

        {/* Layer C: Top Horizon Curve with Endless Travelling Light Beam */}
        <div className="relative mx-auto h-[290px] w-[1440px] max-w-none">
          <svg
            viewBox="0 0 1440 270"
            fill="none"
            className="h-full w-full"
            preserveAspectRatio="none"
          >
            <defs>
              <linearGradient
                id="auge-eclipse-arc"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#1d4ed8" stopOpacity="0" />
                <stop offset="22%" stopColor="#38bdf8" stopOpacity="0.45" />
                <stop offset="50%" stopColor="#e0f2fe" stopOpacity="0.85" />
                <stop offset="78%" stopColor="#38bdf8" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#1d4ed8" stopOpacity="0" />
              </linearGradient>
              <linearGradient
                id="auge-pulse-beam"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#38bdf8" stopOpacity="0" />
                <stop offset="50%" stopColor="#f0f9ff" stopOpacity="1" />
                <stop offset="100%" stopColor="#38bdf8" stopOpacity="0" />
              </linearGradient>
            </defs>

            <path
              d="M 80 0 Q 720 295 1360 0"
              stroke="url(#auge-eclipse-arc)"
              strokeWidth="2"
            />
            <motion.path
              d="M 80 0 Q 720 295 1360 0"
              stroke="url(#auge-pulse-beam)"
              strokeWidth="3.2"
              strokeLinecap="round"
              strokeDasharray="280 1400"
              animate={{ strokeDashoffset: [1680, 0] }}
              transition={{ duration: 4.2, repeat: Infinity, ease: 'linear' }}
            />
          </svg>
        </div>
      </motion.div>

      {/* BEAT 1: Top Centered 4K Procedural 3D MacBook + Intuitive Controls */}
      <motion.div
        style={{ y: topStageY }}
        className="gpu-layer relative z-10 mx-auto flex max-w-[1280px] flex-col items-center px-6 pt-2 pb-10 sm:pt-4 sm:pb-14 text-center"
      >
        <div className="relative pointer-events-auto flex flex-col items-center">
          <MacBook3D
            viewPreset={viewPreset}
            viewNonce={viewNonce}
            lidOpen={lidOpen}
            scrollProgressRef={scrollProgressRef}
            className="relative h-[290px] w-[360px] sm:h-[350px] sm:w-[540px] md:h-[395px] md:w-[660px]"
          />

          {/* Subtle elliptical ground contact shadow on studio grid */}
          <div
            aria-hidden="true"
            className="pointer-events-none -mt-5 h-5 w-60 sm:w-80 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(56,189,248,0.28),rgba(2,6,18,0)_72%)]"
          />
        </div>

        {/* Intuitive 3D Angle & Lid Articulation Controls */}
        <div className="mt-3 flex flex-wrap items-center justify-center gap-2">
          <div
            role="group"
            aria-label="Ângulos de visualização 3D do MacBook"
            className="inline-flex flex-wrap items-center justify-center gap-1 rounded-full border border-white/15 bg-[#081326]/90 p-1"
          >
            {VIEW_PRESETS.map((preset) => {
              const active = viewPreset === preset.id;
              return (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleSelectPreset(preset.id)}
                  className={`rounded-full px-3 py-1.5 text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    active
                      ? 'bg-[#f5f5f7] text-[#09111e]'
                      : 'text-[#cbd5e1] hover:text-white hover:bg-white/[0.08]'
                  }`}
                >
                  {preset.label}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            onClick={() => setLidOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-[#081326]/90 px-3.5 py-2 text-[12px] font-medium text-[#7dd3fc] whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#102344] hover:text-white"
          >
            <Laptop className="h-3.5 w-3.5" aria-hidden="true" />
            {lidOpen ? 'Fechar tampa' : 'Abrir tampa'}
          </button>
        </div>

        <p className="mt-2.5 inline-flex items-center gap-1.5 text-[12px] text-[#94a3b8]">
          <RotateCw className="h-3 w-3 text-[#5ac8fa]" aria-hidden="true" />
          Arraste o MacBook para girar em 360° ou selecione um ângulo acima.
        </p>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="mt-4 max-w-xl text-[15px] sm:text-[17px] font-normal tracking-[0.01em] text-[#e2e8f0]"
        >
          MacBooks Apple Silicon, tecnologia gamer e notebooks com curadoria em Brasília.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.35, ease: [0.22, 1, 0.36, 1] }}
          className="mt-5 flex flex-wrap items-center justify-center gap-4"
        >
          <button
            type="button"
            onClick={() => onSelectCategory('macbook')}
            className="rounded-full bg-[#f5f5f7] px-6 py-2.5 text-[13px] font-semibold text-[#0b1220] whitespace-nowrap shrink-0 transition-transform duration-150 hover:scale-[1.02] hover:bg-white active:scale-[0.98]"
          >
            Explorar MacBooks
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('all')}
            className="inline-flex items-center gap-1 text-[13px] font-medium text-[#7dd3fc] whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-white hover:underline"
          >
            Ver estoque completo
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </motion.div>
      </motion.div>

      {/* BEAT 2: Seamless Full-Bleed Showcase Flow Leading Into "Novidades e ofertas." */}
      <motion.div
        style={{ y: showcaseY }}
        className="gpu-layer relative z-10 mx-auto max-w-[1280px] px-6 pt-4 pb-12 sm:pt-6 sm:pb-16"
      >
        <div
          aria-hidden="true"
          className="mx-auto mb-10 h-px w-full bg-gradient-to-r from-transparent via-white/15 to-transparent"
        />

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left Editorial Showcase Details */}
          <div className="lg:col-span-5">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="gpu-layer"
              >
                <p className="text-[12px] font-semibold tracking-[0.04em] text-[#5ac8fa]">
                  {current.eyebrow}
                </p>
                <h1 className="mt-2 font-display text-[30px] sm:text-[42px] font-semibold leading-[1.08] tracking-[-0.025em] text-white">
                  {current.title}
                </h1>
                <p className="mt-3 text-[15px] sm:text-[16px] leading-[1.55] text-[#cbd5e1]">
                  {current.subtitle}
                </p>
                <p className="mt-4 text-[13px] font-medium text-[#7dd3fc] tabular-nums">
                  {current.priceText}
                </p>

                <div className="mt-6 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => onSelectCategory(current.categoryTarget)}
                    className="rounded-full bg-[var(--color-apple-blue)] px-5 py-2.5 text-[13px] font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#0077ed]"
                  >
                    Explorar categoria
                  </button>
                  <button
                    type="button"
                    onClick={() => onExploreProduct(current.productId)}
                    className="inline-flex items-center gap-1 text-[13px] font-medium text-white/90 whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#7dd3fc] hover:underline"
                  >
                    Ver detalhes técnicos
                    <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            </AnimatePresence>

            {/* Minimal Carousel Controls */}
            <div className="mt-8 flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                {HERO_BANNER_SLIDES.map((slide, idx) => (
                  <button
                    key={slide.id}
                    type="button"
                    aria-label={`Ver destaque ${slide.title}`}
                    onClick={() => {
                      setIsPlaying(false);
                      setActiveIndex(idx);
                    }}
                    className={`h-1.5 rounded-full transition-all duration-200 ${
                      idx === activeIndex
                        ? 'w-7 bg-[#38bdf8]'
                        : 'w-1.5 bg-white/30 hover:bg-white/65'
                    }`}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={handlePrev}
                  aria-label="Destaque anterior"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white transition-colors hover:bg-white/[0.12]"
                >
                  <ChevronLeft className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  aria-label="Próximo destaque"
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white transition-colors hover:bg-white/[0.12]"
                >
                  <ChevronRight className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsPlaying((prev) => !prev)}
                  aria-label={
                    isPlaying ? 'Pausar apresentação' : 'Reproduzir apresentação'
                  }
                  className="flex h-8 w-8 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white transition-colors hover:bg-white/[0.12]"
                >
                  {isPlaying ? (
                    <Pause className="h-3.5 w-3.5" />
                  ) : (
                    <Play className="h-3.5 w-3.5 translate-x-[0.5px]" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Right Seamlessly-Blended Hardware Photography */}
          <div className="lg:col-span-7">
            <motion.div
              style={{ scale: mediaScale }}
              className="gpu-layer relative aspect-[16/9] w-full overflow-hidden rounded-3xl"
            >
              <AnimatePresence initial={false}>
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, scale: 1.02 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="gpu-layer absolute inset-0"
                >
                  <ResilientImage
                    src={current.image}
                    alt={current.imageAlt}
                    fallbackTitle={current.title}
                    darkSurface
                    className="h-full w-full object-cover"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(5,13,34,0.92)_100%)]"
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#050e24] via-transparent to-[#040c1f]/55"
                  />
                </motion.div>
              </AnimatePresence>
            </motion.div>

            {/* Unboxed Metadata Highlights Below Visual */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-[13px] text-[#94a3b8]">
              <span>
                <strong className="font-medium text-white">
                  {current.spotlightTitle}
                </strong>{' '}
                · {current.spotlightDesc}
              </span>
              <span className="text-[#7dd3fc]">Brasília · Pronta entrega</span>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Seamless Full-Width Horizon Blend Straight Into "Novidades e ofertas." */}
      <div
        aria-hidden="true"
        className="pointer-events-none h-24 sm:h-32 w-full bg-gradient-to-b from-transparent via-white/35 to-white dark:via-black/55 dark:to-black"
      />
    </section>
  );
}
