import { PaymentPrice } from './PaymentPrice';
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
  Truck,
} from 'lucide-react';
import { money, paymentPrices } from '../data/paymentPricing';
import { buildWhatsAppLink, formatBRLDecimal } from '../data/storeCatalog';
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


// ── Personalize seu pedido (upgrade estilo Dell) ─────────────────────────
// Grupos de componente com opção de fábrica (incluída) e opção de upgrade.
// Preço da peça na internet + 15% (regra do Paulo). Vivobook 15 M1502YA:
// 8 GB DDR4 soldado + 1 slot SO-DIMM (máx. 16 GB) e 1 slot M.2 2280
// PCIe 3.0 (upgrade de SSD é troca). Valores conferidos em 14/12/2026:
// memória 16 GB DDR4 3200 R$ 801,42 e SSD NVMe 1 TB R$ 1.011,99, +15%.
interface UpgradeChoice {
  id: string;
  label: string;
  detail: string;
  priceCents: number;
}

interface UpgradeGroup {
  id: string;
  question: string;
  summaryLabel: string;
  choices: UpgradeChoice[];
}

const UPGRADE_GROUPS: Record<string, UpgradeGroup[]> = {
  // Vivobook Go E1504FA: memória LPDDR5 soldada (sem upgrade);
  // 1 slot M.2 2280 PCIe 3.0 com SSD 256 GB (troca). SSD 1 TB +15%.
  'asus-vivobook-go-15-e1504fa': [
    {
      id: 'armazenamento',
      question: 'Qual tamanho de armazenamento é ideal para você?',
      summaryLabel: 'Armazenamento',
      choices: [
        { id: 'ssd-256gb', label: 'SSD M.2 NVMe de 256 GB', detail: 'Configuração de fábrica', priceCents: 0 },
        { id: 'ssd-1tb', label: 'SSD M.2 NVMe de 1 TB', detail: 'Troca do SSD, instalado e testado na loja', priceCents: 116379 },
      ],
    },
  ],
  // Vivobook 15 X1504MA: 1 slot SO-DIMM DDR5 (máx. 32 GB), unidade 8 GB;
  // 1 slot M.2 2280 PCIe 4.0 com SSD 512 GB (troca). Peças +15%.
  'asus-vivobook-15-x1504ma': [
    {
      id: 'memoria',
      question: 'Qual tamanho de memória é ideal para você?',
      summaryLabel: 'Memória',
      choices: [
        { id: 'ram-8gb', label: '8 GB DDR5', detail: 'Configuração de fábrica', priceCents: 0 },
        { id: 'ram-16gb', label: '16 GB DDR5', detail: 'Upgrade instalado e testado na loja', priceCents: 260935 },
      ],
    },
    {
      id: 'armazenamento',
      question: 'Qual tamanho de armazenamento é ideal para você?',
      summaryLabel: 'Armazenamento',
      choices: [
        { id: 'ssd-512gb', label: 'SSD M.2 NVMe de 512 GB', detail: 'Configuração de fábrica', priceCents: 0 },
        { id: 'ssd-1tb', label: 'SSD M.2 NVMe de 1 TB', detail: 'Troca do SSD, instalado e testado na loja', priceCents: 116379 },
      ],
    },
  ],
  'asus-vivobook-15': [
    {
      id: 'memoria',
      question: 'Qual tamanho de memória é ideal para você?',
      summaryLabel: 'Memória',
      choices: [
        {
          id: 'ram-8gb',
          label: '8 GB DDR4, 3200 MT/s',
          detail: 'Configuração de fábrica',
          priceCents: 0,
        },
        {
          id: 'ram-16gb',
          label: '16 GB DDR4, 3200 MT/s',
          detail: 'Upgrade instalado e testado na loja',
          priceCents: 92163,
        },
      ],
    },
    {
      id: 'armazenamento',
      question: 'Qual tamanho de armazenamento é ideal para você?',
      summaryLabel: 'Armazenamento',
      choices: [
        {
          id: 'ssd-512gb',
          label: 'SSD M.2 NVMe de 512 GB',
          detail: 'Configuração de fábrica',
          priceCents: 0,
        },
        {
          id: 'ssd-1tb',
          label: 'SSD M.2 NVMe de 1 TB',
          detail: 'Troca do SSD, instalado e testado na loja',
          priceCents: 116379,
        },
      ],
    },
  ],
  // Latitude 3410: 2 slots SO-DIMM DDR4 2667 (máx. 32 GB), unidade com
  // 8 GB; 1 slot M.2 2230/2280 com SSD de 512 GB (troca). Peças +15%:
  // memória 16 GB DDR4 R$ 801,42; 32 GB = 2x 16 GB; SSD 1 TB R$ 1.011,99.
  'dell-latitude-3410': [
    {
      id: 'memoria',
      question: 'Qual tamanho de memória é ideal para você?',
      summaryLabel: 'Memória',
      choices: [
        {
          id: 'ram-8gb',
          label: '8 GB DDR4, 2667 MT/s',
          detail: 'Configuração atual da unidade',
          priceCents: 0,
        },
        {
          id: 'ram-16gb',
          label: '16 GB DDR4, 2667 MT/s',
          detail: 'Upgrade instalado e testado na loja',
          priceCents: 92163,
        },
        {
          id: 'ram-32gb',
          label: '32 GB DDR4, 2667 MT/s (máximo do modelo)',
          detail: 'Upgrade instalado e testado na loja',
          priceCents: 184327,
        },
      ],
    },
    {
      id: 'armazenamento',
      question: 'Qual tamanho de armazenamento é ideal para você?',
      summaryLabel: 'Armazenamento',
      choices: [
        {
          id: 'ssd-512gb',
          label: 'SSD M.2 NVMe de 512 GB',
          detail: 'Configuração atual da unidade',
          priceCents: 0,
        },
        {
          id: 'ssd-1tb',
          label: 'SSD M.2 NVMe de 1 TB',
          detail: 'Troca do SSD, instalado e testado na loja',
          priceCents: 116379,
        },
      ],
    },
  ],
  // Dell Pro 14 PC14250: 2 slots SO-DIMM DDR5 5200 (máx. 64 GB), unidade
  // com 16 GB (1x 16 GB); 1 slot M.2 2230 com SSD de 512 GB (troca, 2280
  // não cabe). Peças +15%: memória 16 GB DDR5 R$ 2.269,00 e SSD 2230
  // 1 TB R$ 1.459,90, conferidos em 14/12/2026.
  'dell-pro-14-pc14250': [
    {
      id: 'memoria',
      question: 'Qual tamanho de memória é ideal para você?',
      summaryLabel: 'Memória',
      choices: [
        {
          id: 'ram-16gb',
          label: '16 GB DDR5, 5200 MT/s',
          detail: 'Configuração atual da unidade',
          priceCents: 0,
        },
        {
          id: 'ram-32gb',
          label: '32 GB DDR5, 5200 MT/s',
          detail: 'Upgrade instalado e testado na loja',
          priceCents: 260935,
        },
      ],
    },
    {
      id: 'armazenamento',
      question: 'Qual tamanho de armazenamento é ideal para você?',
      summaryLabel: 'Armazenamento',
      choices: [
        {
          id: 'ssd-512gb',
          label: 'SSD M.2 NVMe de 512 GB',
          detail: 'Configuração atual da unidade',
          priceCents: 0,
        },
        {
          id: 'ssd-1tb',
          label: 'SSD M.2 NVMe de 1 TB',
          detail: 'Troca do SSD, instalado e testado na loja',
          priceCents: 167889,
        },
      ],
    },
  ],
  // Galaxy Book4 360: memória LPDDR5 soldada (sem upgrade); segundo slot
  // M.2 vazio, então o SSD de 1 TB entra como segundo disco. Peça +15%:
  // SSD NVMe 1 TB R$ 1.011,99.
  'samsung-galaxy-book4-360': [
    {
      id: 'armazenamento',
      question: 'Qual tamanho de armazenamento é ideal para você?',
      summaryLabel: 'Armazenamento',
      choices: [
        {
          id: 'ssd-512gb',
          label: 'SSD M.2 NVMe de 512 GB',
          detail: 'Configuração atual da unidade',
          priceCents: 0,
        },
        {
          id: 'ssd-512gb-1tb',
          label: '512 GB + SSD de 1 TB (segundo disco)',
          detail: 'SSD adicional instalado e testado na loja',
          priceCents: 116379,
        },
      ],
    },
  ],
};

