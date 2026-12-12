import { useState } from 'react';
import { money, paymentPrices, paymentSummary } from '../data/paymentPricing';
import { ExternalLink, Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import {
  buildWhatsAppLink,
} from '../data/storeCatalog';
import type { AuthUser, StoreProduct } from '../types/catalog';
import { ResilientImage } from './ResilientImage';
import { WhatsAppIcon } from './WhatsAppIcon';

export interface CartItem {
  product: StoreProduct;
  quantity: number;
}

export function buildProductShareUrl(productId: string): string {
  if (typeof window === 'undefined') {
    return `/?produto=${encodeURIComponent(productId)}`;
  }
  return `${window.location.origin}/?produto=${encodeURIComponent(productId)}`;
}

export function resolveAbsoluteImageUrl(photoSrc: string): string {
  if (/^https?:\/\//i.test(photoSrc)) return photoSrc;
  if (typeof window === 'undefined') return photoSrc;
  const normalized = photoSrc.startsWith('/') ? photoSrc : `/${photoSrc}`;
  return `${window.location.origin}${normalized}`;
}

export function buildDirectProductWhatsAppLink(
  product: StoreProduct,
  quantity = 1,
  currentUser?: AuthUser | null
): string {
  const productUrl = buildProductShareUrl(product.listingId ?? product.id);
  const imageUrl = resolveAbsoluteImageUrl(product.photoSrc);

  const lines = [
    'Olá, equipe *AUGE Notebooks*! Gostaria de comprar o seguinte equipamento:',
    '',
    currentUser ? `*Cliente:* ${currentUser.name} (${currentUser.email})` : null,
    `*Produto:* ${product.name}`,
    `*SKU:* ${product.sku}`,
    `*Condição:* ${product.conditionTag}`,
    `*Quantidade:* ${quantity}`,
    `*Pagamento:* ${paymentSummary(product.fullPrice, quantity)}`,
    `*Link do produto:* ${productUrl}`,
    `*Imagem do produto:* ${imageUrl}`,
  ].filter(Boolean);

  return buildWhatsAppLink(lines.join('\n'));
}

interface CartDrawerProps {
  authToken: string | null;
  isOpen: boolean;
  onClose: () => void;
  items: CartItem[];
  currentUser: AuthUser | null;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  onClearCart: () => void;
  onOpenAuth: () => void;
}

export function CartDrawer({
  authToken,
  isOpen,
  onClose,
  items,
  currentUser,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
  onOpenAuth,
}: CartDrawerProps) {
  const [couponCode, setCouponCode] = useState('');
  const [couponMessage, setCouponMessage] = useState('');
  const [validatedToken, setValidatedToken] = useState<string | null>(null);
  const [couponBusy, setCouponBusy] = useState(false);

  async function applyCoupon() {
    setValidatedToken(null);
    if (!authToken || currentUser?.role !== 'customer') {
      setCouponMessage('Entre ou cadastre-se para usar o cupom.');
      if (!currentUser) onOpenAuth();
      return;
    }
    setCouponBusy(true);
    try {
      const response = await fetch('/api/coupons/welcome/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${authToken}` },
        body: JSON.stringify({ code: couponCode }),
      });
      const result = await response.json();
      if (!response.ok || !result.eligible) throw new Error(result.error || 'Cupom indisponível.');
      setValidatedToken(authToken);
      setCouponMessage('Cupom aplicado. A primeira compra será conferida pelo WhatsApp.');
    } catch (error) {
      setCouponMessage(error instanceof Error ? error.message : 'Cupom indisponível.');
    } finally {
      setCouponBusy(false);
    }
  }

  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);


  if (!isOpen) return null;

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const pixTotal = items.reduce((sum, item) => sum + paymentPrices(item.product.fullPrice).pix * item.quantity, 0);
  const cardTotal = items.reduce((sum, item) => sum + paymentPrices(item.product.fullPrice).card * item.quantity, 0);

  const couponApplied = Boolean(authToken && validatedToken === authToken && currentUser?.role === 'customer');
  const pixDiscount = couponApplied ? Math.round(pixTotal * 5 / 100) : 0;
  const cardDiscount = couponApplied ? Math.round(cardTotal * 5 / 100) : 0;

  const buildCartWhatsAppHref = () => {
    const lines: string[] = [
      'Olá, equipe *AUGE Notebooks*! Gostaria de finalizar a compra dos itens do meu carrinho:',
      '',
    ];

    if (currentUser) {
      lines.push(`*Cliente:* ${currentUser.name} (${currentUser.email})`);
      lines.push('');
    }

    items.forEach((item, idx) => {
      const productUrl = buildProductShareUrl(item.product.listingId ?? item.product.id);
      const imageUrl = resolveAbsoluteImageUrl(item.product.photoSrc);
      lines.push(
        `${idx + 1}. *${item.product.name}* (SKU: ${item.product.sku})`,
        `   • Qtd: ${item.quantity} | ${item.product.conditionTag}`,
        `   • Preço: ${paymentSummary(item.product.fullPrice, item.quantity)}`,
        `   • Link do produto: ${productUrl}`,
        `   • Imagem: ${imageUrl}`,
        ''
      );
    });

    if (pixTotal > 0) {
      if (couponApplied) lines.push(`*Cupom BEMVINDO5 −5%:* −${money(pixDiscount)} no Pix | −${money(cardDiscount)} no cartão (sujeito à confirmação de primeira compra)`);
      lines.push(`*Total no Pix:* ${money(pixTotal - pixDiscount)}`, `*Total no cartão:* ${money(cardTotal - cardDiscount)} (até 18x com juros)`);
    }

    return buildWhatsAppLink(lines.join('\n'));
  };

  const handlePayOnline = async () => {
    if (checkoutLoading) return;
    setCheckoutError(null);
    setCheckoutLoading(true);
    try {
      const res = await fetch('/api/checkout/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: items.map((item) => ({
            id: item.product.id,
            quantity: item.quantity,
          })),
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


  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Carrinho de compras AUGE Notebooks"
    >
      <div
        className="flex h-full w-full max-w-lg flex-col border-l border-[#2b323c] bg-[#0a0f18] text-[#f5f5f7] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#0071e3]/15 text-[#00a8f3]">
              <ShoppingCart className="h-4 w-4" aria-hidden="true" />
            </div>
            <div>
              <h2 className="font-display text-[18px] font-semibold text-white">
                Carrinho ({totalItems})
              </h2>
              <p className="text-[12px] text-[#86868b]">
                {currentUser
                  ? `Conectado como ${currentUser.name}`
                  : 'Compra direta com a equipe AUGE'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar carrinho"
            className="flex h-9 w-9 items-center justify-center rounded-full border border-white/10 bg-white/[0.05] text-[#cbd5e1] transition-colors hover:bg-white/[0.12] hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5">
          {items.length === 0 ? (
            <div className="py-16 text-center">
              <ShoppingCart
                className="mx-auto h-10 w-10 text-[#6e7681]"
                aria-hidden="true"
              />
              <p className="mt-4 font-display text-[18px] font-semibold text-white">
                Seu carrinho está vazio.
              </p>
              <p className="mt-1.5 text-[13.5px] text-[#86868b]">
                Escolha qualquer equipamento do catálogo para enviar seu pedido
                completo pelo WhatsApp.
              </p>
              {!currentUser && (
                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenAuth();
                  }}
                  className="mt-5 rounded-full border border-[#0071e3]/70 bg-[#0071e3]/15 px-5 py-2.5 text-[13px] font-semibold text-white hover:bg-[#0071e3]/30"
                >
                  Entrar ou criar conta
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-4">
              {items.map(({ product, quantity }) => (
                <div
                  key={product.id}
                  className="rounded-2xl border border-[#2b323c] bg-[#11151b] p-4"
                >
                  <div className="flex items-start gap-3.5">
                    <ResilientImage
                      src={product.photoSrc}
                      alt={product.name}
                      fallbackTitle={product.name}
                      darkSurface
                      className="h-16 w-20 shrink-0 rounded-xl object-cover bg-[#05070b]"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-[11px] font-medium text-[#00a8f3]">
                            {product.conditionTag}
                          </p>
                          <h3 className="truncate font-display text-[15.5px] font-semibold text-white">
                            {product.name}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(product.id)}
                          aria-label={`Remover ${product.name}`}
                          className="text-[#86868b] transition-colors hover:text-red-400"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>

                      <p className="mt-1 text-[13px] font-medium text-[#cbd5e1] tabular-nums">
                        {paymentSummary(product.fullPrice)}
                      </p>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-[#05070b] px-2 py-1">
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, -1)}
                            aria-label="Diminuir quantidade"
                            className="flex h-6 w-6 items-center justify-center rounded-full text-[#cbd5e1] hover:bg-white/10"
                          >
                            <Minus className="h-3 w-3" />
                          </button>
                          <span className="min-w-[18px] text-center text-[12.5px] font-semibold tabular-nums">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => onUpdateQty(product.id, 1)}
                            aria-label="Aumentar quantidade"
                            className="flex h-6 w-6 items-center justify-center rounded-full text-[#cbd5e1] hover:bg-white/10"
                          >
                            <Plus className="h-3 w-3" />
                          </button>
                        </div>

                        {product.fullPrice > 0 && (
                          <span className="text-[14px] font-semibold text-white tabular-nums">
                            {money(paymentPrices(product.fullPrice).pix * quantity)}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))}

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={onClearCart}
                  className="text-[12px] font-medium text-[#86868b] hover:text-white"
                >
                  Limpar carrinho
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Bottom Purchase CTA -> Direct to AUGE WhatsApp */}
        {items.length > 0 && (
          <div className="border-t border-white/[0.08] bg-[#070b12] px-6 py-5 space-y-3">
            <div className="flex items-baseline justify-between">
              <span className="text-[13.5px] text-[#94a3b8]">
                Totais do pedido
              </span>
              <span className="font-display text-[22px] font-semibold text-white tabular-nums">
                {pixTotal > 0 ? `Pix ${money(pixTotal - pixDiscount)} · Cartão ${money(cardTotal - cardDiscount)}` : 'Sob consulta'}
              </span>
            </div>

            <form onSubmit={(event) => { event.preventDefault(); void applyCoupon(); }}>
              <label htmlFor="welcome-coupon" className="block text-sm">Cupom de desconto</label>
              <div className="flex gap-2">
                <input id="welcome-coupon" value={couponCode} maxLength={32}
                  className="min-w-0 flex-1 rounded border border-[#64748b] bg-transparent px-2 py-1"
                  onChange={(event) => { setCouponCode(event.target.value); setValidatedToken(null); setCouponMessage(''); }} />
                <button type="submit" disabled={couponBusy || !couponCode.trim()}>Aplicar</button>
              </div>
              <p role="status" className="text-sm">{couponMessage}</p>
              {couponApplied && <p className="text-sm">Cupom BEMVINDO5 −5% · −{money(pixDiscount)} no Pix · −{money(cardDiscount)} no cartão</p>}
            </form>

            {!currentUser ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenAuth();
                }}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0071e3] py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#0077ed]"
              >
                Entrar ou cadastrar para comprar
              </button>
            ) : (
              <a
                href={buildCartWhatsAppHref()}
                target="_blank"
                rel="noopener noreferrer"
                className="flex w-full items-center justify-center gap-2.5 rounded-full bg-[#0071e3] py-3 text-[14px] font-semibold text-white shadow-[0_10px_28px_-6px_rgba(0,113,227,0.7)] transition-colors hover:bg-[#0077ed]"
              >
                <WhatsAppIcon className="h-4.5 w-4.5" />
                Comprar pelo WhatsApp
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}

            <button
              type="button"
              onClick={handlePayOnline}
              disabled={checkoutLoading || couponApplied}
              className="flex w-full items-center justify-center gap-2 rounded-full border border-[#00a8f3]/60 bg-[#0071e3]/10 py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#0071e3]/25 disabled:opacity-60"
            >
              {checkoutLoading
                ? 'Gerando link de pagamento...'
                : 'Pagar online pelo site'}
            </button>
            <p className="text-center text-[12px] leading-relaxed text-[#86868b]">
              Pix com 15% de desconto ou cartão em até 12x. Confira o total antes de pagar.
            </p>
            {checkoutError && (
              <p className="text-center text-[12.5px] font-medium leading-relaxed text-red-400">
                {checkoutError}
              </p>
            )}
            {couponApplied && <p className="text-center text-xs">Finalize pelo WhatsApp para usar o BEMVINDO5.</p>}
          </div>
        )}
      </div>
    </div>
  );
}
