import { useRef, useState } from 'react';
import { motion, useTransform } from 'motion/react';
import { ASSETS, CHIP_SPECS, ChipId } from '../data/augeCatalog';
import { useSmoothScrollProgress } from '../hooks/useSmoothScrollMotion';
import { ResilientImage } from './ResilientImage';

const CHIP_ORDER: ChipId[] = ['x4', 'x4-pro', 'x4-max'];

export function SiliconShowcase() {
  const [selectedChip, setSelectedChip] = useState<ChipId>('x4-pro');
  const spec = CHIP_SPECS[selectedChip];

  const sectionRef = useRef<HTMLElement>(null);
  const smoothScroll = useSmoothScrollProgress(sectionRef, [
    'start end',
    'end start',
  ]);

  const dieScale = useTransform(smoothScroll, [0, 0.55], [1.14, 1]);
  const dieY = useTransform(smoothScroll, [0, 1], [28, -24]);

  return (
    <section
      ref={sectionRef}
      id="arquitetura"
      className="contain-section bg-white dark:bg-black py-28 md:py-36 px-6"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-3 text-[17px] font-medium text-[var(--color-ember)]">
            Arquitetura Neural X4
          </p>
          <h2 className="font-display text-[40px] sm:text-[56px] md:text-[64px] font-semibold leading-[1.06] tracking-[-0.03em] text-gradient-adaptive">
            Três níveis de poder absoluto.
          </h2>
          <p className="mt-5 text-[18px] sm:text-[21px] leading-[1.45] text-[#424245] dark:text-[#a1a1a6]">
            Do código diário às simulações cinematográficas em 8K, cada chip da família X4 integra CPU, GPU e memória unificada de altíssima largura de banda em um único bloco de silício de 3 nm.
          </p>

          <div
            role="tablist"
            aria-label="Selecionar nível de processador"
            className="mt-10 inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-[var(--color-silk)] dark:border-white/[0.12] dark:bg-[var(--color-charcoal)] p-1.5"
          >
            {CHIP_ORDER.map((chipId) => {
              const chip = CHIP_SPECS[chipId];
              const isSelected = chipId === selectedChip;
              return (
                <button
                  key={chipId}
                  role="tab"
                  aria-selected={isSelected}
                  type="button"
                  onClick={() => setSelectedChip(chipId)}
                  className={`rounded-full px-5 py-2.5 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    isSelected
                      ? 'bg-[#1d1d1f] text-white dark:bg-[#f5f5f7] dark:text-[#1d1d1f]'
                      : 'text-[#424245] hover:text-[#1d1d1f] dark:text-[#cccccc] dark:hover:text-white'
                  }`}
                >
                  {chip.name}
                </button>
              );
            })}
          </div>
        </div>

        <div className="mt-16 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between overflow-hidden rounded-[var(--radius-card)] border border-black/[0.06] bg-[var(--color-silk)] dark:border-white/[0.08] dark:bg-[var(--color-charcoal)]">
            <div className="relative aspect-[16/10] w-full overflow-hidden bg-black">
              <motion.div
                style={{ scale: dieScale, y: dieY }}
                className="gpu-layer h-full w-full"
              >
                <ResilientImage
                  src={ASSETS.chipSilicon}
                  alt={`Fotografia macro do processador ${spec.name}`}
                  fallbackTitle={spec.name}
                  className="h-full w-full object-cover"
                />
              </motion.div>
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/20"
              />
            </div>

            <div className="p-8 sm:p-10">
              <h3 className="font-display text-[28px] font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-white">
                {spec.name}
              </h3>
              <p className="mt-2 text-[17px] leading-[1.47] text-[#424245] dark:text-[#a1a1a6]">
                {spec.tagline}
              </p>

              <dl className="mt-8 divide-y divide-black/[0.08] border-t border-black/[0.08] dark:divide-white/[0.08] dark:border-white/[0.08] text-[15px]">
                <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <dt className="text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                    Processamento
                  </dt>
                  <dd className="font-medium text-[#1d1d1f] dark:text-[#f5f5f7] tabular-nums">
                    {spec.cpu}
                  </dd>
                </div>
                <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <dt className="text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                    Gráficos
                  </dt>
                  <dd className="font-medium text-[#1d1d1f] dark:text-[#f5f5f7] tabular-nums">
                    {spec.gpu}
                  </dd>
                </div>
                <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <dt className="text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                    Aceleração IA
                  </dt>
                  <dd className="font-medium text-[#1d1d1f] dark:text-[#f5f5f7] tabular-nums">
                    {spec.neural}
                  </dd>
                </div>
                <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                  <dt className="text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                    Memória
                  </dt>
                  <dd className="font-medium text-[var(--color-deep-link)] dark:text-[var(--color-link-blue)] tabular-nums">
                    {spec.bandwidth}
                  </dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="lg:col-span-6 flex flex-col justify-between rounded-[var(--radius-card)] border border-black/[0.06] bg-[var(--color-silk)] dark:border-white/[0.08] dark:bg-[var(--color-charcoal)] p-8 sm:p-10">
            <div>
              <p className="text-[14px] font-medium text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                Comparativo de carga real · Base: geração anterior (1,0x)
              </p>
              <h3 className="mt-2 font-display text-[28px] sm:text-[32px] font-semibold leading-[1.15] tracking-[-0.02em] text-[#1d1d1f] dark:text-white">
                Ganho sustentado sem queda térmica.
              </h3>
              <p className="mt-3 text-[16px] leading-[1.5] text-[#424245] dark:text-[#a1a1a6]">
                A arquitetura de memória unificada elimina cópias entre CPU e GPU, mantendo a latência baixa mesmo em projetos com dezenas de gigabytes carregados simultaneamente.
              </p>

              <div className="mt-10 space-y-7">
                {spec.benchmarks.map((item) => {
                  const normalizedScale = Math.min(item.multiplier / 4.5, 1);
                  return (
                    <div key={item.label}>
                      <div className="mb-2.5 flex items-baseline justify-between gap-4">
                        <span className="text-[15px] font-medium text-[#1d1d1f] dark:text-[#f5f5f7]">
                          {item.label}
                        </span>
                        <span className="text-[15px] font-semibold text-[#1d1d1f] dark:text-white tabular-nums whitespace-nowrap shrink-0">
                          {item.unit}
                        </span>
                      </div>
                      <div className="h-2.5 w-full overflow-hidden rounded-full bg-black/[0.08] dark:bg-black/60">
                        <motion.div
                          key={`${selectedChip}-${item.label}`}
                          initial={{ scaleX: 0 }}
                          whileInView={{ scaleX: normalizedScale }}
                          viewport={{ once: false, amount: 0.35 }}
                          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                          style={{ transformOrigin: 'left center' }}
                          className={`gpu-layer h-full w-full rounded-full ${
                            selectedChip === 'x4-max'
                              ? 'bg-gradient-to-r from-[#0071e3] to-[#b64400]'
                              : selectedChip === 'x4-pro'
                              ? 'bg-gradient-to-r from-[#0071e3] to-[#2997ff]'
                              : 'bg-[#0071e3]'
                          }`}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="mt-10 border-t border-black/[0.08] dark:border-white/[0.08] pt-6 flex flex-wrap items-center justify-between gap-4 text-[13px] text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
              <span className="tabular-nums">
                Memória configurável até {spec.maxMemoryGb} GB
              </span>
              <span>Litografia 3 nm · Eficiência energética contínua</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
