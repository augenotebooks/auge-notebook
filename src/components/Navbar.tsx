import { ProductCategory } from '../data/storeCatalog';
import { AugeLogo2D } from './AugeLogo2D';

interface NavbarProps {
  bagCount: number;
  onOpenConfigurator: () => void;
  onNavigateHome: () => void;
  onSelectCategory: (category: ProductCategory) => void;
  onOpenTradeIn: () => void;
}

export function Navbar({
  bagCount,
  onOpenConfigurator,
  onNavigateHome,
  onSelectCategory,
  onOpenTradeIn,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 h-[56px] w-full border-b border-black/[0.08] bg-white/85 backdrop-blur-xl supports-[backdrop-filter]:bg-white/75 dark:border-white/[0.1] dark:bg-black/80 dark:supports-[backdrop-filter]:bg-black/70">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-6 px-6">
        {/* Zone 1: Crisp 2D SVG AUGE Notebooks logo */}
        <button
          type="button"
          onClick={onNavigateHome}
          aria-label="AUGE Notebooks — Início"
          className="flex items-center whitespace-nowrap shrink-0 transition-opacity hover:opacity-85"
        >
          <AugeLogo2D className="h-10 w-auto" compact />
        </button>

        {/* Zone 2: Concise single-line inventory & trade-in navigation */}
        <nav
          aria-label="Navegação principal"
          className="hidden md:flex items-center gap-6 text-[12px] font-normal tracking-[-0.01em] text-[#424245] dark:text-[#cccccc]"
        >
          <button
            type="button"
            onClick={() => onSelectCategory('notebooks')}
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1d1d1f] dark:hover:text-white"
          >
            Notebooks
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('macbook')}
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1d1d1f] dark:hover:text-white"
          >
            MacBook
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('celulares')}
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1d1d1f] dark:hover:text-white"
          >
            Celulares
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('gamer')}
            className="whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1d1d1f] dark:hover:text-white"
          >
            Gamer
          </button>
          <button
            type="button"
            onClick={() => onSelectCategory('seminovos')}
            className="hidden lg:inline-block whitespace-nowrap shrink-0 transition-colors duration-150 hover:text-[#1d1d1f] dark:hover:text-white"
          >
            Seminovos
          </button>
          <button
            type="button"
            onClick={onOpenTradeIn}
            className="whitespace-nowrap shrink-0 font-medium text-[var(--color-deep-link)] dark:text-[var(--color-link-blue)] transition-colors duration-150 hover:underline"
          >
            Compramos seu notebook
          </button>
        </nav>

        {/* Zone 3: Primary action */}
        <button
          type="button"
          onClick={onOpenConfigurator}
          className="rounded-full bg-[var(--color-apple-blue)] px-4 py-1.5 text-[12px] font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#0077ed] active:scale-[0.98]"
        >
          {bagCount > 0 ? `Sacola (${bagCount})` : 'Comprar'}
        </button>
      </div>
    </header>
  );
}
