import { useEffect, useState } from 'react';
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

  // ── Entrega (frete Melhor Envio) ──────────────────────────────────────────
  interface DeliveryForm {
    name: string;
    email: string;
    phone: string;
    document: string;
    postalCode: string;
    address: string;
    number: string;
    complement: string;
    district: string;
    city: string;
    state: string;
  }

  interface ShippingOption {
    service_id: number;
    service_name: string;
    company_name: string;
    price_cents: number;
    delivery_time: number;
    delivery_range_min?: number;
    delivery_range_max?: number;
  }

  const [deliveryMode, setDeliveryMode] = useState<'delivery' | 'pickup'>(
    'delivery'
  );
  const [delivery, setDelivery] = useState<DeliveryForm>({
    name: currentUser?.name ?? '',
    email: currentUser?.email ?? '',
    phone: '',
    document: '',
    postalCode: '',
    address: '',
    number: '',
    complement: '',
    district: '',
    city: '',
    state: '',
  });
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>(
    []
  );
  const [selectedServiceId, setSelectedServiceId] = useState<number | null>(
    null
  );
  const [quotePostalCode, setQuotePostalCode] = useState('');

  const selectedShipping =
    shippingOptions.find(
      (option) => option.service_id === selectedServiceId
    ) ?? null;
  const freightCents =
    deliveryMode === 'delivery' ? (selectedShipping?.price_cents ?? 0) : 0;

  const onlyDigits = (value: string) => value.replace(/\D/g, '');
  const formatCep = (value: string) => {
    const digits = onlyDigits(value).slice(0, 8);
    return digits.length > 5
      ? `${digits.slice(0, 5)}-${digits.slice(5)}`
      : digits;
  };
  const formatPhone = (value: string) => {
    const digits = onlyDigits(value).slice(0, 11);
    if (digits.length <= 2) return digits;
    if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
    if (digits.length <= 10)
      return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
  };
  const formatDocument = (value: string) => {
    const digits = onlyDigits(value).slice(0, 11);
    if (digits.length <= 3) return digits;
    if (digits.length <= 6)
      return `${digits.slice(0, 3)}.${digits.slice(3)}`;
    if (digits.length <= 9)
      return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6)}`;
    return `${digits.slice(0, 3)}.${digits.slice(3, 6)}.${digits.slice(6, 9)}-${digits.slice(9)}`;
  };

  // Preenche nome/e-mail quando o usuário entra na conta com o carrinho aberto.
  useEffect(() => {
    if (!currentUser) return;
    setDelivery((prev) => ({
      ...prev,
      name: prev.name.trim() ? prev.name : currentUser.name,
      email: prev.email.trim() ? prev.email : currentUser.email,
    }));
  }, [currentUser]);

  // A cotação vale para os itens e o CEP atuais; mudou um dos dois, recalcula.
  useEffect(() => {
    setShippingOptions([]);
    setSelectedServiceId(null);
    setQuotePostalCode('');
    setQuoteError(null);
  }, [items]);

  const updateDelivery = (field: keyof DeliveryForm, value: string) => {
    if (field === 'postalCode') {
      const digits = onlyDigits(value).slice(0, 8);
      if (digits !== quotePostalCode) {
        setShippingOptions([]);
        setSelectedServiceId(null);
        setQuotePostalCode('');
      }
    }
    setDelivery((prev) => ({ ...prev, [field]: value }));
  };

  async function fillAddressFromCep(cepDigits: string) {
    if (cepDigits.length !== 8) return;
    try {
      const res = await fetch(`https://viacep.com.br/ws/${cepDigits}/json/`);
      const data = (await res.json().catch(() => null)) as {
        erro?: boolean;
        logradouro?: string;
        bairro?: string;
        localidade?: string;
        uf?: string;
      } | null;
      if (!data || data.erro) return;
      setDelivery((prev) => ({
        ...prev,
        address: prev.address.trim() ? prev.address : (data.logradouro ?? ''),
        district: prev.district.trim() ? prev.district : (data.bairro ?? ''),
        city: prev.city.trim() ? prev.city : (data.localidade ?? ''),
        state: prev.state.trim() ? prev.state : (data.uf ?? ''),
      }));
    } catch {
      // Sem preenchimento automático: o cliente completa manualmente.
    }
  }

  async function fetchShippingQuote() {
    const cepDigits = onlyDigits(delivery.postalCode);
    if (cepDigits.length !== 8) {
      setQuoteError('Informe um CEP válido com 8 dígitos.');
      return;
    }
    await fillAddressFromCep(cepDigits);
    setQuoteLoading(true);
    setQuoteError(null);
    setShippingOptions([]);
    setSelectedServiceId(null);
    try {
      const res = await fetch('/api/checkout/shipping-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postal_code: cepDigits,
          items: items.map((item) => ({
            id: item.product.id,
            quantity: item.quantity,
          })),
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        options?: ShippingOption[];
        error?: string;
      } | null;
      if (!res.ok || !Array.isArray(data?.options)) {
        setQuoteError(
          data?.error || 'Não foi possível calcular o frete agora.'
        );
        return;
      }
      if (data.options.length === 0) {
        setQuoteError('Nenhuma opção de frete para este CEP.');
        return;
      }
      setShippingOptions(data.options);
      setQuotePostalCode(cepDigits);
    } catch {
      setQuoteError(
        'Não foi possível calcular o frete agora. Verifique sua conexão.'
      );
    } finally {
      setQuoteLoading(false);
    }
  }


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

    if (deliveryMode === 'pickup') {
      lines.push('*Entrega:* Retirada na loja');
    } else if (delivery.name.trim()) {
      const addressLine = [delivery.address, delivery.number, delivery.complement, delivery.district, `${delivery.city}/${delivery.state}`, `CEP ${formatCep(delivery.postalCode)}`]
        .filter((part) => part && part.trim())
        .join(', ');
      lines.push(`*Cliente:* ${delivery.name} (${delivery.email} · ${formatPhone(delivery.phone)})`);
      if (addressLine) lines.push(`*Entrega:* ${addressLine}`);
      if (selectedShipping) {
        lines.push(
          `*Frete:* ${selectedShipping.company_name} ${selectedShipping.service_name} — ${money(selectedShipping.price_cents)}`
        );
      }
    }

    if (pixTotal > 0) {
      if (couponApplied) lines.push(`*Cupom BEMVINDO5 −5%:* −${money(pixDiscount)} no Pix | −${money(cardDiscount)} no cartão (sujeito à confirmação de primeira compra)`);
      lines.push(`*Total no Pix:* ${money(pixTotal - pixDiscount + freightCents)}`, `*Total no cartão:* ${money(cardTotal - cardDiscount + freightCents)} (até 18x com juros)`);
    }

    return buildWhatsAppLink(lines.join('\n'));
  };

  const handlePayOnline = async () => {
    if (checkoutLoading) return;
    setCheckoutError(null);

    // Entrega: endereço completo + frete escolhido antes do pagamento.
    let customer: Record<string, string> | undefined;
    let shipping: Record<string, unknown> | undefined;
    if (deliveryMode === 'delivery') {
      const cepDigits = onlyDigits(delivery.postalCode);
      if (delivery.name.trim().length < 3) {
        setCheckoutError('Informe seu nome completo para a entrega.');
        return;
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(delivery.email.trim())) {
        setCheckoutError('Informe um e-mail válido para a entrega.');
        return;
      }
      if (onlyDigits(delivery.phone).length < 10) {
        setCheckoutError('Informe um telefone com DDD para a entrega.');
        return;
      }
      if (
        onlyDigits(delivery.document) &&
        onlyDigits(delivery.document).length !== 11
      ) {
        setCheckoutError('CPF inválido.');
        return;
      }
      if (cepDigits.length !== 8) {
        setCheckoutError('Informe um CEP válido com 8 dígitos.');
        return;
      }
      if (
        !delivery.address.trim() ||
        !delivery.number.trim() ||
        !delivery.district.trim() ||
        !delivery.city.trim() ||
        delivery.state.trim().length !== 2
      ) {
        setCheckoutError(
          'Complete o endereço de entrega (rua, número, bairro, cidade e UF).'
        );
        return;
      }
      if (!selectedShipping || quotePostalCode !== cepDigits) {
        setCheckoutError('Calcule o frete e escolha uma opção de entrega.');
        return;
      }
      customer = {
        name: delivery.name.trim(),
        email: delivery.email.trim(),
        phone: onlyDigits(delivery.phone),
        document: onlyDigits(delivery.document),
        postal_code: cepDigits,
        address: delivery.address.trim(),
        number: delivery.number.trim(),
        complement: delivery.complement.trim(),
        district: delivery.district.trim(),
        city: delivery.city.trim(),
        state_abbr: delivery.state.trim().toUpperCase(),
      };
      shipping = {
        mode: 'delivery',
        service_id: selectedShipping.service_id,
        service_name: selectedShipping.service_name,
        company_name: selectedShipping.company_name,
        price_cents: selectedShipping.price_cents,
        delivery_days: selectedShipping.delivery_time,
      };
    } else {
      shipping = { mode: 'pickup' };
    }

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
          customer,
          shipping,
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

              {/* Entrega — endereço + frete (Melhor Envio) */}
              <div className="rounded-2xl border border-[#2b323c] bg-[#11151b] p-4">
                <h3 className="font-display text-[15.5px] font-semibold text-white">
                  Entrega
                </h3>
                <div className="mt-3 grid grid-cols-2 gap-2" role="radiogroup" aria-label="Modo de entrega">
                  <button
                    type="button"
                    role="radio"
                    aria-checked={deliveryMode === 'delivery'}
                    onClick={() => setDeliveryMode('delivery')}
                    className={`rounded-full px-3 py-2.5 text-[13px] font-semibold transition-colors ${deliveryMode === 'delivery' ? 'bg-[#0071e3] text-white' : 'border border-[#2b323c] bg-[#05070b] text-[#cbd5e1] hover:border-white/30'}`}
                  >
                    Entrega (frete)
                  </button>
                  <button
                    type="button"
                    role="radio"
                    aria-checked={deliveryMode === 'pickup'}
                    onClick={() => setDeliveryMode('pickup')}
                    className={`rounded-full px-3 py-2.5 text-[13px] font-semibold transition-colors ${deliveryMode === 'pickup' ? 'bg-[#0071e3] text-white' : 'border border-[#2b323c] bg-[#05070b] text-[#cbd5e1] hover:border-white/30'}`}
                  >
                    Retirada na loja
                  </button>
                </div>

                {deliveryMode === 'pickup' ? (
                  <p className="mt-3 text-[12.5px] leading-relaxed text-[#94a3b8]">
                    Retire na loja, sem frete: QSC 01, Lote 01, Loja 03 —
                    Taguatinga Sul, Brasília/DF.
                  </p>
                ) : (
                  <div className="mt-4 space-y-3">
                    <div>
                      <label htmlFor="delivery-name" className="mb-1 block text-[12px] font-medium text-[#94a3b8]">Nome completo</label>
                      <input id="delivery-name" value={delivery.name} autoComplete="name"
                        className="w-full rounded-xl border border-[#2b323c] bg-[#05070b] px-3 py-2.5 text-[13.5px] text-white placeholder:text-[#6e7681] focus:border-[#00a8f3] focus:outline-none"
                        placeholder="Quem vai receber" maxLength={120}
                        onChange={(e) => updateDelivery('name', e.target.value)} />
                    </div>
                    <div>
                      <label htmlFor="delivery-email" className="mb-1 block text-[12px] font-medium text-[#94a3b8]">E-mail</label>
                      <input id="delivery-email" value={delivery.email} autoComplete="email" inputMode="email"
                        className="w-full rounded-xl border border-[#2b323c] bg-[#05070b] px-3 py-2.5 text-[13.5px] text-white placeholder:text-[#6e7681] focus:border-[#00a8f3] focus:outline-none"
                        placeholder="voce@email.com" maxLength={120}
                        onChange={(e) => updateDelivery('email', e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label htmlFor="delivery-phone" className="mb-1 block text-[12px] font-medium text-[#94a3b8]">Telefone (DDD)</label>
                        <input id="delivery-phone" value={formatPhone(delivery.phone)} autoComplete="tel" inputMode="tel"
                          className="w-full rounded-xl border border-[#2b323c] bg-[#05070b] px-3 py-2.5 text-[13.5px] text-white placeholder:text-[#6e7681] focus:border-[#00a8f3] focus:outline-none"
                          placeholder="(61) 99999-9999"
                          onChange={(e) => updateDelivery('phone', e.target.value)} />
                      </div>
                      <div>
                        <label htmlFor="delivery-document" className="mb-1 block text-[12px] font-medium text-[#94a3b8]">CPF</label>
                        <input id="delivery-document" value={formatDocument(delivery.document)} inputMode="numeric"
                          className="w-full rounded-xl border border-[#2b323c] bg-[#05070b] px-3 py-2.5 text-[13.5px] text-white placeholder:text-[#6e7681] focus:border-[#00a8f3] focus:outline-none"
                          placeholder="000.000.000-00"
                          onChange={(e) => updateDelivery('document', e.target.value)} />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="delivery-cep" className="mb-1 block text-[12px] font-medium text-[#94a3b8]">CEP de entrega</label>
                      <div className="flex gap-2">
                        <input id="delivery-cep" value={formatCep(delivery.postalCode)} inputMode="numeric" autoComplete="postal-code"
                          className="min-w-0 flex-1 rounded-xl border border-[#2b323c] bg-[#05070b] px-3 py-2.5 text-[13.5px] text-white placeholder:text-[#6e7681] focus:border-[#00a8f3] focus:outline-none"
                          placeholder="00000-000"
                          onChange={(e) => updateDelivery('postalCode', e.target.value)}
                          onBlur={() => void fillAddressFromCep(onlyDigits(delivery.postalCode))} />
                        <button
                          type="button"
                          onClick={() => void fetchShippingQuote()}
                          disabled={quoteLoading || onlyDigits(delivery.postalCode).length !== 8}
                          className="shrink-0 rounded-full border border-[#00a8f3]/60 bg-[#0071e3]/15 px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#0071e3]/30 disabled:opacity-60"
                        >
                          {quoteLoading ? 'Calculando...' : 'Calcular frete'}
                        </button>
                      </div>
                      <p className="mt-1.5 text-[11.5px] text-[#86868b]">
                        O endereço é preenchido automaticamente pelo CEP, quando disponível.
                      </p>
                    </div>
                    {quoteError && (
                      <p className="text-[12.5px] font-medium leading-relaxed text-red-400" role="status">
                        {quoteError}
                      </p>
                    )}
                    {shippingOptions.length > 0 && (
                      <div className="space-y-2" role="radiogroup" aria-label="Opções de frete">
                        {shippingOptions.map((option) => {
                          const active = option.service_id === selectedServiceId;
                          const range =
                            option.delivery_range_min && option.delivery_range_max
                              ? `${option.delivery_range_min} a ${option.delivery_range_max} dias úteis`
                              : `${option.delivery_time} dias úteis`;
                          return (
                            <button
                              key={option.service_id}
                              type="button"
                              role="radio"
                              aria-checked={active}
                              onClick={() => setSelectedServiceId(option.service_id)}
                              className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors ${active ? 'border-[#00a8f3] bg-[#0071e3]/15' : 'border-[#2b323c] bg-[#05070b] hover:border-white/30'}`}
                            >
                              <span>
                                <span className="block text-[13.5px] font-semibold text-white">
                                  {option.company_name} {option.service_name}
                                </span>
                                <span className="block text-[12px] text-[#94a3b8]">
                                  Entrega em até {range}
                                </span>
                              </span>
                              <span className="shrink-0 text-[14px] font-semibold text-white tabular-nums">
                                {money(option.price_cents)}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                    <div>
                      <label htmlFor="delivery-address" className="mb-1 block text-[12px] font-medium text-[#94a3b8]">Rua / Avenida</label>
                      <input id="delivery-address" value={delivery.address} autoComplete="street-address"
                        className="w-full rounded-xl border border-[#2b323c] bg-[#05070b] px-3 py-2.5 text-[13.5px] text-white placeholder:text-[#6e7681] focus:border-[#00a8f3] focus:outline-none"
                        placeholder="Rua, avenida..." maxLength={160}
                        onChange={(e) => updateDelivery('address', e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      <div>
                        <label htmlFor="delivery-number" className="mb-1 block text-[12px] font-medium text-[#94a3b8]">Número</label>
                        <input id="delivery-number" value={delivery.number}
                          className="w-full rounded-xl border border-[#2b323c] bg-[#05070b] px-3 py-2.5 text-[13.5px] text-white placeholder:text-[#6e7681] focus:border-[#00a8f3] focus:outline-none"
                          placeholder="123" maxLength={20}
                          onChange={(e) => updateDelivery('number', e.target.value)} />
                      </div>
                      <div>
                        <label htmlFor="delivery-complement" className="mb-1 block text-[12px] font-medium text-[#94a3b8]">Complemento</label>
                        <input id="delivery-complement" value={delivery.complement}
                          className="w-full rounded-xl border border-[#2b323c] bg-[#05070b] px-3 py-2.5 text-[13.5px] text-white placeholder:text-[#6e7681] focus:border-[#00a8f3] focus:outline-none"
                          placeholder="Apto, sala..." maxLength={80}
                          onChange={(e) => updateDelivery('complement', e.target.value)} />
                      </div>
                    </div>
                    <div>
                      <label htmlFor="delivery-district" className="mb-1 block text-[12px] font-medium text-[#94a3b8]">Bairro</label>
                      <input id="delivery-district" value={delivery.district}
                        className="w-full rounded-xl border border-[#2b323c] bg-[#05070b] px-3 py-2.5 text-[13.5px] text-white placeholder:text-[#6e7681] focus:border-[#00a8f3] focus:outline-none"
                        placeholder="Bairro" maxLength={120}
                        onChange={(e) => updateDelivery('district', e.target.value)} />
                    </div>
                    <div className="grid grid-cols-[1fr_84px] gap-2">
                      <div>
                        <label htmlFor="delivery-city" className="mb-1 block text-[12px] font-medium text-[#94a3b8]">Cidade</label>
                        <input id="delivery-city" value={delivery.city}
                          className="w-full rounded-xl border border-[#2b323c] bg-[#05070b] px-3 py-2.5 text-[13.5px] text-white placeholder:text-[#6e7681] focus:border-[#00a8f3] focus:outline-none"
                          placeholder="Cidade" maxLength={120}
                          onChange={(e) => updateDelivery('city', e.target.value)} />
                      </div>
                      <div>
                        <label htmlFor="delivery-state" className="mb-1 block text-[12px] font-medium text-[#94a3b8]">UF</label>
                        <input id="delivery-state" value={delivery.state.toUpperCase()} maxLength={2}
                          className="w-full rounded-xl border border-[#2b323c] bg-[#05070b] px-3 py-2.5 text-[13.5px] uppercase text-white placeholder:text-[#6e7681] focus:border-[#00a8f3] focus:outline-none"
                          placeholder="DF"
                          onChange={(e) => updateDelivery('state', e.target.value.toUpperCase())} />
                      </div>
                    </div>
                    <p className="text-[11.5px] leading-relaxed text-[#86868b]">
                      O CPF é usado só para a etiqueta dos Correios. O frete é calculado pelos Correios e transportadoras parceiras do Melhor Envio.
                    </p>
                  </div>
                )}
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
            {deliveryMode === 'delivery' && selectedShipping && (
              <>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[13px] text-[#94a3b8]">
                    Frete — {selectedShipping.company_name} {selectedShipping.service_name} (até {selectedShipping.delivery_time} dias úteis)
                  </span>
                  <span className="shrink-0 text-[14px] font-semibold text-white tabular-nums">
                    {money(selectedShipping.price_cents)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between gap-3">
                  <span className="text-[13.5px] text-[#94a3b8]">
                    Total com entrega
                  </span>
                  <span className="font-display text-[18px] font-semibold text-white tabular-nums">
                    {`Pix ${money(pixTotal - pixDiscount + Math.round(freightCents * 85 / 100))} · Cartão ${money(cardTotal - cardDiscount + freightCents)}`}
                  </span>
                </div>
                <p className="text-[11.5px] leading-relaxed text-[#86868b]">
                  No Pix, o desconto de 15% vale para o pedido todo, incluindo o frete.
                </p>
              </>
            )}
            {deliveryMode === 'pickup' && (
              <p className="text-[12.5px] text-[#94a3b8]">
                Retirada na loja — sem frete.
              </p>
            )}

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
