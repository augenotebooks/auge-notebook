import { useRef, useState } from 'react';
import { motion, useTransform } from 'motion/react';
import { ASSETS, GlassOption } from '../data/augeCatalog';
import { useSmoothScrollProgress } from '../hooks/useSmoothScrollMotion';
import { ResilientImage } from './ResilientImage';

export function DisplayCinemaSection() {
  const [glass, setGlass] = useState<GlassOption>('standard');

  const sectionRef = useRef<HTMLElement>(null);
  const smoothScroll = useSmoothScrollProgress(sectionRef, [
    'start end',
    'center center',
  ]);

  const theaterScale = useTransform(smoothScroll, [0, 1], [0.89, 1]);
  const theaterY = useTransform(smoothScroll, [0, 1], [44, 0]);
  const screenZoom = useTransform(smoothScroll, [0, 1], [1.07, 1]);

  return (
    <section
      ref={sectionRef}
      id="tela-xdr"
      className="contain-section bg-white dark:bg-black py-28 md:py-36 px-6"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="mx-auto max-w-3xl text-center">
          <p className="mb-3 text-[17px] font-medium text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
            Tela Liquid XDR
          </p>
          <h2 className="font-display text-[40px] sm:text-[56px] md:text-[64px] font-semibold leading-[1.06] tracking-[-0.03em] text-gradient-adaptive">
            Brilho solar. Precisão de referência.
          </h2>
          <p className="mt-5 text-[18px] sm:text-[21px] leading-[1.45] text-[#424245] dark:text-[#a1a1a6]">
            Trabalhe ao ar livre sob sol direto com até 1000 nits sustentados em SDR e 1600 nits de pico em HDR. Agora com opção de vidro Nano-Texture gravado em escala nanométrica para eliminar reflexos sem perder contraste.
          </p>

          <div
            role="tablist"
            aria-label="Tipo de vidro da tela"
            className="mt-10 inline-flex items-center gap-1 rounded-full border border-black/[0.08] bg-[var(--color-silk)] dark:border-white/[0.12] dark:bg-[var(--color-charcoal)] p-1.5"
          >
            <button
              role="tab"
              aria-selected={glass === 'standard'}
              type="button"
              onClick={() => setGlass('standard')}
              className={`rounded-full px-5 py-2.5 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                glass === 'standard'
                  ? 'bg-[#1d1d1f] text-white dark:bg-[#f5f5f7] dark:text-[#1d1d1f]'
                  : 'text-[#424245] hover:text-[#1d1d1f] dark:text-[#cccccc] dark:hover:text-white'
              }`}
            >
              Vidro Padrão
            </button>
            <button
              role="tab"
              aria-selected={glass === 'nano-texture'}
              type="button"
              onClick={() => setGlass('nano-texture')}
              className={`rounded-full px-5 py-2.5 text-[14px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                glass === 'nano-texture'
                  ? 'bg-[#1d1d1f] text-white dark:bg-[#f5f5f7] dark:text-[#1d1d1f]'
                  : 'text-[#424245] hover:text-[#1d1d1f] dark:text-[#cccccc] dark:hover:text-white'
              }`}
            >
              Vidro Nano-Texture
            </button>
          </div>
        </div>

        <motion.div
          style={{ scale: theaterScale, y: theaterY }}
          className="gpu-layer relative mt-14 overflow-hidden rounded-[var(--radius-card)] border border-black/[0.08] dark:border-white/[0.08] bg-black"
        >
          <div className="relative aspect-[16/9] w-full overflow-hidden">
            <motion.div
              style={{ scale: screenZoom }}
              className="gpu-layer h-full w-full"
            >
              <ResilientImage
                src={ASSETS.displayXdr}
                alt="Tela Liquid XDR do Auge Pro exibindo fotografia HDR de montanhas vulcânicas"
                fallbackTitle="Tela Liquid XDR"
                className="h-full w-full object-cover"
              />
            </motion.div>
            <div
              aria-hidden="true"
              className={`pointer-events-none absolute inset-0 transition-opacity duration-300 ${
                glass === 'standard' ? 'opacity-100' : 'opacity-15'
              }`}
              style={{
                background:
                  'linear-gradient(125deg, rgba(255,255,255,0.14) 0%, rgba(255,255,255,0.03) 28%, transparent 55%)',
              }}
            />
          </div>

          <div className="grid grid-cols-2 gap-6 border-t border-white/[0.08] bg-[var(--color-charcoal)] px-8 py-8 sm:grid-cols-4 sm:px-12">
            <div>
              <p className="text-[12px] text-[var(--color-ash-gray)]">Brilho de pico HDR</p>
              <p className="mt-1 font-display text-[26px] font-semibold tracking-[-0.02em] text-white tabular-nums">
                1.600 nits
              </p>
            </div>
            <div>
              <p className="text-[12px] text-[var(--color-ash-gray)]">Taxa de contraste</p>
              <p className="mt-1 font-display text-[26px] font-semibold tracking-[-0.02em] text-white tabular-nums">
                1.000.000:1
              </p>
            </div>
            <div>
              <p className="text-[12px] text-[var(--color-ash-gray)]">Atualização adaptativa</p>
              <p className="mt-1 font-display text-[26px] font-semibold tracking-[-0.02em] text-white tabular-nums">
                Até 120 Hz
              </p>
            </div>
            <div>
              <p className="text-[12px] text-[var(--color-ash-gray)]">
                {glass === 'nano-texture' ? 'Dispersão de reflexo' : 'Espectro de cor'}
              </p>
              <p className="mt-1 font-display text-[26px] font-semibold tracking-[-0.02em] text-[var(--color-link-blue)] tabular-nums">
                {glass === 'nano-texture' ? '-92% brilho' : '100% DCI-P3'}
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  );
}
