import { useRef } from 'react';
import { ChevronLeft, ChevronRight, Moon, Sun } from 'lucide-react';
import { motion, useTransform } from 'motion/react';
import { FinishId, ScreenSize } from '../data/augeCatalog';
import { buildWhatsAppLink, StoreProduct } from '../data/storeCatalog';
import { useSmoothScrollProgress } from '../hooks/useSmoothScrollMotion';
import { CompareAndBuySection } from './CompareAndBuySection';
import { DisplayCinemaSection } from './DisplayCinemaSection';
import { EngineeringLightSection } from './EngineeringLightSection';
import { HighlightsCarousel } from './HighlightsCarousel';
import { ResilientImage } from './ResilientImage';
import { SiliconShowcase } from './SiliconShowcase';

interface ProductPresentationViewProps {
  activeProduct: StoreProduct;
  theme: 'white' | 'cinema';
  onChangeTheme: (theme: 'white' | 'cinema') => void;
  onNavigateHome: () => void;
  onOpenConfigurator: (size?: ScreenSize, finish?: FinishId) => void;
}

export function ProductPresentationView({
  activeProduct,
  theme,
  onChangeTheme,
  onNavigateHome,
  onOpenConfigurator,
}: ProductPresentationViewProps) {
  const productHeroRef = useRef<HTMLElement>(null);
  const heroScroll = useSmoothScrollProgress(productHeroRef, [
    'start start',
    'end start',
  ]);

  const heroTextY = useTransform(heroScroll, [0, 0.8], [0, -44]);
  const heroTextOpacity = useTransform(heroScroll, [0, 0.7], [1, 0.2]);
  const heroProductScale = useTransform(heroScroll, [0, 1], [0.96, 1.05]);
  const heroProductY = useTransform(heroScroll, [0, 1], [0, -28]);

  return (
    <main>
      {/* Product Presentation Breadcrumb Sub-bar */}
      <div className="border-b border-black/[0.08] bg-[var(--color-silk)]/80 dark:border-white/[0.08] dark:bg-[#0a0f18] px-6 py-3">
        <div className="mx-auto flex max-w-[1200px] items-center justify-between gap-4">
          <button
            type="button"
            onClick={onNavigateHome}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[var(--color-deep-link)] dark:text-[#00a8f3] hover:underline whitespace-nowrap shrink-0"
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Voltar para a loja
          </button>

          <div
            role="group"
            aria-label="Alternar design visual"
            className="inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-white dark:border-white/[0.12] dark:bg-[#11151b] p-0.5"
          >
            <button
              type="button"
              onClick={() => onChangeTheme('white')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                theme === 'white'
                  ? 'bg-[#1d1d1f] text-white'
                  : 'text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-white'
              }`}
            >
              <Sun className="h-3 w-3" aria-hidden="true" />
              White
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('cinema')}
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                theme === 'cinema'
                  ? 'bg-[#f5f5f7] text-[#1d1d1f]'
                  : 'text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-white'
              }`}
            >
              <Moon className="h-3 w-3" aria-hidden="true" />
              Cinema
            </button>
          </div>
        </div>
      </div>

      {/* Cinematic Product Showcase Hero (ref always mounted with component) */}
      <section
        ref={productHeroRef}
        id="hero"
        className="contain-section relative overflow-hidden bg-white dark:bg-[#05070b] pt-12 pb-20 md:pt-16 md:pb-28 px-6"
      >
        <div className="mx-auto max-w-[1200px] text-center">
          <motion.div
            style={{ y: heroTextY, opacity: heroTextOpacity }}
            className="gpu-layer"
          >
            <div className="mx-auto mb-6 flex justify-center">
              <img
                src="/assets/aistudio/image_1c16017f.png"
                alt="AUGE Notebooks"
                className="h-20 sm:h-24 w-auto object-contain drop-shadow-[0_0_16px_rgba(0,168,243,0.3)]"
              />
            </div>

            <p className="text-[14px] font-medium text-[var(--color-ember)] dark:text-[#ff8547]">
              {activeProduct.conditionTag} · {activeProduct.stockCount} un.
            </p>
            <h1 className="mx-auto mt-2 max-w-4xl font-display text-[40px] sm:text-[60px] md:text-[72px] font-semibold leading-[1.04] tracking-[-0.035em] text-gradient-adaptive">
              {activeProduct.name}
            </h1>
            <p className="mx-auto mt-4 max-w-2xl text-[18px] sm:text-[21px] leading-[1.42] text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
              {activeProduct.description}
            </p>

            <div className="mt-8 flex flex-wrap items-center justify-center gap-5">
              <a
                href={buildWhatsAppLink(
                  `Olá, equipe AUGE Notebooks! Gostaria de consultar o ${activeProduct.name} (${activeProduct.priceLabel}).`
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full bg-[var(--color-apple-blue)] px-7 py-3 text-[16px] font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#0077ed] active:scale-[0.98]"
              >
                Consultar pelo WhatsApp
              </a>
              <button
                type="button"
                onClick={() =>
                  onOpenConfigurator(
                    activeProduct.configSize ?? '14',
                    activeProduct.configFinish ?? 'space-black'
                  )
                }
                className="inline-flex items-center gap-1 text-[16px] font-medium text-[var(--color-deep-link)] dark:text-[var(--color-link-blue)] whitespace-nowrap shrink-0 hover:underline"
              >
                Reservar na sacola
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </motion.div>

          <div className="mx-auto mt-12 max-w-[820px]">
            <div className="overflow-hidden rounded-[var(--radius-card)] border border-black/[0.06] bg-[#dcdcdf] dark:border-white/[0.08] dark:bg-[#1e1e21] shadow-xl dark:shadow-none">
              <motion.div
                style={{ scale: heroProductScale, y: heroProductY }}
                className="gpu-layer relative flex justify-center"
              >
                <ResilientImage
                  src={activeProduct.photoSrc}
                  alt={activeProduct.name}
                  fallbackTitle={activeProduct.name}
                  darkSurface={theme === 'cinema'}
                  className="aspect-[4/3] w-full object-cover"
                />
              </motion.div>
            </div>

            <p className="mt-6 text-[18px] font-semibold text-[#1d1d1f] dark:text-white tabular-nums">
              {activeProduct.priceLabel}
              {activeProduct.secondaryPriceLabel
                ? ` · ${activeProduct.secondaryPriceLabel}`
                : ''}
            </p>
          </div>
        </div>
      </section>

      <HighlightsCarousel />
      <SiliconShowcase />
      <EngineeringLightSection />
      <DisplayCinemaSection />
      <CompareAndBuySection
        onSelectModel={(size, finish) => onOpenConfigurator(size, finish)}
      />
    </main>
  );
}
