import { Moon, Sun } from 'lucide-react';
import { ProductCategory } from '../data/storeCatalog';
import { AugeLogo2D } from './AugeLogo2D';

interface NavbarProps {
  bagCount: number;
  theme: 'white' | 'cinema';
  onChangeTheme: (theme: 'white' | 'cinema') => void;
  onOpenConfigurator: () => void;
  onNavigateHome: () => void;
  onSelectCategory: (category: ProductCategory) => void;
  onOpenTradeIn: () => void;
}

export function Navbar({
  bagCount,
  theme,
  onChangeTheme,
  onOpenConfigurator,
  onNavigateHome,
  onSelectCategory,
  onOpenTradeIn,
}: NavbarProps) {
  return (
    <header className="sticky top-0 z-40 h-[56px] w-full border-b border-black/[0.08] bg-white/90 backdrop-blur-xl supports-[backdrop-filter]:bg-white/80 dark:border-white/[0.1] dark:bg-black/85 dark:supports-[backdrop-filter]:bg-black/75">
      <div className="mx-auto flex h-full max-w-[1280px] items-center justify-between gap-4 px-4 sm:px-6">
        {/* Zone 1: Clean Compact Emblem */}
        <button
          type="button"
          onClick={onNavigateHome}
          aria-label="AUGE Notebooks — Início"
          className="flex items-center whitespace-nowrap shrink-0 transition-opacity hover:opacity-85"
        >
          <AugeLogo2D className="h-9 w-auto" compact />
        </button>

        {/* Zone 2: Concise Centered Navigation Links */}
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

        {/* Zone 3: Theme Switcher + Primary Action */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div
            role="group"
            aria-label="Alternar tema"
            className="hidden sm:inline-flex items-center rounded-full border border-black/[0.08] bg-[var(--color-silk)] dark:border-white/[0.12] dark:bg-[var(--color-charcoal)] p-0.5"
          >
            <button
              type="button"
              onClick={() => onChangeTheme('white')}
              aria-label="Design White"
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 ${
                theme === 'white'
                  ? 'bg-white text-[#1d1d1f] shadow-xs'
                  : 'text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-white'
              }`}
            >
              <Sun className="h-3 w-3" aria-hidden="true" />
              White
            </button>
            <button
              type="button"
              onClick={() => onChangeTheme('cinema')}
              aria-label="Design Cinema"
              className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium whitespace-nowrap transition-colors duration-150 ${
                theme === 'cinema'
                  ? 'bg-[#f5f5f7] text-[#1d1d1f]'
                  : 'text-[#6e6e73] hover:text-[#1d1d1f] dark:text-[#a1a1a6] dark:hover:text-white'
              }`}
            >
              <Moon className="h-3 w-3" aria-hidden="true" />
              Cinema
            </button>
          </div>

          <button
            type="button"
            onClick={onOpenConfigurator}
            className="rounded-full bg-[var(--color-apple-blue)] px-4 py-1.5 text-[12px] font-medium text-white whitespace-nowrap shrink-0 transition-colors duration-150 hover:bg-[#0077ed] active:scale-[0.98]"
          >
            {bagCount > 0 ? `Sacola (${bagCount})` : 'Comprar'}
          </button>
        </div>
      </div>
    </header>
  );
}
