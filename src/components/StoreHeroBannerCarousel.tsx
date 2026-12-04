import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Moon, Pause, Play, Sun } from 'lucide-react';
import { AnimatePresence, motion, useTransform } from 'motion/react';
import { HERO_BANNER_SLIDES, ProductCategory } from '../data/storeCatalog';
import { useSmoothScrollProgress } from '../hooks/useSmoothScrollMotion';
import { AugeLogo2D } from './AugeLogo2D';
import { ResilientImage } from './ResilientImage';

interface StoreHeroBannerCarouselProps {
  theme: 'white' | 'cinema';
  onChangeTheme: (theme: 'white' | 'cinema') => void;
  onExploreProduct: (productId: string) => void;
  onSelectCategory: (category: ProductCategory) => void;
}

export function StoreHeroBannerCarousel({
  theme,
  onChangeTheme,
  onExploreProduct,
  onSelectCategory,
}: StoreHeroBannerCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const heroRef = useRef<HTMLElement>(null);
  const smoothScroll = useSmoothScrollProgress(heroRef, [
    'start start',
    'end start',
  ]);

  const bannerScale = useTransform(smoothScroll, [0, 1], [1, 1.035]);
  const bannerY = useTransform(smoothScroll, [0, 1], [0, -24]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HERO_BANNER_SLIDES.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const current = HERO_BANNER_SLIDES[activeIndex];
  const isLightSlide = current.themeBg === 'light';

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
      className="contain-section bg-white dark:bg-black pt-6 pb-12 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-[1280px]">
        {/* Brand Header Strip with 2D SVG Logo (No word 'Loja') */}
        <div className="mb-6 flex flex-col items-center justify-between gap-4 sm:flex-row px-2">
          <div className="flex items-center gap-4">
            <AugeLogo2D className="h-14 sm:h-16 w-auto shrink-0" />
            <div>
              <h1 className="font-display text-[22px] sm:text-[26px] font-semibold tracking-[-0.025em] text-[#1d1d1f] dark:text-white">
                AUGE Notebooks.
              </h1>
              <p className="text-[14px] text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                Notebooks, MacBooks, celulares e linha gamer em Brasília.
              </p>
            </div>
          </div>

          <div
            role="group"
            aria-label="Alternar design visual"
            className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-[var(--color-silk)] dark:border-white/[0.12] dark:bg-[var(--color-charcoal)] p-1"
          >
            <button
              type="button"
              onClick={() => onChangeTheme('white')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                theme === 'white'
                  ? 'bg-white text-[#1d1d1f] shadow-sm'
                  : 'text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-white'
              }`}
            >
              <Sun className="h-3.5 w-3.5" aria-hidden="true" />
              Design White
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('cinema')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                theme === 'cinema'
                  ? 'bg-[#f5f5f7] text-[#1d1d1f]'
                  : 'text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-white'
              }`}
            >
              <Moon className="h-3.5 w-3.5" aria-hidden="true" />
              Design Cinema
            </button>
          </div>
        </div>

        {/* Full-Width Apple Official Banner Carousel */}
        <div className="relative overflow-hidden rounded-[var(--radius-card)] border border-black/[0.06] dark:border-white/[0.1] shadow-xl dark:shadow-none">
          <div className="relative h-[460px] sm:h-[520px] md:h-[560px] w-full overflow-hidden">
            <motion.div
              style={{ scale: bannerScale, y: bannerY }}
              className="gpu-layer absolute inset-0"
            >
              <AnimatePresence initial={false}>
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, scale: 1.025 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                  className={`gpu-layer absolute inset-0 ${
                    isLightSlide ? 'bg-[#f5f5f7]' : 'bg-black'
                  }`}
                >
                  <ResilientImage
                    src={current.image}
                    alt={current.imageAlt}
                    fallbackTitle={current.title}
                    darkSurface={!isLightSlide}
                    className="h-full w-full object-cover"
                  />

                  <div
                    aria-hidden="true"
                    className={`absolute inset-0 ${
                      isLightSlide
                        ? 'bg-gradient-to-r from-white/92 via-white/65 to-transparent'
                        : 'bg-gradient-to-r from-black/88 via-black/45 to-transparent'
                    }`}
                  />
                </motion.div>
              </AnimatePresence>
            </motion.div>

            <div className="relative z-10 flex h-full flex-col justify-between p-8 sm:p-12 md:p-16">
              <AnimatePresence initial={false} mode="popLayout">
                <motion.div
                  key={current.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                  className="gpu-layer max-w-xl"
                >
                  <p
                    className={`text-[14px] font-medium tracking-[-0.01em] ${
                      isLightSlide
                        ? 'text-[var(--color-ember)]'
                        : 'text-[var(--color-link-blue)]'
                    }`}
                  >
                    {current.eyebrow}
                  </p>
                  <h2
                    className={`mt-2 font-display text-[36px] sm:text-[52px] md:text-[60px] font-semibold leading-[1.04] tracking-[-0.03em] ${
                      isLightSlide ? 'text-[#1d1d1f]' : 'text-white'
                    }`}
                  >
                    {current.title}
                  </h2>
                  <p
                    className={`mt-4 text-[17px] sm:text-[20px] leading-[1.4] ${
                      isLightSlide ? 'text-[#424245]' : 'text-[#d2d2d7]'
                    }`}
                  >
                    {current.subtitle}
                  </p>
                  <p
                    className={`mt-4 text-[14px] font-medium tabular-nums ${
                      isLightSlide ? 'text-[#6e6e73]' : 'text-[#a1a1a6]'
                    }`}
                  >
                    {current.priceText}
                  </p>

                  <div className="mt-7 flex flex-wrap items-center gap-4">
                    <button
                      type="button"
                      onClick={() => onSelectCategory(current.categoryTarget)}
                      className="rounded-full bg-[var(--color-apple-blue)] px-6 py-2.5 text-[15px] font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#0077ed]"
                    >
                      Ver categoria
                    </button>
                    <button
                      type="button"
                      onClick={() => onExploreProduct(current.productId)}
                      className={`inline-flex items-center gap-1 text-[15px] font-medium whitespace-nowrap shrink-0 hover:underline ${
                        isLightSlide
                          ? 'text-[var(--color-deep-link)]'
                          : 'text-[var(--color-link-blue)]'
                      }`}
                    >
                      Ver detalhes
                      <ChevronRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              </AnimatePresence>

              <div className="flex items-center justify-between gap-4 pt-6">
                <div className="flex items-center gap-2 rounded-full bg-black/55 px-3.5 py-2">
                  {HERO_BANNER_SLIDES.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      aria-label={`Ver banner ${slide.title}`}
                      onClick={() => {
                        setIsPlaying(false);
                        setActiveIndex(idx);
                      }}
                      className={`h-2 rounded-full transition-all duration-200 ${
                        idx === activeIndex
                          ? 'w-7 bg-white'
                          : 'w-2 bg-white/45 hover:bg-white/75'
                      }`}
                    />
                  ))}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePrev}
                    aria-label="Banner anterior"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white transition-colors duration-150 hover:bg-black/75"
                  >
                    <ChevronLeft className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={handleNext}
                    aria-label="Próximo banner"
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white transition-colors duration-150 hover:bg-black/75"
                  >
                    <ChevronRight className="h-5 w-5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsPlaying((prev) => !prev)}
                    aria-label={isPlaying ? 'Pausar carrossel' : 'Reproduzir carrossel'}
                    className="flex h-10 w-10 items-center justify-center rounded-full bg-black/55 text-white transition-colors duration-150 hover:bg-black/75"
                  >
                    {isPlaying ? (
                      <Pause className="h-4 w-4" />
                    ) : (
                      <Play className="h-4 w-4 translate-x-[1px]" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
