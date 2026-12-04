import { useRef, useState } from 'react';
import { motion, useTransform } from 'motion/react';
import {
  ASSETS,
  FinishId,
  formatBRL,
  MODELS,
  ScreenSize,
} from '../data/augeCatalog';
import { useSmoothScrollProgress } from '../hooks/useSmoothScrollMotion';
import { ResilientImage } from './ResilientImage';

interface CompareAndBuySectionProps {
  onSelectModel: (size: ScreenSize, finish: FinishId) => void;
}

export function CompareAndBuySection({
  onSelectModel,
}: CompareAndBuySectionProps) {
  const [finishes, setFinishes] = useState<Record<ScreenSize, FinishId>>({
    '14': 'space-black',
    '16': 'titanium-silver',
  });

  const sectionRef = useRef<HTMLElement>(null);
  const smoothScroll = useSmoothScrollProgress(sectionRef, [
    'start end',
    'center center',
  ]);

  const cardY = useTransform(smoothScroll, [0, 1], [36, 0]);
  const cardScale = useTransform(smoothScroll, [0, 1], [0.97, 1]);

  const sizes: ScreenSize[] = ['14', '16'];

  return (
    <section
      ref={sectionRef}
      id="comparar"
      className="contain-section bg-[var(--color-silk)] text-[var(--color-charcoal)] dark:bg-[var(--color-charcoal)] dark:text-[#f5f5f7] py-28 md:py-36 px-6"
    >
      <div className="mx-auto max-w-[1200px]">
        <div className="mx-auto max-w-2xl text-center">
          <p className="mb-3 text-[17px] font-medium text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
            Escolha seu formato
          </p>
          <h2 className="font-display text-[40px] sm:text-[52px] font-semibold leading-[1.07] tracking-[-0.03em] text-[#1d1d1f] dark:text-white">
            Qual Auge Pro é o ideal para você?
          </h2>
        </div>

        <motion.div
          style={{ y: cardY, scale: cardScale }}
          className="gpu-layer mt-16 grid grid-cols-1 gap-8 md:grid-cols-2"
        >
          {sizes.map((size) => {
            const model = MODELS[size];
            const activeFinish = finishes[size];
            const imageSrc =
              activeFinish === 'space-black'
                ? ASSETS.heroBlack
                : ASSETS.chassisSilver;

            return (
              <article
                key={size}
                className="gpu-layer flex flex-col justify-between overflow-hidden rounded-[var(--radius-card)] border border-black/[0.06] bg-white dark:border-white/[0.08] dark:bg-[#0c0c0e] p-8 sm:p-10 transition-transform duration-200 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1"
              >
                <div>
                  <div className="overflow-hidden rounded-2xl bg-black">
                    <ResilientImage
                      src={imageSrc}
                      alt={`${model.title} em acabamento ${
                        activeFinish === 'space-black'
                          ? 'Preto Espacial'
                          : 'Prata Titânio'
                      }`}
                      fallbackTitle={model.title}
                      darkSurface={activeFinish === 'space-black'}
                      className="gpu-layer aspect-[16/10] w-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] hover:scale-[1.03]"
                    />
                  </div>

                  <div className="mt-6 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-2.5">
                      <button
                        type="button"
                        aria-label={`Selecionar Preto Espacial para ${model.title}`}
                        onClick={() =>
                          setFinishes((prev) => ({ ...prev, [size]: 'space-black' }))
                        }
                        className={`h-6 w-6 rounded-full bg-[#1d1d1f] border border-white/20 transition-transform duration-150 ${
                          activeFinish === 'space-black'
                            ? 'ring-2 ring-[var(--color-apple-blue)] ring-offset-2 dark:ring-offset-[#0c0c0e]'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                      />
                      <button
                        type="button"
                        aria-label={`Selecionar Prata Titânio para ${model.title}`}
                        onClick={() =>
                          setFinishes((prev) => ({
                            ...prev,
                            [size]: 'titanium-silver',
                          }))
                        }
                        className={`h-6 w-6 rounded-full border border-black/15 bg-[#dcdce0] transition-transform duration-150 ${
                          activeFinish === 'titanium-silver'
                            ? 'ring-2 ring-[var(--color-apple-blue)] ring-offset-2 dark:ring-offset-[#0c0c0e]'
                            : 'opacity-75 hover:opacity-100'
                        }`}
                      />
                    </div>
                    <span className="text-[13px] text-[#6e6e73] dark:text-[var(--color-ash-gray)]">
                      {activeFinish === 'space-black'
                        ? 'Preto Espacial'
                        : 'Prata Titânio'}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-[32px] font-semibold tracking-[-0.02em] text-[#1d1d1f] dark:text-white">
                    {model.title}
                  </h3>
                  <p className="mt-1.5 text-[17px] text-[#424245] dark:text-[#a1a1a6]">
                    {model.subtitle}
                  </p>

                  <p className="mt-5 font-display text-[24px] font-semibold text-[#1d1d1f] dark:text-white tabular-nums">
                    A partir de {formatBRL(model.basePrice)}
                  </p>
                  <p className="mt-0.5 text-[13px] text-[#6e6e73] dark:text-[var(--color-ash-gray)] tabular-nums">
                    ou em até 12x de {formatBRL(Math.round(model.basePrice / 12))} sem juros
                  </p>

                  <dl className="mt-8 divide-y divide-black/[0.08] border-t border-black/[0.08] dark:divide-white/[0.08] dark:border-white/[0.08] text-[14px]">
                    <div className="flex justify-between gap-4 py-3">
                      <dt className="text-[#6e6e73] dark:text-[var(--color-ash-gray)]">Tela</dt>
                      <dd className="text-right font-medium text-[#1d1d1f] dark:text-[#f5f5f7] tabular-nums">
                        {model.displayRes}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-3">
                      <dt className="text-[#6e6e73] dark:text-[var(--color-ash-gray)]">Bateria</dt>
                      <dd className="text-right font-medium text-[#1d1d1f] dark:text-[#f5f5f7] tabular-nums">
                        {model.battery}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-3">
                      <dt className="text-[#6e6e73] dark:text-[var(--color-ash-gray)]">Dimensões</dt>
                      <dd className="text-right font-medium text-[#1d1d1f] dark:text-[#f5f5f7] tabular-nums">
                        {model.dimensions}
                      </dd>
                    </div>
                    <div className="flex justify-between gap-4 py-3">
                      <dt className="text-[#6e6e73] dark:text-[var(--color-ash-gray)]">Peso</dt>
                      <dd className="text-right font-medium text-[#1d1d1f] dark:text-[#f5f5f7] tabular-nums">
                        {model.weight}
                      </dd>
                    </div>
                  </dl>
                </div>

                <div className="mt-8 pt-4">
                  <button
                    type="button"
                    onClick={() => onSelectModel(size, activeFinish)}
                    className="w-full rounded-full bg-[var(--color-apple-blue)] py-3.5 px-6 text-[16px] font-medium text-white transition-colors duration-150 hover:bg-[#0077ed]"
                  >
                    Configurar {model.title}
                  </button>
                </div>
              </article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}
