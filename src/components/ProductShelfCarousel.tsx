import { useEffect, useRef, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  ExternalLink,
  MessageCircle,
  X,
} from 'lucide-react';
import { motion, useTransform } from 'motion/react';
import { FinishId, ScreenSize } from '../data/augeCatalog';
import {
  buildWhatsAppLink,
  CATEGORY_TABS,
  ProductCategory,
  STORE_PRODUCTS,
  StoreProduct,
  USAGE_AREAS,
  UsageArea,
} from '../data/storeCatalog';
import { useSmoothScrollProgress } from '../hooks/useSmoothScrollMotion';
import { HardwareVisual } from './HardwareVisual';
import { ResilientImage } from './ResilientImage';

interface ProductShelfCarouselProps {
  activeCategory: ProductCategory;
  onChangeCategory: (category: ProductCategory) => void;
  onExploreProduct: (productId: string) => void;
  onBuyProduct: (size: ScreenSize, finish: FinishId) => void;
}

export function ProductShelfCarousel({
  activeCategory,
  onChangeCategory,
  onExploreProduct,
  onBuyProduct,
}: ProductShelfCarouselProps) {
  const [selectedSubfolder, setSelectedSubfolder] = useState<string>('all');
  const [selectedArea, setSelectedArea] = useState<UsageArea>('all');
  const [selectedSwatches, setSelectedSwatches] = useState<Record<string, number>>(
    {}
  );
  const [detailProduct, setDetailProduct] = useState<StoreProduct | null>(null);
  const [whatsappProduct, setWhatsappProduct] = useState<StoreProduct | null>(
    null
  );
  const [customInquiryNote, setCustomInquiryNote] = useState('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const trackRef = useRef<HTMLDivElement>(null);
  const sectionRef = useRef<HTMLElement>(null);

  const smoothScroll = useSmoothScrollProgress(sectionRef, [
    'start end',
    'center center',
  ]);
  const shelfY = useTransform(smoothScroll, [0, 1], [28, 0]);

  useEffect(() => {
    setSelectedSubfolder('all');
  }, [activeCategory]);

  useEffect(() => {
    if (!detailProduct && !whatsappProduct) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setDetailProduct(null);
        setWhatsappProduct(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [detailProduct, whatsappProduct]);

  const currentCategoryTab =
    CATEGORY_TABS.find((t) => t.id === activeCategory) ?? CATEGORY_TABS[0];

  const availableSubfolders =
    activeCategory === 'all'
      ? Array.from(new Set(STORE_PRODUCTS.map((p) => p.subfolder)))
      : currentCategoryTab.subfolders;

  const filteredProducts = STORE_PRODUCTS.filter((product) => {
    if (
      activeCategory !== 'all' &&
      !product.categories.includes(activeCategory)
    ) {
      return false;
    }
    if (selectedSubfolder !== 'all' && product.subfolder !== selectedSubfolder) {
      return false;
    }
    if (selectedArea !== 'all' && product.area !== selectedArea) {
      return false;
    }
    return true;
  });

  const totalUnitsInView = filteredProducts.reduce(
    (sum, p) => sum + p.stockCount,
    0
  );

  const scrollTrack = (direction: 'left' | 'right') => {
    if (!trackRef.current) return;
    const offset = direction === 'left' ? -340 : 340;
    trackRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const openWhatsAppSheet = (product: StoreProduct) => {
    setDetailProduct(null);
    setCustomInquiryNote('');
    setCopiedId(null);
    setWhatsappProduct(product);
  };

  const getInquiryMessage = (product: StoreProduct) => {
    const extra = customInquiryNote.trim()
      ? `\nObservação: ${customInquiryNote.trim()}`
      : '';
    return `Olá, equipe AUGE Notebooks! Tenho interesse no *${product.name}* (${product.conditionTag}) anunciado por *${product.priceLabel}*.${product.secondaryPriceLabel ? ` Também gostaria de saber sobre o valor de ${product.secondaryPriceLabel}.` : ''} Ainda está disponível?${extra}`;
  };

  const handleCopyMessage = async (product: StoreProduct) => {
    const text = getInquiryMessage(product);
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(product.id);
      window.setTimeout(() => setCopiedId(null), 2200);
    } catch {
      setCopiedId(null);
    }
  };

  return (
    <section
      ref={sectionRef}
      id="categorias"
      className="contain-section bg-white dark:bg-black pt-8 pb-16 md:pt-10 md:pb-24 px-4 sm:px-6"
    >
      <div className="mx-auto max-w-[1280px]">
        {/* Section Heading */}
        <div className="mb-8 flex flex-col gap-3 px-2 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="font-display text-[36px] sm:text-[48px] font-semibold leading-[1.08] tracking-[-0.03em] text-[#1d1d1f] dark:text-white">
              Novidades e ofertas.
            </h2>
          </div>
          <p className="max-w-sm text-[15px] leading-[1.45] text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
            Escolha uma categoria e consulte com nossa equipe as opções disponíveis hoje.
          </p>
        </div>

        {/* Main Categories Bar */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-4 px-2">
          <div
            role="tablist"
            aria-label="Categorias do estoque"
            className="inline-flex flex-wrap items-center gap-1 rounded-full bg-[var(--color-silk)] dark:bg-[var(--color-charcoal)] p-1.5 border border-black/[0.06] dark:border-white/[0.08]"
          >
            {CATEGORY_TABS.map((tab) => {
              const active = tab.id === activeCategory;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => {
                    onChangeCategory(tab.id);
                    if (trackRef.current) {
                      trackRef.current.scrollTo({ left: 0, behavior: 'smooth' });
                    }
                  }}
                  className={`rounded-full px-5 py-2 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    active
                      ? 'bg-[#1d1d1f] text-white dark:bg-[#f5f5f7] dark:text-[#1d1d1f]'
                      : 'text-[#424245] hover:text-[#1d1d1f] dark:text-[#cccccc] dark:hover:text-white'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <p className="text-[13px] text-[#6e6e73] dark:text-[var(--color-ash-gray)] tabular-nums">
            {filteredProducts.length} itens · {totalUnitsInView} unidades em estoque
          </p>
        </div>

        {/* Subfolders & Usage Areas Filter Row */}
        <div className="mb-10 flex flex-col gap-3 border-y border-black/[0.06] dark:border-white/[0.08] py-4 px-2 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-[12px] font-medium text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
              Subpastas:
            </span>
            <button
              type="button"
              onClick={() => setSelectedSubfolder('all')}
              className={`rounded-lg px-3 py-1.5 text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                selectedSubfolder === 'all'
                  ? 'bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]'
                  : 'bg-[var(--color-silk)] text-[#424245] hover:text-[#1d1d1f] dark:bg-[#1d1d1f] dark:text-[#cccccc] dark:hover:text-white'
              }`}
            >
              Todas
            </button>
            {availableSubfolders.map((sub) => (
              <button
                key={sub}
                type="button"
                onClick={() => setSelectedSubfolder(sub)}
                className={`rounded-lg px-3 py-1.5 text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  selectedSubfolder === sub
                    ? 'bg-[#1d1d1f] text-white dark:bg-white dark:text-[#1d1d1f]'
                    : 'bg-[var(--color-silk)] text-[#424245] hover:text-[#1d1d1f] dark:bg-[#1d1d1f] dark:text-[#cccccc] dark:hover:text-white'
                }`}
              >
                {sub}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="area-select"
              className="text-[12px] font-medium text-[#6e6e73] dark:text-[var(--color-ash-gray)]"
            >
              Área:
            </label>
            <select
              id="area-select"
              value={selectedArea}
              onChange={(e) => setSelectedArea(e.target.value as UsageArea)}
              className="rounded-lg border border-black/[0.1] bg-[var(--color-silk)] px-3 py-1.5 text-[12px] font-medium text-[#1d1d1f] dark:border-white/[0.12] dark:bg-[#1d1d1f] dark:text-[#f5f5f7]"
            >
              {USAGE_AREAS.map((area) => (
                <option key={area.id} value={area.id}>
                  {area.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Horizontal Product Carousel */}
        {filteredProducts.length === 0 ? (
          <div className="rounded-[var(--radius-card)] border border-black/[0.06] bg-[var(--color-silk)] dark:border-white/[0.08] dark:bg-[#1d1d1f] py-16 px-6 text-center">
            <p className="font-display text-[20px] font-semibold text-[#1d1d1f] dark:text-white">
              Nenhum item encontrado nesta combinação de subpasta e área.
            </p>
            <button
              type="button"
              onClick={() => {
                onChangeCategory('all');
                setSelectedSubfolder('all');
                setSelectedArea('all');
              }}
              className="mt-5 rounded-full bg-[var(--color-apple-blue)] px-5 py-2 text-[14px] font-medium text-white hover:bg-[#0077ed]"
            >
              Limpar filtros do estoque
            </button>
          </div>
        ) : (
          <motion.div style={{ y: shelfY }} className="gpu-layer">
            <div
              ref={trackRef}
              className="flex gap-6 overflow-x-auto pb-6 snap-x snap-mandatory [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {filteredProducts.map((product) => {
                const swatchIndex = selectedSwatches[product.id] ?? 0;

                return (
                  <article
                    key={product.id}
                    className="group flex w-[288px] sm:w-[305px] shrink-0 snap-start flex-col justify-between rounded-[var(--radius-card)] border border-black/[0.06] bg-[var(--color-silk)] dark:border-white/[0.08] dark:bg-[#141416] p-4 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => setDetailProduct(product)}
                        aria-label={`Ver detalhes de ${product.name}`}
                        className="w-full text-left focus-visible:rounded-[22px]"
                      >
                        <HardwareVisual
                          product={product}
                          selectedSwatchIndex={swatchIndex}
                        />
                      </button>

                      {/* Finish Swatch Selector */}
                      <div className="mt-4 flex items-center gap-2 px-1">
                        {product.swatches.map((swatch, idx) => {
                          const active = idx === swatchIndex;
                          return (
                            <button
                              key={swatch.id}
                              type="button"
                              aria-label={`Acabamento ${swatch.label}`}
                              onClick={() =>
                                setSelectedSwatches((prev) => ({
                                  ...prev,
                                  [product.id]: idx,
                                }))
                              }
                              style={{ backgroundColor: swatch.hex }}
                              className={`h-3 w-3 rounded-full border border-black/15 dark:border-white/25 transition-transform duration-150 ${
                                active
                                  ? 'ring-2 ring-[var(--color-apple-blue)] ring-offset-2 dark:ring-offset-[#141416]'
                                  : 'opacity-80 hover:opacity-100'
                              }`}
                            />
                          );
                        })}
                        <span className="text-[12px] text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                          {product.subfolder}
                        </span>
                      </div>

                      {/* Unboxed Condition Tag */}
                      <p className="mt-3 px-1 text-[12px] font-medium text-[var(--color-ember)] dark:text-[#ff8547]">
                        {product.conditionTag}
                      </p>

                      {/* Product Name */}
                      <h3 className="mt-1 px-1 font-display text-[21px] font-semibold leading-[1.2] tracking-[-0.02em] text-[#1d1d1f] dark:text-white">
                        {product.name}
                      </h3>

                      {/* Price Line */}
                      <div className="mt-2 min-h-[48px] px-1 tabular-nums">
                        <p className="text-[16px] font-semibold text-[#1d1d1f] dark:text-[#f5f5f7]">
                          {product.priceLabel}
                        </p>
                        {product.secondaryPriceLabel && (
                          <p className="mt-1 border-t border-black/[0.06] dark:border-white/[0.08] pt-1.5 text-[13px] text-[#6e6e73] dark:text-[#a1a1a6]">
                            {product.secondaryPriceLabel}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 px-1">
                      <button
                        type="button"
                        onClick={() => setDetailProduct(product)}
                        className="inline-flex items-center gap-1 text-[13px] font-medium text-[#1d1d1f] hover:text-[var(--color-apple-blue)] dark:text-[#e5e5ea] dark:hover:text-[var(--color-link-blue)]"
                      >
                        <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
                        Ver detalhes
                      </button>

                      <button
                        type="button"
                        onClick={() => openWhatsAppSheet(product)}
                        className="mt-3 flex w-full items-center justify-center gap-2 rounded-full bg-[var(--color-apple-blue)] px-4 py-2.5 text-[14px] font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#0077ed] active:scale-[0.99]"
                      >
                        Consultar pelo WhatsApp
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <div className="mt-4 flex flex-col items-center justify-between gap-4 px-2 sm:flex-row">
              <p className="text-[13px] text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                Não encontrou o que procura?{' '}
                <a
                  href="#compramos-seu-notebook"
                  className="font-medium text-[var(--color-deep-link)] dark:text-[var(--color-link-blue)] hover:underline"
                >
                  Conte para a equipe Auge
                </a>
              </p>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => scrollTrack('left')}
                  aria-label="Produtos anteriores"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e8e8ed] text-[#424245] transition-colors duration-150 hover:bg-[#d2d2d7] hover:text-[#1d1d1f] dark:bg-[#2c2c2e] dark:text-[#cccccc] dark:hover:bg-[#3a3a3c] dark:hover:text-white"
                >
                  <ChevronLeft className="h-5 w-5" />
                </button>
                <button
                  type="button"
                  onClick={() => scrollTrack('right')}
                  aria-label="Próximos produtos"
                  className="flex h-10 w-10 items-center justify-center rounded-full bg-[#e8e8ed] text-[#424245] transition-colors duration-150 hover:bg-[#d2d2d7] hover:text-[#1d1d1f] dark:bg-[#2c2c2e] dark:text-[#cccccc] dark:hover:bg-[#3a3a3c] dark:hover:text-white"
                >
                  <ChevronRight className="h-5 w-5" />
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </div>

      {/* Product Details & Specs Modal */}
      {detailProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onClick={() => setDetailProduct(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Detalhes de ${detailProduct.name}`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="gpu-layer w-full max-w-2xl overflow-hidden rounded-[var(--radius-card)] border border-black/[0.08] bg-white text-[#1d1d1f] shadow-2xl dark:border-white/[0.12] dark:bg-[#161618] dark:text-[#f5f5f7]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="grid grid-cols-1 md:grid-cols-2">
              <div className="flex items-center justify-center bg-[#dcdcdf] dark:bg-[#1e1e21] p-4">
                <ResilientImage
                  src={detailProduct.photoSrc}
                  alt={detailProduct.name}
                  fallbackTitle={detailProduct.name}
                  className="aspect-[4/3] w-full rounded-2xl object-cover"
                />
              </div>

              <div className="flex flex-col justify-between p-6 sm:p-7">
                <div>
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[12px] font-medium text-[var(--color-ember)] dark:text-[#ff8547]">
                        {detailProduct.conditionTag} · {detailProduct.stockCount} un.
                      </p>
                      <h3 className="mt-1 font-display text-[24px] font-semibold leading-[1.15] tracking-[-0.02em]">
                        {detailProduct.name}
                      </h3>
                    </div>
                    <button
                      type="button"
                      onClick={() => setDetailProduct(null)}
                      aria-label="Fechar detalhes"
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[var(--color-silk)] text-[#424245] hover:bg-[#e5e5ea] dark:bg-[#2c2c2e] dark:text-[#cccccc]"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-3 tabular-nums">
                    <p className="font-display text-[20px] font-semibold">
                      {detailProduct.priceLabel}
                    </p>
                    {detailProduct.secondaryPriceLabel && (
                      <p className="text-[13px] text-[#6e6e73] dark:text-[#a1a1a6]">
                        {detailProduct.secondaryPriceLabel}
                      </p>
                    )}
                  </div>

                  <p className="mt-3 text-[14px] leading-[1.45] text-[#424245] dark:text-[#cccccc]">
                    {detailProduct.description}
                  </p>

                  <ul className="mt-4 space-y-2 border-t border-black/[0.08] dark:border-white/[0.08] pt-4">
                    {detailProduct.specs.map((spec) => (
                      <li
                        key={spec}
                        className="flex items-start gap-2 text-[13px] leading-[1.4] text-[#1d1d1f] dark:text-[#e5e5ea]"
                      >
                        <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-apple-blue)]" />
                        <span>{spec}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 flex flex-col gap-2.5">
                  <button
                    type="button"
                    onClick={() => openWhatsAppSheet(detailProduct)}
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[var(--color-apple-blue)] px-5 py-2.5 text-[14px] font-medium text-white hover:bg-[#0077ed]"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Consultar pelo WhatsApp
                  </button>
                  <div className="flex items-center justify-between gap-3 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        setDetailProduct(null);
                        onExploreProduct(detailProduct.id);
                      }}
                      className="text-[13px] font-medium text-[var(--color-deep-link)] dark:text-[var(--color-link-blue)] hover:underline"
                    >
                      Apresentação completa
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setDetailProduct(null);
                        onBuyProduct(
                          detailProduct.configSize ?? '14',
                          detailProduct.configFinish ?? 'space-black'
                        );
                      }}
                      className="text-[13px] font-medium text-[#424245] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-white hover:underline"
                    >
                      Reservar na sacola
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      )}

      {/* WhatsApp Inquiry Builder Modal */}
      {whatsappProduct && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
          onClick={() => setWhatsappProduct(null)}
          role="dialog"
          aria-modal="true"
          aria-label={`Consultar ${whatsappProduct.name} no WhatsApp`}
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="gpu-layer w-full max-w-lg rounded-[var(--radius-card)] border border-black/[0.08] bg-white p-7 text-[#1d1d1f] shadow-2xl dark:border-white/[0.12] dark:bg-[#161618] dark:text-[#f5f5f7]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[12px] font-medium text-[var(--color-apple-blue)] dark:text-[var(--color-link-blue)]">
                  Atendimento direto · Brasília
                </p>
                <h3 className="mt-1 font-display text-[22px] font-semibold leading-[1.15]">
                  Consultar {whatsappProduct.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWhatsappProduct(null)}
                aria-label="Fechar janela de contato"
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[var(--color-silk)] text-[#424245] hover:bg-[#e5e5ea] dark:bg-[#2c2c2e] dark:text-[#cccccc]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 flex items-center gap-4 rounded-2xl border border-black/[0.06] bg-[var(--color-silk)] dark:border-white/[0.08] dark:bg-black/40 p-3.5">
              <ResilientImage
                src={whatsappProduct.photoSrc}
                alt={whatsappProduct.name}
                fallbackTitle={whatsappProduct.name}
                className="h-16 w-20 shrink-0 rounded-xl bg-[#dcdcdf] object-cover"
              />
              <div>
                <p className="text-[12px] font-medium text-[var(--color-ember)] dark:text-[#ff8547]">
                  {whatsappProduct.conditionTag}
                </p>
                <p className="text-[15px] font-semibold">
                  {whatsappProduct.name}
                </p>
                <p className="text-[14px] text-[#424245] dark:text-[#a1a1a6] tabular-nums">
                  {whatsappProduct.priceLabel}
                </p>
              </div>
            </div>

            <div className="mt-4">
              <label
                htmlFor="whatsapp-note"
                className="mb-1.5 block text-[12px] font-medium text-[#6e6e73] dark:text-[#a1a1a6]"
              >
                Observação opcional (ex.: retirada hoje, atacado, troca)
              </label>
              <textarea
                id="whatsapp-note"
                rows={2}
                value={customInquiryNote}
                onChange={(e) => setCustomInquiryNote(e.target.value)}
                placeholder="Ex.: Gostaria de confirmar disponibilidade para retirar hoje em Brasília."
                className="w-full rounded-xl border border-black/[0.12] bg-white px-3.5 py-2.5 text-[14px] text-[#1d1d1f] placeholder:text-[#86868b] dark:border-white/[0.14] dark:bg-[#0c0c0e] dark:text-white dark:placeholder:text-[#6e6e73]"
              />
            </div>

            <div className="mt-4 rounded-xl border border-black/[0.06] bg-[var(--color-silk)] dark:border-white/[0.08] dark:bg-black/40 p-3.5 text-[13px] leading-[1.45] text-[#424245] dark:text-[#cccccc]">
              {getInquiryMessage(whatsappProduct)}
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-3">
              <a
                href={buildWhatsAppLink(getInquiryMessage(whatsappProduct))}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[var(--color-apple-blue)] px-5 py-2.5 text-[14px] font-medium text-white whitespace-nowrap hover:bg-[#0077ed]"
              >
                Abrir WhatsApp da Auge
                <ExternalLink className="h-4 w-4" aria-hidden="true" />
              </a>
              <button
                type="button"
                onClick={() => handleCopyMessage(whatsappProduct)}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-black/[0.12] bg-white px-4 py-2.5 text-[13px] font-medium text-[#1d1d1f] hover:bg-[var(--color-silk)] dark:border-white/[0.14] dark:bg-[#1d1d1f] dark:text-white dark:hover:bg-[#2c2c2e]"
              >
                {copiedId === whatsappProduct.id ? (
                  <>
                    <Check className="h-4 w-4 text-emerald-600" />
                    Copiado
                  </>
                ) : (
                  <>
                    <Copy className="h-4 w-4" />
                    Copiar texto
                  </>
                )}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </section>
  );
}
