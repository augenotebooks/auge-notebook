import { useRef, useState } from 'react';
import { motion, useTransform } from 'motion/react';
import { ASSETS, FinishId, PORT_HOTSPOTS } from '../data/augeCatalog';
import { useSmoothScrollProgress } from '../hooks/useSmoothScrollMotion';
import { ResilientImage } from './ResilientImage';

export function EngineeringLightSection() {
  const [previewFinish, setPreviewFinish] = useState<FinishId>('titanium-silver');
  const [selectedPortId, setSelectedPortId] = useState<string>(PORT_HOTSPOTS[1].id);

  const sectionRef = useRef<HTMLElement>(null);
  const smoothScroll = useSmoothScrollProgress(sectionRef, [
    'start end',
    'end start',
  ]);

  const chassisImageScale = useTransform(smoothScroll, [0, 0.6], [1.08, 1]);
  const chassisImageY = useTransform(smoothScroll, [0, 1], [24, -24]);
  const bentoY = useTransform(smoothScroll, [0.15, 0.55], [32, 0]);
  const bentoOpacity = useTransform(smoothScroll, [0.15, 0.45], [0.6, 1]);

  const activePort =
    PORT_HOTSPOTS.find((port) => port.id === selectedPortId) ?? PORT_HOTSPOTS[0];

  return (
    <section
      ref={sectionRef}
      id="chassi"
      className="contain-section bg-[var(--color-silk)] text-[var(--color-charcoal)] dark:bg-[var(--color-charcoal)] dark:text-[#f5f5f7] py-28 md:py-36 px-6"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between">
            <div>
              <p className="mb-3 text-[17px] font-medium text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                Engenharia industrial
              </p>
              <h2 className="font-display text-[38px] sm:text-[48px] md:text-[54px] font-semibold leading-[1.06] tracking-[-0.03em] text-gradient-adaptive">
                Fresado em bloco único. Feito para durar décadas.
              </h2>
              <p className="mt-5 text-[18px] leading-[1.48] text-[#424245] dark:text-[#a1a1a6]">
                Cada chassi nasce de um bloco sólido de alumínio aeroespacial 100% reciclado, submetido a microjateamento de precisão e selagem anodizada de alta dureza.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-black/[0.08] dark:border-white/[0.08]">
              <p className="mb-3 text-[13px] font-medium text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                Visualizar acabamento
              </p>
              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setPreviewFinish('titanium-silver')}
                  className={`flex items-center gap-2.5 rounded-full border px-4 py-2 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    previewFinish === 'titanium-silver'
                      ? 'border-[#1d1d1f] bg-[#1d1d1f] text-white dark:border-[#f5f5f7] dark:bg-[#f5f5f7] dark:text-[#1d1d1f]'
                      : 'border-black/15 bg-white text-[#1d1d1f] hover:border-black/35 dark:border-white/15 dark:bg-black/40 dark:text-[#f5f5f7] dark:hover:border-white/35'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-3.5 rounded-full border border-black/15 bg-[#d9dce0]"
                  />
                  Prata Titânio
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewFinish('space-black')}
                  className={`flex items-center gap-2.5 rounded-full border px-4 py-2 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                    previewFinish === 'space-black'
                      ? 'border-[#1d1d1f] bg-[#1d1d1f] text-white dark:border-[#f5f5f7] dark:bg-[#f5f5f7] dark:text-[#1d1d1f]'
                      : 'border-black/15 bg-white text-[#1d1d1f] hover:border-black/35 dark:border-white/15 dark:bg-black/40 dark:text-[#f5f5f7] dark:hover:border-white/35'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className="h-3.5 w-3.5 rounded-full border border-black/20 bg-[#1d1d1f]"
                  />
                  Preto Espacial
                </button>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 overflow-hidden rounded-[var(--radius-card)] border border-black/[0.06] bg-white dark:border-white/[0.08] dark:bg-black">
            <motion.div
              style={{ scale: chassisImageScale, y: chassisImageY }}
              className="gpu-layer h-full w-full"
            >
              <ResilientImage
                src={
                  previewFinish === 'titanium-silver'
                    ? ASSETS.chassisSilver
                    : ASSETS.workstationDark
                }
                alt={
                  previewFinish === 'titanium-silver'
                    ? 'Perfil lateral do Auge Pro em Prata Titânio sobre superfície clara'
                    : 'Auge Pro em Preto Espacial sobre bancada escura minimalista'
                }
                fallbackTitle="Chassi Unibody AUGE"
                darkSurface={previewFinish === 'space-black'}
                className="aspect-[4/3] w-full object-cover lg:h-full"
              />
            </motion.div>
          </div>
        </div>

        <motion.div
          style={{ y: bentoY, opacity: bentoOpacity }}
          className="gpu-layer mt-8 grid grid-cols-1 gap-8 lg:grid-cols-12"
        >
          <div className="lg:col-span-7 flex flex-col justify-between rounded-[var(--radius-card)] border border-black/[0.06] bg-white dark:border-white/[0.08] dark:bg-[#0c0c0e] p-8 sm:p-10">
            <div>
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h3 className="font-display text-[26px] sm:text-[28px] font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-white">
                  Conectividade sem adaptadores.
                </h3>
                <span className="text-[13px] font-medium text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                  Toque em uma porta para inspecionar
                </span>
              </div>

              <div className="mt-8 rounded-2xl bg-[var(--color-silk)] dark:bg-[#1d1d1f] px-4 py-8 sm:px-8">
                <div className="relative mx-auto max-w-[560px]">
                  <svg
                    viewBox="0 0 560 76"
                    className="w-full h-auto"
                    role="img"
                    aria-label="Diagrama lateral de portas do Auge Pro"
                  >
                    <rect
                      x="12"
                      y="20"
                      width="244"
                      height="32"
                      rx="7"
                      className="fill-[#e5e5ea] stroke-[#c7c7cc] dark:fill-[#2c2c2e] dark:stroke-[#48484a]"
                      strokeWidth="1.5"
                    />
                    <rect
                      x="304"
                      y="20"
                      width="244"
                      height="32"
                      rx="7"
                      className="fill-[#e5e5ea] stroke-[#c7c7cc] dark:fill-[#2c2c2e] dark:stroke-[#48484a]"
                      strokeWidth="1.5"
                    />
                    <text
                      x="134"
                      y="68"
                      textAnchor="middle"
                      className="fill-[#6e6e73] dark:fill-[#a1a1a6]"
                      fontSize="11"
                      fontWeight="500"
                    >
                      Lateral esquerda
                    </text>
                    <text
                      x="426"
                      y="68"
                      textAnchor="middle"
                      className="fill-[#6e6e73] dark:fill-[#a1a1a6]"
                      fontSize="11"
                      fontWeight="500"
                    >
                      Lateral direita
                    </text>

                    <rect x="64" y="31" width="26" height="10" rx="2.5" className="fill-[#1d1d1f] dark:fill-[#000000]" />
                    <rect x="132" y="32" width="18" height="8" rx="4" className="fill-[#1d1d1f] dark:fill-[#000000]" />
                    <rect x="160" y="32" width="18" height="8" rx="4" className="fill-[#1d1d1f] dark:fill-[#000000]" />
                    <circle cx="218" cy="36" r="5" className="fill-[#1d1d1f] dark:fill-[#000000]" />

                    <rect x="344" y="31" width="28" height="10" rx="2" className="fill-[#1d1d1f] dark:fill-[#000000]" />
                    <rect x="416" y="32" width="18" height="8" rx="4" className="fill-[#1d1d1f] dark:fill-[#000000]" />
                    <rect x="470" y="32" width="38" height="7" rx="1.5" className="fill-[#1d1d1f] dark:fill-[#000000]" />
                  </svg>

                  <div className="mt-4 flex flex-wrap gap-2">
                    {PORT_HOTSPOTS.map((port) => {
                      const active = port.id === activePort.id;
                      return (
                        <button
                          key={port.id}
                          type="button"
                          onClick={() => setSelectedPortId(port.id)}
                          className={`rounded-full px-3.5 py-1.5 text-[12px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                            active
                              ? 'bg-[var(--color-apple-blue)] text-white'
                              : 'bg-white text-[#1d1d1f] border border-black/10 hover:border-black/30 dark:bg-black/50 dark:text-[#f5f5f7] dark:border-white/10 dark:hover:border-white/30'
                          }`}
                        >
                          {port.name}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-2 border-t border-black/[0.08] dark:border-white/[0.08] pt-6 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[13px] font-medium text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                  Lateral {activePort.side} ·{' '}
                  <span className="text-[var(--color-deep-link)] dark:text-[var(--color-link-blue)] tabular-nums">
                    {activePort.spec}
                  </span>
                </p>
                <p className="mt-1 text-[16px] font-medium text-[#1d1d1f] dark:text-white">
                  {activePort.detail}
                </p>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 flex flex-col justify-between rounded-[var(--radius-card)] border border-black/[0.06] bg-white dark:border-white/[0.08] dark:bg-[#0c0c0e] p-8 sm:p-10">
            <div>
              <p className="text-[14px] font-medium text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                Autonomia e acústica
              </p>
              <h3 className="mt-2 font-display text-[36px] sm:text-[42px] font-semibold leading-[1.08] tracking-[-0.025em] text-[#1d1d1f] dark:text-white tabular-nums">
                24 horas longe da tomada.
              </h3>
              <p className="mt-4 text-[17px] leading-[1.5] text-[#424245] dark:text-[#a1a1a6]">
                A maior duração de bateria já vista em um notebook profissional. E graças à câmara de vapor de dupla fase, as ventoinhas permanecem desligadas na maior parte do dia.
              </p>
            </div>

            <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-black/[0.08] dark:border-white/[0.08] pt-6">
              <div>
                <dt className="text-[13px] text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                  Recarga rápida
                </dt>
                <dd className="mt-1 font-display text-[26px] font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-white tabular-nums">
                  50% em 30m
                </dd>
              </div>
              <div>
                <dt className="text-[13px] text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                  Ruído em uso leve
                </dt>
                <dd className="mt-1 font-display text-[26px] font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-white tabular-nums">
                  0 dB
                </dd>
              </div>
            </dl>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
