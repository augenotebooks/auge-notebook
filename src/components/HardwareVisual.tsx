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
      <div className="relative flex h-[178px] w-full items-end justify-center overflow-hidden px-3 pb-3">
        {/* Floor blue reflection */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 bottom-0 h-10 bg-gradient-to-t from-[#0071e3]/35 via-[#00a8f3]/15 to-transparent blur-md"
        />
        {/* Back card */}
        <div
          aria-hidden="true"
          className="absolute bottom-6 left-1/2 h-[108px] w-[176px] -translate-x-[56%] -rotate-[14deg] rounded-[14px] border border-white/10 bg-gradient-to-br from-[#1f2937] via-[#0b1220] to-[#050810] shadow-xl transition-transform duration-300 group-hover:-rotate-[18deg] group-hover:-translate-y-1"
        />
        {/* Front AUGE contactless card */}
        <div className="relative z-10 flex h-[112px] w-[184px] -rotate-[4deg] flex-col items-center justify-center rounded-[15px] border border-[#38bdf8]/40 bg-gradient-to-br from-[#13233d] via-[#070e1b] to-[#03060c] p-4 shadow-[0_18px_36px_-10px_rgba(0,113,227,0.55)] transition-transform duration-300 group-hover:rotate-0 group-hover:-translate-y-1.5">
          {/* Specular sheen */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-[15px] bg-[radial-gradient(circle_at_25%_20%,rgba(56,189,248,0.18),transparent_55%)]"
          />
          {/* Contactless icon */}
          <svg
            viewBox="0 0 24 24"
            aria-hidden="true"
            className="absolute top-3 right-3.5 h-4 w-4 text-[#d1d5db]"
            fill="none"
          >
            <path
              d="M8.5 16.5C10.5 14 10.5 10 8.5 7.5M12 18.5C15 14.8 15 9.2 12 5.5M15.5 20C19.5 15.2 19.5 8.8 15.5 4"
              stroke="currentColor"
              strokeWidth="1.75"
              strokeLinecap="round"
            />
          </svg>
          <img
            src="/assets/aistudio/image_1c16017f.png"
            alt="Cartão AUGE Notebooks"
            className="relative z-10 h-14 w-auto object-contain drop-shadow-[0_0_12px_rgba(0,168,243,0.45)]"
          />
        </div>
      </div>
    );
  }

  if (type === 'education') {
    return (
      <div className="relative flex h-[178px] w-full items-end justify-center gap-2 overflow-hidden px-3 pb-3">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 bottom-0 h-10 bg-gradient-to-t from-[#0071e3]/35 via-[#00a8f3]/15 to-transparent blur-md"
        />
        {/* Sleek laptop with pure black 2D AUGE screen */}
        <div className="relative z-10 flex flex-col items-center transition-transform duration-300 group-hover:-translate-y-1">
          <div className="relative flex h-[96px] w-[148px] items-center justify-center rounded-t-[10px] border-[2px] border-[#94a3b8]/70 bg-[#04060a] shadow-[0_0_24px_rgba(0,168,243,0.28)]">
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_30%_75%,rgba(0,113,227,0.38),transparent_60%)]"
            />
            <img
              src="/assets/aistudio/image_1c16017f.png"
              alt="Notebook com logo AUGE"
              className="relative z-10 h-11 w-auto object-contain drop-shadow-[0_0_10px_rgba(0,168,243,0.45)]"
            />
          </div>
          <div className="h-[7px] w-[170px] rounded-b-md bg-gradient-to-b from-[#cbd5e1] via-[#64748b] to-[#1e293b] shadow-[0_6px_14px_rgba(0,113,227,0.55)]" />
        </div>

        {/* Glowing circular trade-in arrows */}
        <svg
          viewBox="0 0 64 64"
          fill="none"
          aria-hidden="true"
          className="relative z-10 mb-5 h-14 w-14 shrink-0 text-[#38bdf8] drop-shadow-[0_0_14px_rgba(0,168,243,0.8)] transition-transform duration-500 group-hover:rotate-90"
        >
          <path
            d="M16 24C19 16.5 26 12 34 12C43 12 50 17.8 52 26"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M56 20L52.2 27.5L44.5 23.5"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M48 40C45 47.5 38 52 30 52C21 52 14 46.2 12 38"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
          />
          <path
            d="M8 44L11.8 36.5L19.5 40.5"
            stroke="currentColor"
            strokeWidth="3.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </div>
    );
  }

  if (type === 'custom') {
    return (
      <div className="relative flex h-[178px] w-full items-center justify-center overflow-hidden px-4 pb-2">
        {/* Subtle PCB traces backdrop */}
        <svg
          viewBox="0 0 260 150"
          fill="none"
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 h-full w-full opacity-55"
        >
          <path
            d="M0 110 H70 L95 85 H165 L190 110 H260 M0 55 H60 L82 72 M260 50 H195 L175 70 M40 150 V120 L70 95 M220 150 V118 L190 95"
            stroke="#1d4ed8"
            strokeWidth="1.2"
          />
          <circle cx="60" cy="55" r="2.5" fill="#00a8f3" />
          <circle cx="195" cy="50" r="2.5" fill="#00a8f3" />
          <circle cx="40" cy="120" r="2.5" fill="#00a8f3" />
          <circle cx="220" cy="118" r="2.5" fill="#00a8f3" />
        </svg>
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-4 bottom-0 h-12 bg-gradient-to-t from-[#0071e3]/35 via-[#00a8f3]/15 to-transparent blur-md"
        />

        {/* Metallic blue-rimmed verification chip */}
        <div className="relative z-10 flex h-[96px] w-[108px] items-center justify-center rounded-[20px] border-2 border-[#38bdf8]/80 bg-gradient-to-b from-[#1e293b] via-[#09101d] to-[#04070e] shadow-[0_14px_34px_-6px_rgba(0,168,243,0.75),inset_0_1px_0_rgba(255,255,255,0.28)] transition-transform duration-300 group-hover:scale-105">
          <div className="flex h-[74px] w-[86px] items-center justify-center rounded-[14px] border border-[#00a8f3]/50 bg-[#050b16] shadow-inner">
            <svg
              viewBox="0 0 40 40"
              fill="none"
              aria-hidden="true"
              className="h-10 w-10 text-[#38bdf8] drop-shadow-[0_0_12px_rgba(56,189,248,0.9)]"
            >
              <path
                d="M9 20.5L16.5 28L31 13"
                stroke="currentColor"
                strokeWidth="3.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-[178px] w-full items-end justify-center overflow-hidden px-4 pb-3">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-4 bottom-0 h-12 bg-gradient-to-t from-[#0071e3]/40 via-[#00a8f3]/18 to-transparent blur-md"
      />
      {/* Matte luxury shopping bag with AUGE logo */}
      <div className="relative z-10 flex flex-col items-center transition-transform duration-300 group-hover:-translate-y-1.5">
        <div className="h-7 w-14 rounded-t-full border-[3.5px] border-[#94a3b8] border-b-0 shadow-[0_-2px_8px_rgba(56,189,248,0.25)]" />
        <div className="relative -mt-1 flex h-[116px] w-[124px] items-center justify-center rounded-b-[10px] rounded-t-[4px] border border-white/15 bg-gradient-to-b from-[#171d27] via-[#0b0f17] to-[#05070b] shadow-[0_18px_36px_-10px_rgba(0,113,227,0.65)]">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-y-0 left-0 w-3 bg-gradient-to-r from-white/[0.06] to-transparent"
          />
          <img
            src="/assets/aistudio/image_1c16017f.png"
            alt="Sacola AUGE Notebooks"
            className="relative z-10 h-14 w-auto object-contain drop-shadow-[0_0_12px_rgba(0,168,243,0.45)]"
          />
        </div>
      </div>
    </div>
  );
}
