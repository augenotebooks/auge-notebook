import { useEffect, useState } from 'react';
import { ExternalLink, MessageCircle, X } from 'lucide-react';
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
import { buildWhatsAppLink } from '../data/storeCatalog';
import { ResilientImage } from './ResilientImage';

interface ConfiguratorDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  initialSize: ScreenSize;
  initialFinish: FinishId;
}

export function ConfiguratorDrawer({
  isOpen,
  onClose,
  initialSize,
  initialFinish,
}: ConfiguratorDrawerProps) {
  const [size, setSize] = useState<ScreenSize>(initialSize);
  const [finish, setFinish] = useState<FinishId>(initialFinish);
  const [chip, setChip] = useState<ChipId>('x4-pro');
  const [memoryGb, setMemoryGb] = useState<number>(24);
  const [storageTb, setStorageTb] = useState<number>(1);
  const [glass, setGlass] = useState<GlassOption>('standard');

  useEffect(() => {
    setSize(initialSize);
    setFinish(initialFinish);
    if (initialSize === '16' && chip === 'x4') {
      setChip('x4-pro');
    }
  }, [initialSize, initialFinish, chip]);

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

  const handleSizeChange = (nextSize: ScreenSize) => {
    setSize(nextSize);
    if (nextSize === '16' && chip === 'x4') {
      setChip('x4-pro');
    }
  };

  const finishLabel =
    finish === 'space-black' ? 'Preto Espacial' : 'Prata Titânio';
  const glassLabel =
    glass === 'nano-texture' ? 'Vidro Nano-Texture' : 'Vidro Padrão';

  const configuratorWhatsAppHref = buildWhatsAppLink(
    `Olá, equipe AUGE Notebooks! Configurei o equipamento ${model.title} (${finishLabel}, ${chipSpec.name}, ${memoryGb} GB RAM, ${storageTb} TB SSD, ${glassLabel}) — valor estimado de ${formatBRL(unitPrice)}. Gostaria de consultar disponibilidade e condições no Pix.`
  );

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/50 dark:bg-black/70 backdrop-blur-sm"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Configurador AUGE Notebooks"
    >
      <div
        className="flex h-full w-full max-w-xl flex-col bg-white text-[#1d1d1f] border-l border-black/[0.08] dark:bg-[#111113] dark:text-[#f5f5f7] dark:border-white/[0.12] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-black/[0.08] dark:border-white/[0.1] px-6 py-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#00a8f3]">
              AUGE Notebooks · Configurador
            </p>
            <h2 className="font-display text-[18px] font-semibold text-[#1d1d1f] dark:text-white">
              Configurar equipamento
            </h2>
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
        </div>

        {/* Sticky Bottom Price Bar */}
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
            <a
              href={configuratorWhatsAppHref}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-[#0071e3] px-5 py-3 text-[13.5px] font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-[#0077ed]"
            >
              <MessageCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
              Enviar no WhatsApp
              <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
