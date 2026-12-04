import { ASSETS } from '../data/augeCatalog';
import { StoreProduct } from '../data/storeCatalog';
import { AugeLogo2D } from './AugeLogo2D';
import { ResilientImage } from './ResilientImage';

interface HardwareVisualProps {
  product: StoreProduct;
  selectedSwatchIndex: number;
}

export function HardwareVisual({
  product,
  selectedSwatchIndex,
}: HardwareVisualProps) {
  const swatch = product.swatches[selectedSwatchIndex] ?? product.swatches[0];

  return (
    <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[20px] bg-[#dcdcdf] dark:bg-[#1e1e21]">
      <ResilientImage
        src={product.photoSrc}
        alt={product.name}
        fallbackTitle={product.name}
        className="gpu-layer h-full w-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 h-[3px] opacity-85 transition-colors duration-300"
        style={{ backgroundColor: swatch?.hex ?? '#0071e3' }}
      />
    </div>
  );
}

export function ReasonVisual({
  type,
}: {
  type: 'card' | 'education' | 'custom' | 'shipping' | 'care';
}) {
  if (type === 'card') {
    return (
      <div className="flex h-[170px] items-center justify-center pt-4">
        <svg viewBox="0 0 240 150" className="h-36 w-auto drop-shadow-lg" aria-hidden="true">
          <defs>
            <linearGradient id="augeCardGrad" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#525257" />
              <stop offset="45%" stopColor="#2c2c30" />
              <stop offset="100%" stopColor="#0f0f12" />
            </linearGradient>
          </defs>
          <g transform="rotate(-14 120 80)">
            <rect x="34" y="26" width="172" height="104" rx="14" fill="url(#augeCardGrad)" />
            <path d="M34 40 L125 26 L98 130 L34 115 Z" fill="rgba(255,255,255,0.07)" />
            <text x="52" y="114" fill="#d1d1d6" fontSize="9" fontFamily="monospace" letterSpacing="2">
              •••• 4820
            </text>
            <path
              d="M174 44 C179 49, 179 56, 174 61 M181 40 C188 47, 188 58, 181 65"
              stroke="#ffffff"
              strokeWidth="2"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        </svg>
      </div>
    );
  }

  if (type === 'education') {
    return (
      <div className="flex h-[170px] items-end justify-center gap-3 overflow-hidden pt-4">
        <img
          src={ASSETS.workstationDark}
          alt="Auge Air Educação"
          referrerPolicy="no-referrer"
          className="h-36 w-44 rounded-t-xl object-cover shadow-md"
        />
        <img
          src={ASSETS.displayXdr}
          alt="Tela Liquid XDR Educação"
          referrerPolicy="no-referrer"
          className="h-32 w-24 rounded-t-xl object-cover shadow-md"
        />
      </div>
    );
  }

  if (type === 'custom') {
    return (
      <div className="grid h-[170px] grid-cols-2 gap-2.5 pt-4">
        <img
          src={ASSETS.chassisSilver}
          alt="Acabamento Prata"
          referrerPolicy="no-referrer"
          className="h-[74px] w-full rounded-lg object-cover"
        />
        <img
          src={ASSETS.heroBlack}
          alt="Acabamento Preto Espacial"
          referrerPolicy="no-referrer"
          className="h-[74px] w-full rounded-lg object-cover"
        />
        <img
          src={ASSETS.chipSilicon}
          alt="Processador X4"
          referrerPolicy="no-referrer"
          className="h-[74px] w-full rounded-lg object-cover"
        />
        <img
          src={ASSETS.workstationDark}
          alt="Configuração Pro"
          referrerPolicy="no-referrer"
          className="h-[74px] w-full rounded-lg object-cover"
        />
      </div>
    );
  }

  if (type === 'shipping') {
    return (
      <div className="flex h-[170px] items-end justify-center overflow-hidden pt-4">
        <div className="relative flex h-36 w-40 flex-col items-center justify-center rounded-t-md border border-black/[0.08] bg-gradient-to-b from-white to-[#ececef] dark:from-[#1d1d1f] dark:to-[#111113] dark:border-white/[0.1] shadow-md">
          <div className="absolute -top-5 h-10 w-16 rounded-t-full border-4 border-[#9a9aa0] border-b-0" />
          <AugeLogo2D className="h-14 w-auto" />
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-[170px] items-center justify-center pt-4">
      <div className="flex h-28 w-28 items-center justify-center rounded-full border border-black/[0.08] bg-[#f5f5f7] dark:bg-black/40 dark:border-white/[0.1] p-4 shadow-inner">
        <AugeLogo2D className="h-14 w-auto" />
      </div>
    </div>
  );
}
