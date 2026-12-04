import { FormEvent, useEffect, useState } from 'react';
import { CheckCircle2, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  ASSETS,
  CHIP_SPECS,
  ChipId,
  FinishId,
  formatBRL,
  GlassOption,
  MEMORY_PRICING,
  MODELS,
  NANO_TEXTURE_PRICE,
  ScreenSize,
  STORAGE_OPTIONS,
} from '../data/augeCatalog';
import { ResilientImage } from './ResilientImage';

export interface BagItem {
  id: string;
  size: ScreenSize;
  finish: FinishId;
  chip: ChipId;
  memoryGb: number;
  storageTb: number;
  glass: GlassOption;
  unitPrice: number;
  quantity: number;
}

interface ConfiguratorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialSize: ScreenSize;
  initialFinish: FinishId;
  bag: BagItem[];
  onAddToBag: (item: Omit<BagItem, 'id' | 'quantity'>) => void;
  onUpdateQty: (id: string, delta: number) => void;
  onRemoveItem: (id: string) => void;
  onClearBag: () => void;
}

export function ConfiguratorDrawer({
  isOpen,
  onClose,
  initialSize,
  initialFinish,
  bag,
  onAddToBag,
  onUpdateQty,
  onRemoveItem,
  onClearBag,
}: ConfiguratorDrawerProps) {
  const [activeTab, setActiveTab] = useState<'configure' | 'bag'>('configure');
  const [size, setSize] = useState<ScreenSize>(initialSize);
  const [finish, setFinish] = useState<FinishId>(initialFinish);
  const [chip, setChip] = useState<ChipId>('x4-pro');
  const [memoryGb, setMemoryGb] = useState<number>(24);
  const [storageTb, setStorageTb] = useState<number>(1);
  const [glass, setGlass] = useState<GlassOption>('standard');

  const [customerName, setCustomerName] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerCep, setCustomerCep] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<{
    orderId: string;
    total: number;
    email: string;
  } | null>(null);

  useEffect(() => {
    setSize(initialSize);
    setFinish(initialFinish);
    if (initialSize === '16' && chip === 'x4') {
      setChip('x4-pro');
    }
  }, [initialSize, initialFinish]);

  useEffect(() => {
    const allowed = CHIP_SPECS[chip].allowedMemories;
    if (!allowed.includes(memoryGb)) {
      setMemoryGb(allowed[0]);
    }
  }, [chip, memoryGb]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const model = MODELS[size];
  const chipSpec = CHIP_SPECS[chip];
  const storageObj =
    STORAGE_OPTIONS.find((s) => s.tb === storageTb) ?? STORAGE_OPTIONS[0];
  const memoryPrice = MEMORY_PRICING[memoryGb] ?? 0;
  const glassPrice = glass === 'nano-texture' ? NANO_TEXTURE_PRICE : 0;

  const unitPrice =
    model.basePrice +
    chipSpec.priceDelta +
    memoryPrice +
    storageObj.priceDelta +
    glassPrice;

  const bagSubtotal = bag.reduce(
    (sum, item) => sum + item.unitPrice * item.quantity,
    0
  );
  const totalItems = bag.reduce((sum, item) => sum + item.quantity, 0);

  const handleSizeChange = (nextSize: ScreenSize) => {
    setSize(nextSize);
    if (nextSize === '16' && chip === 'x4') {
      setChip('x4-pro');
    }
  };

  const handleAdd = () => {
    setConfirmedOrder(null);
    onAddToBag({
      size,
      finish,
      chip,
      memoryGb,
      storageTb,
      glass,
      unitPrice,
    });
    setActiveTab('bag');
  };

  const handleCheckout = (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (customerName.trim().length < 3) {
      setFormError('Informe seu nome completo para emissão da nota fiscal.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail.trim())) {
      setFormError('Informe um endereço de e-mail válido.');
      return;
    }
    if (customerCep.replace(/\D/g, '').length < 8) {
      setFormError('Informe um CEP válido com 8 dígitos.');
      return;
    }

    const orderNum = `AG-${Math.floor(1000 + Math.random() * 8999)}`;
    setConfirmedOrder({
      orderId: orderNum,
      total: bagSubtotal,
      email: customerEmail.trim(),
    });
    onClearBag();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 dark:bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Configurador e Sacola AUGE"
    >
      <div
        className="flex h-full w-full max-w-xl flex-col bg-white text-[#1d1d1f] border-l border-black/[0.08] dark:bg-[#111113] dark:text-[#f5f5f7] dark:border-white/[0.12] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/[0.08] dark:border-white/[0.1] px-6 py-4">
          <div className="flex items-center gap-2 rounded-full bg-[var(--color-silk)] dark:bg-[#1d1d1f] p-1">
            <button
              type="button"
              onClick={() => setActiveTab('configure')}
              className={`rounded-full px-4 py-1.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'configure'
                  ? 'bg-[#1d1d1f] text-white dark:bg-[#f5f5f7] dark:text-[#1d1d1f]'
                  : 'text-[#424245] hover:text-[#1d1d1f] dark:text-[#cccccc] dark:hover:text-white'
              }`}
            >
              Configurar
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('bag')}
              className={`rounded-full px-4 py-1.5 text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors ${
                activeTab === 'bag'
                  ? 'bg-[#1d1d1f] text-white dark:bg-[#f5f5f7] dark:text-[#1d1d1f]'
                  : 'text-[#424245] hover:text-[#1d1d1f] dark:text-[#cccccc] dark:hover:text-white'
              }`}
            >
              Sacola ({totalItems})
            </button>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar painel"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-[var(--color-silk)] text-[#424245] hover:bg-[#e5e5ea] hover:text-[#1d1d1f] dark:bg-[#1d1d1f] dark:text-[#cccccc] dark:hover:bg-[#333336] dark:hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6">
          {activeTab === 'configure' ? (
            <div className="space-y-8">
              <div className="overflow-hidden rounded-2xl border border-black/[0.08] dark:border-white/[0.08] bg-black">
                <ResilientImage
                  src={
                    finish === 'space-black'
                      ? ASSETS.heroBlack
                      : ASSETS.chassisSilver
                  }
                  alt={model.title}
                  fallbackTitle={model.title}
                  darkSurface={finish === 'space-black'}
                  className="aspect-[16/9] w-full object-cover"
                />
              </div>

              {/* Screen Size */}
              <div>
                <p className="mb-3 text-[13px] font-medium text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                  1. Tamanho da tela
                </p>
                <div className="grid grid-cols-2 gap-3">
                  {(['14', '16'] as ScreenSize[]).map((s) => (
                    <button
                      key={s}
                      type="button"
                      onClick={() => handleSizeChange(s)}
                      className={`rounded-2xl border p-4 text-left transition-colors ${
                        size === s
                          ? 'border-[var(--color-apple-blue)] bg-[#0071e3]/[0.06] dark:bg-[#0071e3]/10'
                          : 'border-black/[0.1] bg-[var(--color-silk)] hover:border-black/25 dark:border-white/[0.12] dark:bg-[#1d1d1f] dark:hover:border-white/30'
                      }`}
                    >
                      <p className="font-display text-[17px] font-semibold text-[#1d1d1f] dark:text-white">
                        {MODELS[s].title}
                      </p>
                      <p className="mt-1 text-[13px] text-[#6e6e73] dark:text-[#a1a1a6] tabular-nums">
                        A partir de {formatBRL(MODELS[s].basePrice)}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              {/* Finish */}
              <div>
                <p className="mb-3 text-[13px] font-medium text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                  2. Acabamento
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setFinish('space-black')}
                    className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors ${
                      finish === 'space-black'
                        ? 'border-[var(--color-apple-blue)] bg-[#0071e3]/[0.06] dark:bg-[#0071e3]/10'
                        : 'border-black/[0.1] bg-[var(--color-silk)] hover:border-black/25 dark:border-white/[0.12] dark:bg-[#1d1d1f] dark:hover:border-white/30'
                    }`}
                  >
                    <span className="h-5 w-5 rounded-full border border-black/20 dark:border-white/20 bg-[#141416] shrink-0" />
                    <span className="text-[14px] font-medium text-[#1d1d1f] dark:text-white">
                      Preto Espacial
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setFinish('titanium-silver')}
                    className={`flex items-center gap-3 rounded-2xl border p-4 text-left transition-colors ${
                      finish === 'titanium-silver'
                        ? 'border-[var(--color-apple-blue)] bg-[#0071e3]/[0.06] dark:bg-[#0071e3]/10'
                        : 'border-black/[0.1] bg-[var(--color-silk)] hover:border-black/25 dark:border-white/[0.12] dark:bg-[#1d1d1f] dark:hover:border-white/30'
                    }`}
                  >
                    <span className="h-5 w-5 rounded-full border border-black/15 dark:border-white/20 bg-[#d4d6da] shrink-0" />
                    <span className="text-[14px] font-medium text-[#1d1d1f] dark:text-white">
                      Prata Titânio
                    </span>
                  </button>
                </div>
              </div>

              {/* Silicon */}
              <div>
                <p className="mb-3 text-[13px] font-medium text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                  3. Processador
                </p>
                <div className="space-y-2.5">
                  {model.availableChips.map((chipId) => {
                    const c = CHIP_SPECS[chipId];
                    const selected = chip === chipId;
                    return (
                      <button
                        key={chipId}
                        type="button"
                        onClick={() => setChip(chipId)}
                        className={`flex w-full items-center justify-between gap-4 rounded-2xl border p-4 text-left transition-colors ${
                          selected
                            ? 'border-[var(--color-apple-blue)] bg-[#0071e3]/[0.06] dark:bg-[#0071e3]/10'
                            : 'border-black/[0.1] bg-[var(--color-silk)] hover:border-black/25 dark:border-white/[0.12] dark:bg-[#1d1d1f] dark:hover:border-white/30'
                        }`}
                      >
                        <div>
                          <p className="text-[15px] font-semibold text-[#1d1d1f] dark:text-white">
                            {c.name}
                          </p>
                          <p className="mt-0.5 text-[12px] text-[#6e6e73] dark:text-[#a1a1a6]">
                            {c.cpu} · {c.gpu}
                          </p>
                        </div>
                        <span className="text-[13px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7] tabular-nums whitespace-nowrap shrink-0">
                          {c.priceDelta === 0
                            ? 'Incluso'
                            : `+ ${formatBRL(c.priceDelta)}`}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Unified Memory */}
              <div>
                <p className="mb-3 text-[13px] font-medium text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                  4. Memória unificada
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {chipSpec.allowedMemories.map((mem) => {
                    const delta = MEMORY_PRICING[mem] ?? 0;
                    const selected = memoryGb === mem;
                    return (
                      <button
                        key={mem}
                        type="button"
                        onClick={() => setMemoryGb(mem)}
                        className={`rounded-2xl border p-3.5 text-left transition-colors ${
                          selected
                            ? 'border-[var(--color-apple-blue)] bg-[#0071e3]/[0.06] dark:bg-[#0071e3]/10'
                            : 'border-black/[0.1] bg-[var(--color-silk)] hover:border-black/25 dark:border-white/[0.12] dark:bg-[#1d1d1f] dark:hover:border-white/30'
                        }`}
                      >
                        <p className="text-[15px] font-semibold text-[#1d1d1f] dark:text-white tabular-nums">
                          {mem} GB
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#6e6e73] dark:text-[#a1a1a6] tabular-nums">
                          {delta === 0 ? 'Base' : `+ ${formatBRL(delta)}`}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Storage */}
              <div>
                <p className="mb-3 text-[13px] font-medium text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                  5. Armazenamento SSD
                </p>
                <div className="grid grid-cols-3 gap-2.5">
                  {STORAGE_OPTIONS.map((opt) => {
                    const selected = storageTb === opt.tb;
                    return (
                      <button
                        key={opt.tb}
                        type="button"
                        onClick={() => setStorageTb(opt.tb)}
                        className={`rounded-2xl border p-3.5 text-left transition-colors ${
                          selected
                            ? 'border-[var(--color-apple-blue)] bg-[#0071e3]/[0.06] dark:bg-[#0071e3]/10'
                            : 'border-black/[0.1] bg-[var(--color-silk)] hover:border-black/25 dark:border-white/[0.12] dark:bg-[#1d1d1f] dark:hover:border-white/30'
                        }`}
                      >
                        <p className="text-[15px] font-semibold text-[#1d1d1f] dark:text-white tabular-nums">
                          {opt.tb} TB
                        </p>
                        <p className="mt-0.5 text-[12px] text-[#6e6e73] dark:text-[#a1a1a6] tabular-nums">
                          {opt.priceDelta === 0
                            ? 'Base'
                            : `+ ${formatBRL(opt.priceDelta)}`}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Glass Option */}
              <div>
                <p className="mb-3 text-[13px] font-medium text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                  6. Acabamento da tela
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setGlass('standard')}
                    className={`rounded-2xl border p-4 text-left transition-colors ${
                      glass === 'standard'
                        ? 'border-[var(--color-apple-blue)] bg-[#0071e3]/[0.06] dark:bg-[#0071e3]/10'
                        : 'border-black/[0.1] bg-[var(--color-silk)] hover:border-black/25 dark:border-white/[0.12] dark:bg-[#1d1d1f] dark:hover:border-white/30'
                    }`}
                  >
                    <p className="text-[14px] font-semibold text-[#1d1d1f] dark:text-white">
                      Vidro Padrão
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#6e6e73] dark:text-[#a1a1a6]">
                      Incluso
                    </p>
                  </button>
                  <button
                    type="button"
                    onClick={() => setGlass('nano-texture')}
                    className={`rounded-2xl border p-4 text-left transition-colors ${
                      glass === 'nano-texture'
                        ? 'border-[var(--color-apple-blue)] bg-[#0071e3]/[0.06] dark:bg-[#0071e3]/10'
                        : 'border-black/[0.1] bg-[var(--color-silk)] hover:border-black/25 dark:border-white/[0.12] dark:bg-[#1d1d1f] dark:hover:border-white/30'
                    }`}
                  >
                    <p className="text-[14px] font-semibold text-[#1d1d1f] dark:text-white">
                      Vidro Nano-Texture
                    </p>
                    <p className="mt-0.5 text-[12px] text-[#6e6e73] dark:text-[#a1a1a6] tabular-nums">
                      + {formatBRL(NANO_TEXTURE_PRICE)}
                    </p>
                  </button>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {confirmedOrder ? (
                <div className="rounded-2xl border border-emerald-500/30 bg-emerald-50 dark:bg-emerald-950/20 p-6 text-center">
                  <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-600 dark:text-emerald-400" />
                  <h3 className="mt-4 font-display text-[22px] font-semibold text-[#1d1d1f] dark:text-white">
                    Pedido {confirmedOrder.orderId} confirmado
                  </h3>
                  <p className="mt-2 text-[14px] leading-[1.5] text-[#424245] dark:text-[#cccccc]">
                    Enviamos o comprovante e o código de rastreio prioritário para{' '}
                    <span className="font-medium text-[#1d1d1f] dark:text-white">
                      {confirmedOrder.email}
                    </span>
                    .
                  </p>
                  <p className="mt-4 text-[16px] font-semibold text-[#1d1d1f] dark:text-white tabular-nums">
                    Total aprovado: {formatBRL(confirmedOrder.total)}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setConfirmedOrder(null);
                      setActiveTab('configure');
                    }}
                    className="mt-6 rounded-full bg-[#1d1d1f] text-white dark:bg-[#f5f5f7] dark:text-[#1d1d1f] px-6 py-2.5 text-[14px] font-medium hover:opacity-90"
                  >
                    Configurar novo notebook
                  </button>
                </div>
              ) : bag.length === 0 ? (
                <div className="py-16 text-center">
                  <ShoppingBag className="mx-auto h-10 w-10 text-[#6e6e73]" />
                  <p className="mt-4 text-[17px] font-medium text-[#1d1d1f] dark:text-white">
                    Sua sacola está vazia.
                  </p>
                  <p className="mt-1.5 text-[14px] text-[#6e6e73] dark:text-[#86868b]">
                    Escolha um Auge Pro 14” ou 16” para começar.
                  </p>
                  <button
                    type="button"
                    onClick={() => setActiveTab('configure')}
                    className="mt-6 rounded-full bg-[var(--color-apple-blue)] px-6 py-2.5 text-[14px] font-medium text-white hover:bg-[#0077ed]"
                  >
                    Ir para o configurador
                  </button>
                </div>
              ) : (
                <>
                  <div className="space-y-4">
                    {bag.map((item) => (
                      <div
                        key={item.id}
                        className="rounded-2xl border border-black/[0.08] bg-[var(--color-silk)] dark:border-white/[0.1] dark:bg-[#1d1d1f] p-5"
                      >
                        <div className="flex items-start justify-between gap-4">
                          <div>
                            <h4 className="font-display text-[17px] font-semibold text-[#1d1d1f] dark:text-white">
                              {MODELS[item.size].title} —{' '}
                              {CHIP_SPECS[item.chip].name}
                            </h4>
                            <p className="mt-1 text-[13px] text-[#6e6e73] dark:text-[#a1a1a6]">
                              {item.finish === 'space-black'
                                ? 'Preto Espacial'
                                : 'Prata Titânio'}{' '}
                              · {item.memoryGb} GB · {item.storageTb} TB SSD ·{' '}
                              {item.glass === 'nano-texture'
                                ? 'Vidro Nano-Texture'
                                : 'Vidro Padrão'}
                            </p>
                          </div>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.id)}
                            aria-label="Remover item"
                            className="text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#86868b] dark:hover:text-white"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-black/[0.08] dark:border-white/[0.08] pt-4">
                          <div className="flex items-center gap-2 rounded-full bg-white dark:bg-black/50 px-2 py-1 border border-black/[0.08] dark:border-white/[0.08]">
                            <button
                              type="button"
                              aria-label="Diminuir quantidade"
                              onClick={() => onUpdateQty(item.id, -1)}
                              className="flex h-7 w-7 items-center justify-center rounded-full text-[#424245] hover:bg-black/5 dark:text-[#cccccc] dark:hover:bg-white/10"
                            >
                              <Minus className="h-3.5 w-3.5" />
                            </button>
                            <span className="min-w-[20px] text-center text-[13px] font-medium tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              aria-label="Aumentar quantidade"
                              onClick={() => onUpdateQty(item.id, 1)}
                              className="flex h-7 w-7 items-center justify-center rounded-full text-[#424245] hover:bg-black/5 dark:text-[#cccccc] dark:hover:bg-white/10"
                            >
                              <Plus className="h-3.5 w-3.5" />
                            </button>
                          </div>

                          <p className="font-display text-[17px] font-semibold text-[#1d1d1f] dark:text-white tabular-nums">
                            {formatBRL(item.unitPrice * item.quantity)}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Checkout Form */}
                  <form
                    onSubmit={handleCheckout}
                    className="space-y-4 rounded-2xl border border-black/[0.08] bg-[var(--color-silk)] dark:border-white/[0.1] dark:bg-[#1d1d1f] p-5"
                  >
                    <h4 className="font-display text-[16px] font-semibold text-[#1d1d1f] dark:text-white">
                      Dados para envio expresso gratuito
                    </h4>

                    <div>
                      <label
                        htmlFor="checkout-name"
                        className="mb-1.5 block text-[12px] text-[#6e6e73] dark:text-[#a1a1a6]"
                      >
                        Nome completo
                      </label>
                      <input
                        id="checkout-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="Ex.: Mariana Albuquerque"
                        className="w-full rounded-xl border border-black/[0.12] bg-white px-3.5 py-2.5 text-[14px] text-[#1d1d1f] placeholder:text-[#86868b] dark:border-white/[0.12] dark:bg-black/60 dark:text-white dark:placeholder:text-[#6e6e73]"
                      />
                    </div>

                    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                      <div>
                        <label
                          htmlFor="checkout-email"
                          className="mb-1.5 block text-[12px] text-[#6e6e73] dark:text-[#a1a1a6]"
                        >
                          E-mail
                        </label>
                        <input
                          id="checkout-email"
                          type="email"
                          value={customerEmail}
                          onChange={(e) => setCustomerEmail(e.target.value)}
                          placeholder="nome@dominio.com"
                          className="w-full rounded-xl border border-black/[0.12] bg-white px-3.5 py-2.5 text-[14px] text-[#1d1d1f] placeholder:text-[#86868b] dark:border-white/[0.12] dark:bg-black/60 dark:text-white dark:placeholder:text-[#6e6e73]"
                        />
                      </div>
                      <div>
                        <label
                          htmlFor="checkout-cep"
                          className="mb-1.5 block text-[12px] text-[#6e6e73] dark:text-[#a1a1a6]"
                        >
                          CEP de entrega
                        </label>
                        <input
                          id="checkout-cep"
                          type="text"
                          value={customerCep}
                          onChange={(e) => setCustomerCep(e.target.value)}
                          placeholder="01310-100"
                          className="w-full rounded-xl border border-black/[0.12] bg-white px-3.5 py-2.5 text-[14px] text-[#1d1d1f] placeholder:text-[#86868b] dark:border-white/[0.12] dark:bg-black/60 dark:text-white dark:placeholder:text-[#6e6e73] tabular-nums"
                        />
                      </div>
                    </div>

                    {formError && (
                      <p role="alert" className="text-[13px] text-amber-600 dark:text-amber-400">
                        {formError}
                      </p>
                    )}

                    <div className="border-t border-black/[0.08] dark:border-white/[0.08] pt-4">
                      <div className="flex items-baseline justify-between text-[15px]">
                        <span className="text-[#6e6e73] dark:text-[#a1a1a6]">Frete expresso</span>
                        <span className="text-emerald-600 dark:text-emerald-400 font-medium">
                          Gratuito
                        </span>
                      </div>
                      <div className="mt-2 flex items-baseline justify-between">
                        <span className="text-[15px] text-[#6e6e73] dark:text-[#a1a1a6]">Total</span>
                        <span className="font-display text-[22px] font-semibold text-[#1d1d1f] dark:text-white tabular-nums">
                          {formatBRL(bagSubtotal)}
                        </span>
                      </div>
                    </div>

                    <button
                      type="submit"
                      className="w-full rounded-full bg-[var(--color-apple-blue)] py-3.5 text-[15px] font-medium text-white transition-colors hover:bg-[#0077ed]"
                    >
                      Finalizar pedido
                    </button>
                  </form>
                </>
              )}
            </div>
          )}
        </div>

        {/* Sticky Bottom Price Bar */}
        {activeTab === 'configure' && (
          <div className="border-t border-black/[0.08] bg-[var(--color-silk)] dark:border-white/[0.1] dark:bg-[#161618] px-6 py-4">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-display text-[22px] font-semibold text-[#1d1d1f] dark:text-white tabular-nums">
                  {formatBRL(unitPrice)}
                </p>
                <p className="text-[12px] text-[#6e6e73] dark:text-[#a1a1a6] tabular-nums">
                  12x de {formatBRL(Math.round(unitPrice / 12))} sem juros
                </p>
              </div>
              <button
                type="button"
                onClick={handleAdd}
                className="rounded-full bg-[var(--color-apple-blue)] px-6 py-3 text-[14px] font-medium text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0077ed]"
              >
                Adicionar à Sacola
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