interface ProductPresentationViewProps {
  activeProduct: StoreProduct;
  allProducts: StoreProduct[];
  currentUser: AuthUser | null;
  onNavigatePath: (path: string) => void;
  onSelectProduct: (productId: string) => void;
  onAddToCart: (product: StoreProduct, quantity?: number) => void;
  onOpenTradeIn: () => void;
}

export function ProductPresentationView({
  activeProduct: listing,
  allProducts,
  currentUser,
  onNavigatePath,
  onSelectProduct,
  onAddToCart,
  onOpenTradeIn,
}: ProductPresentationViewProps) {
  const [selectedSwatchIdx, setSelectedSwatchIdx] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [copiedLink, setCopiedLink] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [upgradeSelection, setUpgradeSelection] = useState<
    Record<string, string>
  >({});

  // ── Simulador de frete (Melhor Envio), antes do carrinho ─────────────────
  interface SimShippingOption {
    service_id: number;
    service_name: string;
    company_name: string;
    price_cents: number;
    delivery_time: number;
    delivery_range_min?: number;
    delivery_range_max?: number;
  }
  const [simCep, setSimCep] = useState('');
  const [simLoading, setSimLoading] = useState(false);
  const [simError, setSimError] = useState<string | null>(null);
  const [simOptions, setSimOptions] = useState<SimShippingOption[]>([]);
  const [simShowAll, setSimShowAll] = useState(false);
  const [simQuotedFor, setSimQuotedFor] = useState('');

  useEffect(() => {
    setSelectedSwatchIdx(0);
    setQuantity(1);
    setCopiedLink(false);
    setCheckoutError(null);
    setUpgradeSelection({});
    setSimOptions([]);
    setSimError(null);
    setSimShowAll(false);
    setSimQuotedFor('');
  }, [listing.id]);

  const variant = listing.variants?.[selectedSwatchIdx] ?? listing.variants?.[0];
  const swatches = listing.variants ?? listing.swatches;
  const activeProduct = variant ? { ...listing, ...variant, listingId: listing.id } : listing;

  const activeSwatch =
    swatches[selectedSwatchIdx] ?? swatches[0];

  const productUrl = buildProductShareUrl(listing.id);

  const upgradeGroups = UPGRADE_GROUPS[listing.id] ?? [];
  const chosenChoices = upgradeGroups.map((group) => {
    const selectedId = upgradeSelection[group.id] ?? group.choices[0].id;
    const choice =
      group.choices.find((option) => option.id === selectedId) ??
      group.choices[0];
    return { group, choice };
  });
  const chosenUpgrades = chosenChoices.filter(
    ({ choice }) => choice.priceCents > 0
  );
  const upgradeTotalCents = chosenUpgrades.reduce(
    (sum, { choice }) => sum + choice.priceCents,
    0
  );
  const basePrices = paymentPrices(activeProduct.fullPrice);
  const totalPixCents = (basePrices.pix + upgradeTotalCents) * quantity;
  const totalCardCents = (basePrices.card + upgradeTotalCents) * quantity;

  const directWhatsAppHref =
    chosenUpgrades.length > 0
      ? buildWhatsAppLink(
          [
            'Olá, equipe *AUGE Notebooks*! Gostaria de comprar o seguinte equipamento com upgrade:',
            '',
            currentUser
              ? `*Cliente:* ${currentUser.name} (${currentUser.email})`
              : null,
            `*Produto:* ${activeProduct.name}`,
            `*SKU:* ${activeProduct.sku}`,
            `*Condição:* ${activeProduct.conditionTag}`,
            `*Quantidade:* ${quantity}`,
            ...chosenChoices.map(
              ({ group, choice }) =>
                `*${group.summaryLabel}:* ${choice.label}${
                  choice.priceCents > 0
                    ? ` (+${money(choice.priceCents)})`
                    : ''
                }`
            ),
            `*Total no Pix:* ${money(totalPixCents)}`,
            `*Total no cartão:* ${money(totalCardCents)} em até 18x com juros`,
            `*Link do produto:* ${productUrl}`,
          ]
            .filter(Boolean)
            .join('\n')
        )
      : buildDirectProductWhatsAppLink(activeProduct, quantity, currentUser);

  const relatedProducts = useMemo(() => {
    const others = allProducts.filter((p) => p.id !== listing.id);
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

  const onlyDigits = (value: string) => value.replace(/\D/g, '');
  const formatCep = (value: string) => {
    const digits = onlyDigits(value).slice(0, 8);
    return digits.length > 5
      ? `${digits.slice(0, 5)}-${digits.slice(5)}`
      : digits;
  };

  // A simulação vale para o produto, a quantidade e o CEP cotados;
  // mudou um deles, limpa para o cliente recalcular.
  useEffect(() => {
    if (!simQuotedFor) return;
    const current = `${activeProduct.id}:${quantity}:${onlyDigits(simCep)}`;
    if (current !== simQuotedFor) {
      setSimOptions([]);
      setSimShowAll(false);
      setSimQuotedFor('');
    }
  }, [activeProduct.id, quantity, simCep, simQuotedFor]);

  async function fetchSimQuote() {
    const cepDigits = onlyDigits(simCep);
    if (cepDigits.length !== 8) {
      setSimError('Informe um CEP válido com 8 dígitos.');
      return;
    }
    setSimLoading(true);
    setSimError(null);
    setSimOptions([]);
    setSimShowAll(false);
    try {
      const res = await fetch('/api/checkout/shipping-quote', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          postal_code: cepDigits,
          items: [{ id: activeProduct.id, quantity }],
        }),
      });
      const data = (await res.json().catch(() => null)) as {
        options?: SimShippingOption[];
        error?: string;
      } | null;
      if (!res.ok || !Array.isArray(data?.options)) {
        setSimError(data?.error || 'Não foi possível calcular o frete agora.');
        return;
      }
      if (data.options.length === 0) {
        setSimError('Nenhuma opção de frete para este CEP.');
        return;
      }
      const sorted = [...data.options].sort(
        (a, b) => a.price_cents - b.price_cents
      );
      setSimOptions(sorted);
      setSimQuotedFor(`${activeProduct.id}:${quantity}:${cepDigits}`);
    } catch {
      setSimError(
        'Não foi possível calcular o frete agora. Verifique sua conexão.'
      );
    } finally {
      setSimLoading(false);
    }
  }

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

              {swatches.length > 0 && (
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
                    {swatches.map((swatch, idx) => {
                      const active = idx === selectedSwatchIdx;
                      return (
                        <button
                          key={swatch.id}
                          type="button"
                          onClick={() => {
                            if ('productId' in swatch && swatch.productId && swatch.productId !== listing.id) {
                              onSelectProduct(swatch.productId);
                            } else {
                              setSelectedSwatchIdx(idx);
                              setQuantity(1);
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
              <PaymentPrice fullPrice={activeProduct.fullPrice} />
            </div>

            <p className="text-[15px] leading-[1.6] text-[#cbd5e1]">
              {activeProduct.description}
            </p>

            {/* Personalize seu pedido — upgrade estilo Dell */}
            {upgradeGroups.length > 0 && (
              <div className="space-y-5 rounded-2xl border border-white/[0.08] bg-[#0b111c] p-4">
                <div className="flex items-start gap-2.5">
                  <Sparkles
                    className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#00a8f3]"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-[14px] font-semibold text-white">
                      Personalize seu pedido
                    </p>
                    <p className="text-[12.5px] leading-relaxed text-[#94a3b8]">
                      Escolha memória e armazenamento. O upgrade já vai
                      instalado e testado pela AUGE.
                    </p>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-[13.5px] font-semibold text-white">
                    Selecione uma configuração
                  </p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    {upgradeGroups
                      .reduce<Array<Array<{ group: UpgradeGroup; choice: UpgradeChoice }>>>(
                        (combos, group) =>
                          combos.flatMap((combo) =>
                            group.choices.map((choice) => [
                              ...combo,
                              { group, choice },
                            ])
                          ),
                        [[]]
                      )
                      .map((combo) => {
                        const comboCents = combo.reduce(
                          (sum, { choice }) => sum + choice.priceCents,
                          0
                        );
                        const comboPixCents =
                          (basePrices.pix + comboCents) * quantity;
                        const isSelected = combo.every(
                          ({ group, choice }) =>
                            (upgradeSelection[group.id] ??
                              group.choices[0].id) === choice.id
                        );
                        return (
                          <button
                            key={combo.map(({ choice }) => choice.id).join('-')}
                            type="button"
                            aria-pressed={isSelected}
                            onClick={() =>
                              setUpgradeSelection(
                                Object.fromEntries(
                                  combo.map(({ group, choice }) => [
                                    group.id,
                                    choice.id,
                                  ])
                                )
                              )
                            }
                            className={`rounded-xl border px-3.5 py-3 text-left transition-colors ${
                              isSelected
                                ? 'border-[#00a8f3]/70 bg-[#0071e3]/15'
                                : 'border-[#2b323c] bg-[#05070b] hover:border-[#00a8f3]/40'
                            }`}
                          >
                            <span className="block text-[15px] font-semibold text-white tabular-nums">
                              {money(comboPixCents)}
                            </span>
                            <span className="block text-[12px] text-[#94a3b8]">
                              à vista no Pix
                            </span>
                            <span className="mt-2 block text-[12.5px] leading-relaxed text-[#cbd5e1]">
                              {combo.map(({ group, choice }) => (
                                <span key={group.id} className="block">
                                  {group.summaryLabel}: {choice.label}
                                </span>
                              ))}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </div>

                {upgradeGroups.map((group) => {
                  const selectedId =
                    upgradeSelection[group.id] ?? group.choices[0].id;
                  return (
                    <fieldset key={group.id} className="space-y-2">
                      <legend className="mb-2 text-[13.5px] font-semibold text-white">
                        {group.question}
                      </legend>
                      {group.choices.map((choice) => {
                        const selected = selectedId === choice.id;
                        return (
                          <button
                            key={choice.id}
                            type="button"
                            role="radio"
                            aria-checked={selected}
                            onClick={() =>
                              setUpgradeSelection((current) => ({
                                ...current,
                                [group.id]: choice.id,
                              }))
                            }
                            className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors ${
                              selected
                                ? 'border-[#00a8f3]/70 bg-[#0071e3]/15'
                                : 'border-[#2b323c] bg-[#05070b] hover:border-[#00a8f3]/40'
                            }`}
                          >
                            <span className="flex items-start gap-2.5">
                              <span
                                className={`mt-0.5 flex h-4 w-4 shrink-0 items-center justify-center rounded-full border ${
                                  selected
                                    ? 'border-[#00a8f3]'
                                    : 'border-[#475569]'
                                }`}
                                aria-hidden="true"
                              >
                                {selected && (
                                  <span className="h-2 w-2 rounded-full bg-[#00a8f3]" />
                                )}
                              </span>
                              <span>
                                <span className="block text-[13.5px] font-semibold text-white">
                                  {choice.label}
                                </span>
                                <span className="block text-[12px] text-[#94a3b8]">
                                  {choice.detail}
                                </span>
                              </span>
                            </span>
                            <span className="shrink-0 text-[13.5px] font-semibold text-white tabular-nums">
                              {choice.priceCents > 0
                                ? `+${money(choice.priceCents)}`
                                : 'Incluído'}
                            </span>
                          </button>
                        );
                      })}
                    </fieldset>
                  );
                })}

                <div className="space-y-1.5 border-t border-white/[0.08] pt-3 text-[13.5px] tabular-nums">
                  <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[#7dd3fc]">
                    Sua configuração
                  </p>
                  {chosenChoices.map(({ group, choice }) => (
                    <p
                      key={group.id}
                      className="flex items-center justify-between gap-3 text-[#cbd5e1]"
                    >
                      <span>{group.summaryLabel}</span>
                      <span className="text-right">{choice.label}</span>
                    </p>
                  ))}
                  <p className="flex items-center justify-between pt-1.5 text-white">
                    <span>Total no Pix</span>
                    <span className="font-semibold">
                      {money(totalPixCents)}
                    </span>
                  </p>
                  <p className="flex items-center justify-between text-[#94a3b8]">
                    <span>Total no cartão</span>
                    <span>
                      {money(totalCardCents)} em até 18x com juros
                    </span>
                  </p>
                </div>
              </div>
            )}

            {/* Simulador de frete — antes de colocar no carrinho */}
            <div className="space-y-3 rounded-2xl border border-white/[0.08] bg-[#0b111c] p-4">
              <div className="flex items-start gap-2.5">
                <Truck
                  className="mt-0.5 h-4.5 w-4.5 shrink-0 text-[#00a8f3]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-[14px] font-semibold text-white">
                    Simular frete
                  </p>
                  <p className="text-[12.5px] leading-relaxed text-[#94a3b8]">
                    Informe seu CEP e veja prazos e valores de entrega antes
                    de comprar.
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <input
                  id="sim-cep"
                  value={formatCep(simCep)}
                  inputMode="numeric"
                  autoComplete="postal-code"
                  aria-label="CEP de entrega"
                  className="min-w-0 flex-1 rounded-xl border border-[#2b323c] bg-[#05070b] px-3 py-2.5 text-[13.5px] text-white placeholder:text-[#6e7681] focus:border-[#00a8f3] focus:outline-none"
                  placeholder="Seu CEP: 00000-000"
                  onChange={(e) => setSimCep(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') void fetchSimQuote();
                  }}
                />
                <button
                  type="button"
                  onClick={() => void fetchSimQuote()}
                  disabled={simLoading || onlyDigits(simCep).length !== 8}
                  className="shrink-0 rounded-full border border-[#00a8f3]/60 bg-[#0071e3]/15 px-4 py-2.5 text-[13px] font-semibold text-white transition-colors hover:bg-[#0071e3]/30 disabled:opacity-60"
                >
                  {simLoading ? 'Calculando...' : 'Calcular'}
                </button>
              </div>
              {simError && (
                <p
                  className="text-[12.5px] font-medium leading-relaxed text-red-400"
                  role="status"
                >
                  {simError}
                </p>
              )}
              {simOptions.length > 0 && (
                <div className="space-y-2" aria-label="Opções de frete">
                  {(simShowAll ? simOptions : simOptions.slice(0, 5)).map(
                    (option) => {
                      const range =
                        option.delivery_range_min &&
                        option.delivery_range_max
                          ? `${option.delivery_range_min} a ${option.delivery_range_max} dias úteis`
                          : `${option.delivery_time} dias úteis`;
                      return (
                        <div
                          key={option.service_id}
                          className="flex w-full items-center justify-between gap-3 rounded-xl border border-[#2b323c] bg-[#05070b] px-3.5 py-3"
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
                        </div>
                      );
                    }
                  )}
                  {simOptions.length > 5 && (
                    <button
                      type="button"
                      onClick={() => setSimShowAll((v) => !v)}
                      className="text-[12.5px] font-medium text-[#00a8f3] hover:underline"
                    >
                      {simShowAll
                        ? 'Mostrar menos opções'
                        : `Mostrar todas as ${simOptions.length} opções`}
                    </button>
                  )}
                </div>
              )}
              <p className="text-[11.5px] leading-relaxed text-[#86868b]">
                Retirada na loja sem frete: QSC 01, Lote 01, Loja 03 —
                Taguatinga Sul, Brasília/DF. O valor final do frete é
                confirmado no carrinho, junto com o endereço completo.
              </p>
            </div>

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
                disabled={
                  checkoutLoading ||
                  activeProduct.stockCount <= 0 ||
                  chosenUpgrades.length > 0
                }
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
                  : 'Pagar online pelo site'}
              </button>
              {chosenUpgrades.length > 0 && (
                <p className="text-center text-[12.5px] font-medium leading-relaxed text-[#94a3b8]">
                  Com upgrade selecionado, feche pelo WhatsApp para
                  incluirmos a peça e a instalação no pedido.
                </p>
              )}
              {checkoutError && (
                <p className="text-center text-[12.5px] font-medium leading-relaxed text-red-400">
                  {checkoutError}
                </p>
              )}

              <div className="flex flex-wrap items-center justify-between gap-3 pt-1 text-[13px]">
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
