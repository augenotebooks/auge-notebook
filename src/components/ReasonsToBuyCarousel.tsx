import { useRef, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus, X } from 'lucide-react';
import { motion, useTransform } from 'motion/react';
import { REASON_CARDS, ReasonCard } from '../data/storeCatalog';
import { useSmoothScrollProgress } from '../hooks/useSmoothScrollMotion';
import { ReasonVisual } from './HardwareVisual';

interface ReasonsToBuyCarouselProps {
  onOpenStoreConfigurator: () => void;
}

export function ReasonsToBuyCarousel({
  onOpenStoreConfigurator,
}: ReasonsToBuyCarouselProps) {
  const [activeModalCard, setActiveModalCard] = useState<ReasonCard | null>(
    null
  );
  const trackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const smoothScroll = useSmoothScrollProgress(sectionRef, [
    'start end',
    'center center',
  ]);
  const rowY = useTransform(smoothScroll, [0, 1], [32, 0]);

  const scrollTrack = (direction: 'left' | 'right') => {
    if (!trackRef.current) return;
    const offset = direction === 'left' ? -380 : 380;
    trackRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  return (
    <section
      ref={sectionRef}
      id="motivos"
      className="contain-section bg-[var(--color-silk)] dark:bg-[var(--color-charcoal)] py-20 md:py-28 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-[1280px]">
        <div className="mb-12 flex flex-col gap-4 px-2 md:flex-row md:items-end md:justify-between">
          <h2 className="max-w-xl font-display text-[36px] sm:text-[48px] font-semibold leading-[1.08] tracking-[-0.03em] text-[#1d1d1f] dark:text-white">
            Motivos para comprar seu equipamento na AUGE.
          </h2>
          <button
            type="button"
            onClick={onOpenStoreConfigurator}
            className="inline-flex items-center gap-1 self-start text-[16px] font-medium text-[var(--color-deep-link)] dark:text-[var(--color-link-blue)] whitespace-nowrap shrink-0 hover:underline md:self-auto"
          >
            Configurar equipamento
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <motion.div style={{ y: rowY }} className="gpu-layer">
          <div
            ref={trackRef}
            className="flex gap-6 overflow-x-auto pb-6 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          >
            {REASON_CARDS.map((card) => (
              <article
                key={card.id}
                className="gpu-layer relative flex w-[300px] sm:w-[340px] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-[var(--radius-card)] border border-black/[0.05] bg-white dark:border-white/[0.08] dark:bg-[#0c0c0e] p-7 pb-0 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1"
              >
                <div>
                  <p className="text-[13px] font-medium text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                    {card.eyebrow}
                  </p>
                  <h3 className="mt-1.5 font-display text-[24px] font-semibold leading-[1.16] tracking-[-0.02em] text-[#1d1d1f] dark:text-white">
                    {card.title}
                  </h3>
                  <p className="mt-2.5 text-[14px] leading-[1.45] text-[#424245] dark:text-[#a1a1a6]">
                    {card.description}
                  </p>
                </div>

                <div className="relative mt-4">
                  <ReasonVisual type={card.visualType} />
                  <button
                    type="button"
                    onClick={() => setActiveModalCard(card)}
                    aria-label={`Saiba mais sobre ${card.eyebrow}`}
                    className="absolute right-0 bottom-5 flex h-9 w-9 items-center justify-center rounded-full bg-[#e8e8ed] text-[#1d1d1f] transition-colors duration-150 hover:bg-[#d2d2d7] dark:bg-[#2c2c2e] dark:text-white dark:hover:bg-[#3a3a3c]"
                  >
                    <Plus className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>

          <div className="mt-4 flex items-center justify-end gap-3 px-2">
            <button
              type="button"
              onClick={() => scrollTrack('left')}
              aria-label="Motivo anterior"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e8e8ed] text-[#424245] transition-colors duration-150 hover:bg-[#d2d2d7] hover:text-[#1d1d1f] dark:bg-[#2c2c2e] dark:text-[#cccccc] dark:hover:bg-[#3a3a3c] dark:hover:text-white"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              type="button"
              onClick={() => scrollTrack('right')}
              aria-label="Próximo motivo"
              className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e8e8ed] text-[#424245] transition-colors duration-150 hover:bg-[#d2d2d7] hover:text-[#1d1d1f] dark:bg-[#2c2c2e] dark:text-[#cccccc] dark:hover:bg-[#3a3a3c] dark:hover:text-white"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
          </div>
        </motion.div>
      </div>

      {activeModalCard && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setActiveModalCard(null)}
          role="dialog"
          aria-modal="true"
          aria-label={activeModalCard.detailTitle}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="gpu-layer w-full max-w-lg rounded-[var(--radius-card)] border border-black/[0.08] bg-white p-8 text-[#1d1d1f] shadow-2xl dark:border-white/[0.12] dark:bg-[#1d1d1f] dark:text-[#f5f5f7]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[13px] font-medium text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                  {activeModalCard.eyebrow}
                </p>
                <h3 className="mt-1 font-display text-[26px] font-semibold leading-[1.15] tracking-[-0.02em]">
                  {activeModalCard.detailTitle}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setActiveModalCard(null)}
                aria-label="Fechar detalhes"
                className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-silk)] text-[#424245] hover:bg-[#e5e5ea] dark:bg-[#2c2c2e] dark:text-[#cccccc]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-4 text-[16px] leading-[1.5] text-[#424245] dark:text-[#cccccc]">
              {activeModalCard.detailBody}
            </p>

            <ul className="mt-6 space-y-3 border-t border-black/[0.08] dark:border-white/[0.08] pt-5">
              {activeModalCard.detailBullets.map((bullet) => (
                <li
                  key={bullet}
                  className="flex items-start gap-2.5 text-[14px] leading-[1.45] text-[#1d1d1f] dark:text-[#f5f5f7]"
                >
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-apple-blue)]" />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </motion.div>
        </div>
      )}
    </section>
  );
}
