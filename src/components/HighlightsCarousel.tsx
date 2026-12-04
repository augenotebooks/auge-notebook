import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Pause, Play } from 'lucide-react';
import { AnimatePresence, motion, useTransform } from 'motion/react';
import { HIGHLIGHT_SLIDES } from '../data/augeCatalog';
import { useSmoothScrollProgress } from '../hooks/useSmoothScrollMotion';
import { ResilientImage } from './ResilientImage';

export function HighlightsCarousel() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const sectionRef = useRef<HTMLElement>(null);
  const smoothScroll = useSmoothScrollProgress(sectionRef, [
    'start end',
    'center center',
  ]);

  const frameScale = useTransform(smoothScroll, [0, 1], [0.94, 1]);
  const frameY = useTransform(smoothScroll, [0, 1], [40, 0]);
  const innerImageScale = useTransform(smoothScroll, [0, 1], [1.07, 1]);

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % HIGHLIGHT_SLIDES.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [isPlaying]);

  const currentSlide = HIGHLIGHT_SLIDES[activeIndex];

  const handlePrev = () => {
    setIsPlaying(false);
    setActiveIndex((prev) =>
      prev === 0 ? HIGHLIGHT_SLIDES.length - 1 : prev - 1
    );
  };

  const handleNext = () => {
    setIsPlaying(false);
    setActiveIndex((prev) => (prev + 1) % HIGHLIGHT_SLIDES.length);
  };

  return (
    <section
      ref={sectionRef}
      id="destaques"
      className="contain-section bg-[var(--color-silk)] dark:bg-[var(--color-charcoal)] py-24 md:py-32 px-6"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="mb-12 flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="mb-3 text-[17px] font-medium text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
              Visão geral
            </p>
            <h2 className="font-display text-[36px] sm:text-[48px] md:text-[56px] font-semibold leading-[1.07] tracking-[-0.025em] text-[#1d1d1f] dark:text-[#f5f5f7]">
              Conheça os destaques.
            </h2>
          </div>

          <div
            role="tablist"
            aria-label="Capítulos dos destaques"
            className="flex flex-wrap items-center gap-1.5 rounded-full bg-white dark:bg-black/50 p-1.5 border border-black/[0.08] dark:border-white/[0.08]"
          >
            {HIGHLIGHT_SLIDES.map((slide, idx) => {
              const selected = idx === activeIndex;
              return (
                <button
                  key={slide.id}
                  role="tab"
                  aria-selected={selected}
                  type="button"
                  onClick={() => {
                    setIsPlaying(false);
                    setActiveIndex(idx);
                  }}
                  className={`rounded-full px-4 py-2 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    selected
                      ? 'bg-[#1d1d1f] text-white dark:bg-[#f5f5f7] dark:text-[#1d1d1f]'
                      : 'text-[#424245] hover:text-[#1d1d1f] dark:text-[#cccccc] dark:hover:text-white'
                  }`}
                >
                  {slide.tabLabel}
                </button>
              );
            })}
          </div>
        </div>

        {/* Shadow kept static outside transformed container for 120fps compositing */}
        <div className="relative overflow-hidden rounded-[var(--radius-card)] bg-black border border-black/[0.08] dark:border-white/[0.08] shadow-xl dark:shadow-none">
          <motion.div
            style={{ scale: frameScale, y: frameY }}
            className="gpu-layer relative aspect-[16/9] min-h-[380px] w-full overflow-hidden"
          >
            <AnimatePresence initial={false}>
              <motion.div
                key={currentSlide.id}
                initial={{ opacity: 0, scale: 1.02 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                className="gpu-layer absolute inset-0"
              >
                <motion.div
                  style={{ scale: innerImageScale }}
                  className="gpu-layer h-full w-full"
                >
                  <ResilientImage
                    src={currentSlide.image}
                    alt={currentSlide.imageAlt}
                    fallbackTitle={currentSlide.tabLabel}
                    className="h-full w-full object-cover"
                  />
                </motion.div>
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/40 to-black/15"
                />
              </motion.div>
            </AnimatePresence>

            <div className="absolute inset-x-0 bottom-0 z-10 p-6 sm:p-10 md:p-14">
              <div className="max-w-2xl">
                <p className="mb-2 text-[14px] font-medium tracking-[-0.01em] text-[var(--color-link-blue)] tabular-nums">
                  {currentSlide.metric}
                </p>
                <h3 className="font-display text-[24px] sm:text-[32px] md:text-[40px] font-semibold leading-[1.12] tracking-[-0.02em] text-white">
                  {currentSlide.headline}
                </h3>
                <p className="mt-3 text-[15px] sm:text-[17px] leading-[1.5] text-[#cccccc]">
                  {currentSlide.description}
                </p>
              </div>
            </div>
          </motion.div>
        </div>

        <div className="mt-8 flex items-center justify-center gap-4">
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Destaque anterior"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white border border-black/[0.08] text-[#1d1d1f] hover:bg-[#e8e8ed] dark:border-transparent dark:bg-[#333336]/80 dark:text-[#f5f5f7] dark:hover:bg-[#424245] transition-colors duration-150"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>

          <div className="flex items-center gap-2.5 rounded-full bg-white border border-black/[0.08] dark:border-transparent dark:bg-[#333336]/80 px-5 py-3">
            {HIGHLIGHT_SLIDES.map((slide, idx) => (
              <button
                key={slide.id}
                type="button"
                aria-label={`Ir para ${slide.tabLabel}`}
                onClick={() => {
                  setIsPlaying(false);
                  setActiveIndex(idx);
                }}
                className={`h-2 rounded-full transition-all duration-200 ${
                  idx === activeIndex
                    ? 'w-7 bg-[#1d1d1f] dark:bg-[#f5f5f7]'
                    : 'w-2 bg-[#c7c7cc] hover:bg-[#86868b] dark:bg-[#86868b] dark:hover:bg-[#cccccc]'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            aria-label="Próximo destaque"
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white border border-black/[0.08] text-[#1d1d1f] hover:bg-[#e8e8ed] dark:border-transparent dark:bg-[#333336]/80 dark:text-[#f5f5f7] dark:hover:bg-[#424245] transition-colors duration-150"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={() => setIsPlaying((prev) => !prev)}
            aria-label={isPlaying ? 'Pausar apresentação' : 'Reproduzir apresentação'}
            className="flex h-11 w-11 items-center justify-center rounded-full bg-white border border-black/[0.08] text-[#1d1d1f] hover:bg-[#e8e8ed] dark:border-transparent dark:bg-[#333336]/80 dark:text-[#f5f5f7] dark:hover:bg-[#424245] transition-colors duration-150"
          >
            {isPlaying ? (
              <Pause className="h-4 w-4" />
            ) : (
              <Play className="h-4 w-4 translate-x-[1px]" />
            )}
          </button>
        </div>
      </div>
    </section>
  );
}
