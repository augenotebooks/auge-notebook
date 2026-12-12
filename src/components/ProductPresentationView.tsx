import { useEffect, useMemo, useState } from 'react';
import {
  Check,
  ChevronLeft,
  ChevronRight,
  Copy,
  CreditCard,
  ExternalLink,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  ShoppingCart,
  Sparkles,
} from 'lucide-react';
import { FinishId, ScreenSize } from '../data/augeCatalog';
import { formatBRLDecimal } from '../data/storeCatalog';
import type { AuthUser, StoreProduct } from '../types/catalog';
import {
  getCategoryPath,
  isModifiedMouseEvent,
  ROUTE_PATHS,
} from '../utils/navigation';
import {
  buildDirectProductWhatsAppLink,
  buildProductShareUrl,
} from './CartDrawer';
import { ResilientImage } from './ResilientImage';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ProductPresentationViewProps {
  activeProduct: StoreProduct;
  allProducts: StoreProduct[];
  currentUser: AuthUser | null;
  onNavigatePath: (path: string) => void;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (product: StoreProduct, quantity?: number) => void;
  onOpenConfigurator: (size?: ScreenSize, finish?: FinishId) => void;
  onOpenTradeIn: () => void;
}

export function ProductPresentationView({
  activeProduct,
  allProducts,
  currentUser,
  onNavigatePath,
  onSelectProduct,
  onAddToCart,
  onOpenConfigurator,
  onOpenTradeIn,
}: ProductPresentationViewProps) {
  const [selectedSwatchIdx, setSelectedSwatchIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  useEffect(() => {
    setSelectedSwatchIdx(0);
    setQuantity(1);
    setCopiedLink(false);
    setCheckoutError(null);
  }, [activeProduct.id]);

  const activeSwatch =
    activeProduct.swatches[selectedSwatchIdx] ?? activeProduct.swatches[0];

  const productUrl = buildProductShareUrl(activeProduct.id);
  const directWhatsAppHref = buildDirectProductWhatsAppLink(
    activeProduct,
    quantity,
    currentUser
  );

  const installment12x =
    activeProduct.fullPrice > 0 ? (activeProduct.fullPrice * 1.119) / 12 : 0;

  const relatedProducts = useMemo(() => {
    const others = allProducts.filter((p) => p.id !== activeProduct.id);
    const sameCategory = others.filter((p) =>
      p.categories.some((c) => activeProduct.categories.includes(c))
    );
    const merged = [...sameCategory];
    for (const item of others) {
      if (merged.length >= 4) break;
      if (!merged.some((m) => m.id === item.id)) {
        merged.push(item);
      }
    }
    return merged.slice(0, 4);
  }, [allProducts, activeProduct]);

  const handleCopyProductLink = async () => {
    try {
      await navigator.clipboard.writeText(productUrl);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      setCopiedLink(false);
    }
  };

  // Compra online direta (InfinitePay), mesmo padrão do botão do carrinho.
  // Não exige login. Adiciona o item ao carrinho antes de criar o checkout,
  // para que ele continue lá caso o pagamento não seja concluído.
  const handleBuyOnline = async () => {
    if (checkoutLoading || activeProduct.stockCount <= 0) return;
    setCheckoutError(null);
    setCheckoutLoading(true);
    try {
      onAddToCart(activeProduct, quantity);
      const res = await fetch('/api/checkout/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: [{ id: activeProduct.id, quantity }],
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        checkout_url?: string;
        error?: string;
      } | null;
      if (!res.ok || !data?.checkout_url) {
        setCheckoutError(
          data?.error ||
            'Não foi possível iniciar o pagamento online. Tente novamente ou compre pelo WhatsApp.'
        );
        return;
      }
      window.location.href = data.checkout_url;
    } catch {
      setCheckoutError(
        'Não foi possível iniciar o pagamento online. Verifique sua conexão e tente novamente.'
      );
    } finally {
      setCheckoutLoading(false);
    }
  };

  const maxOrderQty = Math.max(1, activeProduct.stockCount || 1);

  return (
    <main className="min-h-screen bg-[#04060b] text-[#f5f5f7]">
      {/* Breadcrumb Bar */}
      <div className="border-b border-white/[0.08] bg-[#080d16]/95 px-4 sm:px-6 py-3.5">
        <div className="mx-auto flex max-w-[1320px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[13px] text-[#86868b] min-w-0">
            <a
              href={ROUTE_PATHS.store}
              onClick={(e) => {
                if (isModifiedMouseEvent(e)) return;
                e.preventDefault();
                onNavigatePath(ROUTE_PATHS.store);
              }}
              className="inline-flex items-center gap-1 font-medium text-[#00a8f3] hover:underline whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Voltar à loja
            </a>
            <span aria-hidden="true">/</span>
            {activeProduct.categories[0] ? (
              <a
                href={getCategoryPath(activeProduct.categories[0])}
                onClick={(e) => {
                  if (isModifiedMouseEvent(e)) return;
                  e.preventDefault();
                  onNavigatePath(getCategoryPath(activeProduct.categories[0]));
                }}
                className="hidden sm:inline truncate hover:text-white"
              >
                {activeProduct.subfolder}
              </a>
            ) : (
              <span className="hidden sm:inline truncate">
                {activeProduct.subfolder}
              </span>
            )}
            <span aria-hidden="true" className="hidden sm:inline">
              /
            </span>
            <span className="truncate font-medium text-white">
              {activeProduct.name}
            </span>
          </div>

          <button
            type="button"
            onClick={handleCopyProductLink}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-[12px] font-medium text-[#cbd5e1] whitespace-nowrap shrink-0 transition-colors hover:border-[#00a8f3]/60 hover:text-white"
          >
            {copiedLink ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" aria-hidden="true" />
                Link copiado
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                Copiar link do produto
              </>
            )}
          </button>
        </div>
      </div>

      {/* Main Split Studio Presentation */}
      <section className="relative overflow-hidden px-4 sm:px-6 py-8 sm:py-12 lg:py-14">
        {/* Subtle atmospheric blue ambient glow */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 left-1/4 h-[380px] w-[540px] rounded-full bg-[#0071e3]/15 blur-[130px]"
        />

        <div className="relative z-10 mx-auto grid max-w-[1320px] grid-cols-1 gap-8 lg:grid-cols-12 lg:gap-12 items-start">
          {/* Left Stage: Product Studio Gallery & Swatches */}
          <div className="lg:col-span-7 space-y-4">
            <div className="relative overflow-hidden rounded-[26px] border border-[#1d63b8]/65 bg-gradient-to-b from-[#071429] via-[#050c1a] to-[#04070e] shadow-[0_26px_70px_-24px_rgba(0,113,227,0.55)]">
              {/* Specular top rim */}
              <span
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-0 z-10 h-[1.5px] bg-gradient-to-r from-transparent via-[#7dd3fc]/85 to-transparent"
              />

              <div className="flex items-center justify-between gap-2 border-b border-white/[0.06] px-5 py-3.5 text-[12px]">
                <span className="font-medium text-[#00a8f3]">
                  {activeProduct.conditionTag}
                </span>
                <span className="font-mono text-[#94a3b8] tabular-nums">
                  SKU {activeProduct.sku}
                </span>
              </div>

              <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#060911]">
                <ResilientImage
                  src={activeProduct.photoSrc}
                  alt={activeProduct.name}
                  fallbackTitle={activeProduct.name}
                  darkSurface
                  className="h-full w-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-[#04070e]/90 to-transparent"
                />
              </div>

              {activeProduct.swatches.length > 0 && (
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] bg-[#050912]/90 px-5 py-3.5">
                  <div className="flex items-center gap-2.5">
                    <span className="text-[12px] text-[#94a3b8]">
                      Acabamento:
                    </span>
                    <span className="text-[13px] font-medium text-white">
                      {activeSwatch?.label ?? 'Padrão'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {activeProduct.swatches.map((swatch, idx) => {
                      const active = idx === selectedSwatchIdx;
                      return (
                        <button
                          key={swatch.id}
                          type="button"
                          onClick={() => {
                            if (
                              swatch.productId &&
                              swatch.productId !== activeProduct.id
                            ) {
                              onSelectProduct(swatch.productId);
                            } else {
                              setSelectedSwatchIdx(idx);
                            }
                          }}
                          aria-label={`Selecionar cor ${swatch.label}`}
                          style={{ backgroundColor: swatch.hex }}
                          className={`h-5 w-5 rounded-full border border-white/25 transition-transform ${
                            active
                              ? 'scale-110 ring-2 ring-[#00a8f3] ring-offset-2 ring-offset-[#050912]'
                              : 'opacity-75 hover:opacity-100'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right Panel: Title, Pricing, Quantity, Cart & WhatsApp Purchase */}
          <div className="lg:col-span-5 space-y-6">
            <div>
              <p className="text-[12.5px] font-semibold uppercase tracking-[0.12em] text-[#00a8f3]">
                {activeProduct.areaLabel} · {activeProduct.subfolder}
              </p>
              <h1 className="mt-2 font-display text-[30px] sm:text-[38px] lg:text-[42px] font-semibold leading-[1.08] tracking-[-0.03em] text-white">
                {activeProduct.name}
              </h1>
              <p className="mt-3 text-[13.5px] font-medium text-[#7dd3fc] tabular-nums">
                {activeProduct.stockStatus} · {activeProduct.stockCount}{' '}
                {activeProduct.stockCount === 1
                  ? 'unidade disponível'
                  : 'unidades disponíveis'}
              </p>
            </div>

            <div className="border-y border-white/[0.08] py-5 space-y-1.5 tabular-nums">
              <p className="font-display text-[28px] sm:text-[32px] font-semibold tracking-[-0.02em] text-white">
                {activeProduct.priceLabel}
              </p>
              {activeProduct.secondaryPriceLabel && (
                <p className="text-[14.5px] font-medium text-[#7dd3fc]">
                  {activeProduct.secondaryPriceLabel}
                </p>
              )}
              {installment12x > 0 && (
                <p className="text-[13px] text-[#94a3b8]">
                  Estimativa parcelada em até 12x de{' '}
                  {formatBRLDecimal(installment12x)} no cartão
                </p>
              )}
            </div>

            <p className="text-[15px] leading-[1.6] text-[#cbd5e1]">
              {activeProduct.description}
            </p>

            {/* Quantity & Action CTAs */}
            <div className="space-y-3 pt-1">
              <div className="flex items-center justify-between gap-4">
                <span className="text-[13px] font-medium text-[#94a3b8]">
                  Quantidade desejada
                </span>
                <div className="inline-flex items-center gap-3 rounded-full border border-white/15 bg-[#0b111c] px-3 py-1.5">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Diminuir quantidade"
                    className="flex h-6 w-6 items-center justify-center rounded-full text-[#cbd5e1] hover:bg-white/10"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="min-w-[20px] text-center text-[14px] font-semibold text-white tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(maxOrderQty, q + 1))
                    }
                    aria-label="Aumentar quantidade"
                    className="flex h-6 w-6 items-center justify-center rounded-full text-[#cbd5e1] hover:bg-white/10"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onAddToCart(activeProduct, quantity)}
                className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[#0071e3] px-6 py-3.5 text-[15px] font-semibold text-white shadow-[0_12px_30px_-8px_rgba(0,113,227,0.75)] transition-colors hover:bg-[#0077ed] active:scale-[0.99]"
              >
                <ShoppingCart className="h-4.5 w-4.5" aria-hidden="true" />
                Adicionar ao carrinho
              </button>

              <a
                href={directWhatsAppHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2.5 rounded-full border border-[#00a8f3]/55 bg-[#0071e3]/15 px-6 py-3.5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#0071e3]/25"
              >
                <WhatsAppIcon className="h-4.5 w-4.5 text-[#38bdf8]" />
                Comprar direto no WhatsApp
                <ExternalLink className="h-3.5 w-3.5 text-[#7dd3fc]" aria-hidden="true" />
              </a>

              <button
                type="button"
                onClick={handleBuyOnline}
                disabled={checkoutLoading || activeProduct.stockCount <= 0}
                title={
                  activeProduct.stockCount <= 0
                    ? 'Produto sem estoque no momento'
                    : undefined
                }
                className="flex w-full items-center justify-center gap-2.5 rounded-full border border-[#00a8f3]/60 bg-[#0071e3]/10 px-6 py-3.5 text-[14.5px] font-semibold text-white transition-colors hover:bg-[#0071e3]/25 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <CreditCard className="h-4.5 w-4.5 text-[#38bdf8]" aria-hidden="true" />
                {checkoutLoading
                  ? 'Gerando link de pagamento...'
                  : 'Comprar online com Pix ou cartão'}
              </button>
              {checkoutError && (
                <p className="text-center text-[12.5px] font-medium leading-relaxed text-red-400">
                  {checkoutError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[13px]">
                {activeProduct.configSize && (
                  <button
                    type="button"
                    onClick={() =>
                      onOpenConfigurator(
                        activeProduct.configSize,
                        activeProduct.configFinish ?? 'space-black'
                      )
                    }
                    className="font-medium text-[#00a8f3] hover:underline"
                  >
                    Simular variação de tela / hardware
                  </button>
                )}
                <a
                  href={ROUTE_PATHS.tradeIn}
                  onClick={(e) => {
                    if (isModifiedMouseEvent(e)) return;
                    e.preventDefault();
                    onOpenTradeIn();
                  }}
                  className="font-medium text-[#94a3b8] hover:text-white hover:underline"
                >
                  Usar meu notebook na troca
                </a>
              </div>
            </div>

            {/* Trust Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 border-t border-white/[0.08] pt-5 text-[13px] text-[#cbd5e1]">
              <div className="flex items-start gap-2.5">
                <ShieldCheck
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#00a8f3]"
                  aria-hidden="true"
                />
                <span>Equipamento testado com garantia técnica AUGE</span>
              </div>
              <div className="flex items-start gap-2.5">
                <MapPin
                  className="mt-0.5 h-4 w-4 shrink-0 text-[#00a8f3]"
                  aria-hidden="true"
                />
                <span>Retirada presencial e teste em Brasília / DF</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Specifications & AUGE Lab Curadoria */}
      <section className="border-t border-white/[0.08] bg-[#060a12] px-4 sm:px-6 py-12 sm:py-16">
        <div className="mx-auto grid max-w-[1320px] grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#00a8f3]">
              Ficha técnica e destaques
            </p>
            <h2 className="mt-1.5 font-display text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-white">
              Especificações de {activeProduct.name}
            </h2>

            <ul className="mt-6 divide-y divide-white/[0.08] rounded-2xl border border-white/[0.08] bg-[#0b111c]/80">
              {activeProduct.specs.map((spec) => (
                <li
                  key={spec}
                  className="flex items-start gap-3 px-5 py-4 text-[14.5px] leading-[1.5] text-[#e2e8f0]"
                >
                  <Check
                    className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#00a8f3]"
                    aria-hidden="true"
                  />
                  <span>{spec}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="lg:col-span-5">
            <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#00a8f3]">
              Padrão AUGE Notebooks
            </p>
            <h2 className="mt-1.5 font-display text-[24px] sm:text-[28px] font-semibold tracking-[-0.02em] text-white">
              Segurança antes de fechar
            </h2>

            <div className="mt-6 space-y-4 rounded-2xl border border-[#1d63b8]/45 bg-gradient-to-b from-[#08152b] to-[#050b16] p-6">
              <div className="flex items-start gap-3">
                <Sparkles
                  className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#38bdf8]"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-[14.5px] font-semibold text-white">
                    Curadoria transparente
                  </h3>
                  <p className="mt-1 text-[13.5px] leading-[1.5] text-[#94a3b8]">
                    Informamos ciclos de bateria, saúde de armazenamento e
                    estado estético antes da retirada ou envio.
                  </p>
                </div>
              </div>

              <div className="border-t border-white/[0.08] pt-4 flex items-start gap-3">
                <ShieldCheck
                  className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#38bdf8]"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-[14.5px] font-semibold text-white">
                    Condições no Pix e parcelado
                  </h3>
                  <p className="mt-1 text-[13.5px] leading-[1.5] text-[#94a3b8]">
                    Desconto à vista no Pix, opções de parcelamento no cartão e
                    tabela especial para compras em lote.
                  </p>
                </div>
              </div>

              <div className="border-t border-white/[0.08] pt-4 flex items-start gap-3">
                <MapPin
                  className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#38bdf8]"
                  aria-hidden="true"
                />
                <div>
                  <h3 className="text-[14.5px] font-semibold text-white">
                    Atendimento consultivo em Brasília
                  </h3>
                  <p className="mt-1 text-[13.5px] leading-[1.5] text-[#94a3b8]">
                    Ao comprar pelo WhatsApp, nossa equipe já recebe a foto, o
                    preço e o link exato deste anúncio para agilizar sua
                    reserva.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Related Products Shelf */}
      {relatedProducts.length > 0 && (
        <section className="border-t border-white/[0.08] bg-[#04060b] px-4 sm:px-6 py-12 sm:py-16">
          <div className="mx-auto max-w-[1320px]">
            <div className="mb-7 flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="text-[12px] font-semibold uppercase tracking-[0.12em] text-[#00a8f3]">
                  Continue explorando
                </p>
                <h2 className="mt-1 font-display text-[24px] sm:text-[30px] font-semibold tracking-[-0.025em] text-white">
                  Outros equipamentos em estoque
                </h2>
              </div>
              <a
                href={ROUTE_PATHS.store}
                onClick={(e) => {
                  if (isModifiedMouseEvent(e)) return;
                  e.preventDefault();
                  onNavigatePath(ROUTE_PATHS.store);
                }}
                className="inline-flex items-center gap-1 text-[14px] font-medium text-[#00a8f3] hover:underline"
              >
                Ver catálogo completo
                <ChevronRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {relatedProducts.map((item) => (
                <article
                  key={item.id}
                  className="group flex flex-col justify-between rounded-[22px] border border-[#2b323c] bg-[#0b1019] p-4 transition-all duration-200 hover:-translate-y-1 hover:border-[#0071e3]/70"
                >
                  <button
                    type="button"
                    onClick={() => onSelectProduct(item.id)}
                    className="text-left"
                  >
                    <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl bg-[#05080f]">
                      <ResilientImage
                        src={item.photoSrc}
                        alt={item.name}
                        fallbackTitle={item.name}
                        darkSurface
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
                      />
                    </div>
                    <p className="mt-3 text-[11.5px] font-medium text-[#00a8f3]">
                      {item.conditionTag}
                    </p>
                    <h3 className="mt-1 font-display text-[17px] font-semibold leading-[1.2] text-white group-hover:text-[#7dd3fc]">
                      {item.name}
                    </h3>
                    <p className="mt-1.5 text-[14px] font-semibold text-[#e2e8f0] tabular-nums">
                      {item.priceLabel}
                    </p>
                  </button>

                  <div className="mt-4 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onAddToCart(item, 1)}
                      className="flex-1 rounded-full bg-[#0071e3] py-2 text-[12.5px] font-semibold text-white transition-colors hover:bg-[#0077ed]"
                    >
                      Adicionar ao carrinho
                    </button>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(item.id)}
                      aria-label={`Ver ${item.name}`}
                      className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/15 text-[#cbd5e1] hover:border-[#00a8f3] hover:text-white"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </main>
  );
}
