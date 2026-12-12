import { useState } from 'react';
import { Menu, Search, ShoppingCart, User, X } from 'lucide-react';
import {
  buildWhatsAppLink,
  ProductCategory,
  WHATSAPP_DISPLAY,
} from '../data/storeCatalog';
import type { AuthUser } from '../types/catalog';
import {
  AppPage,
  getCategoryPath,
  isModifiedMouseEvent,
  ROUTE_PATHS,
} from '../utils/navigation';
import { WhatsAppIcon } from './WhatsAppIcon';

interface NavbarProps {
  activePage: AppPage;
  activeCategory: ProductCategory;
  cartCount: number;
  currentUser: AuthUser | null;
  onOpenCart: () => void;
  lightTheme: boolean;
  onToggleTheme: () => void;
  onOpenSearch: () => void;
  onOpenAccount: () => void;
  onNavigatePath: (path: string) => void;
}

const NAV_LINKS: {
  label: string;
  href: string;
  category?: ProductCategory;
  page: AppPage;
}[] = [
  { label: 'Loja', href: ROUTE_PATHS.store, category: 'all', page: 'store' },
  {
    label: 'Notebooks',
    href: getCategoryPath('notebooks'),
    category: 'notebooks',
    page: 'store',
  },
  {
    label: 'Apple',
    href: getCategoryPath('macbook'),
    category: 'macbook',
    page: 'store',
  },
  {
    label: 'Computadores',
    href: getCategoryPath('computadores'),
    category: 'computadores',
    page: 'store',
  },
  {
    label: 'Monitores',
    href: getCategoryPath('monitores'),
    category: 'monitores',
    page: 'store',
  },
  {
    label: 'Impressoras',
    href: getCategoryPath('impressoras'),
    category: 'impressoras',
    page: 'store',
  },
  {
    label: 'Acessórios',
    href: getCategoryPath('acessorios'),
    category: 'acessorios',
    page: 'store',
  },
  {
    label: 'Assistência',
    href: ROUTE_PATHS.assistance,
    page: 'assistance',
  },
];

export function Navbar({
  activePage,
  activeCategory,
  cartCount,
  currentUser,
  onOpenCart,
  lightTheme,
  onToggleTheme,
  onOpenSearch,
  onOpenAccount,
  onNavigatePath,
}: NavbarProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isNavItemActive = (item: (typeof NAV_LINKS)[number]) => {
    if (item.page === 'assistance') return activePage === 'assistance';
    if (item.page === 'store' && activePage === 'store') {
      return (item.category ?? 'all') === activeCategory;
    }
    return false;
  };

  const whatsappHref = buildWhatsAppLink(
    'Olá, equipe AUGE Notebooks! Gostaria de atendimento pelo WhatsApp.'
  );

  return (
    <header className="sticky top-0 z-40 w-full bg-[#05070b]/85 backdrop-blur-xl supports-[backdrop-filter]:bg-[#05070b]/78 border-b border-white/[0.04]">
      <div className="mx-auto flex h-[64px] sm:h-[78px] max-w-[1380px] items-center justify-between gap-3 px-4 sm:px-8">
        {/* Left: Official AUGE Notebooks Emblem */}
        <a
          href={ROUTE_PATHS.home}
          onClick={(e) => {
            if (isModifiedMouseEvent(e)) return;
            e.preventDefault();
            setMobileMenuOpen(false);
            onNavigatePath(ROUTE_PATHS.home);
          }}
          aria-label="AUGE Notebooks — Início"
          className="flex items-center shrink-0 transition-opacity hover:opacity-90"
        >
          <img
            src="/assets/aistudio/image_1c16017f.png"
            alt="AUGE Notebooks"
            className="h-[38px] sm:h-[52px] w-auto object-contain drop-shadow-[0_0_14px_rgba(0,168,243,0.32)]"
          />
        </a>

        {/* Center: Floating Glass Pill Navigation Bar */}
        <nav
          aria-label="Navegação principal"
          className="hidden xl:flex items-center gap-5 rounded-full border border-white/[0.08] bg-[#0c1118]/90 px-5 py-1.5 shadow-[0_10px_32px_rgba(0,0,0,0.45)] backdrop-blur-2xl"
        >
          {NAV_LINKS.map((item) => {
            const active = isNavItemActive(item);
            return (
              <a
                key={item.label}
                href={item.href}
                onClick={(e) => {
                  if (isModifiedMouseEvent(e)) return;
                  e.preventDefault();
                  setMobileMenuOpen(false);
                  onNavigatePath(item.href);
                }}
                aria-current={active ? 'page' : undefined}
                className={`text-[13px] tracking-[-0.01em] whitespace-nowrap shrink-0 transition-colors duration-150 ${
                  active
                    ? 'font-semibold text-[#00a8f3]'
                    : 'font-normal text-[#d6dae0] hover:text-white'
                }`}
              >
                {item.label}
              </a>
            );
          })}

          <a
            href={ROUTE_PATHS.tradeIn}
            onClick={(e) => {
              if (isModifiedMouseEvent(e)) return;
              e.preventDefault();
              setMobileMenuOpen(false);
              onNavigatePath(ROUTE_PATHS.tradeIn);
            }}
            aria-current={activePage === 'trade-in' ? 'page' : undefined}
            className={`ml-1 rounded-full border px-4 py-1.5 text-[12.5px] font-medium whitespace-nowrap shrink-0 transition-all duration-150 active:scale-[0.98] ${
              activePage === 'trade-in'
                ? 'border-[#00a8f3] bg-[#0071e3] text-white shadow-[0_0_16px_rgba(0,113,227,0.5)]'
                : 'border-[#0071e3]/85 bg-[#0071e3]/[0.08] text-[#f5f5f7] hover:bg-[#0071e3]/25 hover:border-[#00a8f3]'
            }`}
          >
            Compramos seu Notebook
          </a>
        </nav>

        {/* Right: Search, Login/Account, Cart & Blue WhatsApp Icon Button */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          <button type="button" onClick={onToggleTheme} aria-pressed={lightTheme}
            aria-label="Modo claro" className="auge-theme-switch rounded-full px-2 py-1 text-sm">
            {lightTheme ? '☾' : '☀'}
          </button>
          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Buscar produtos"
            className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[#e5e7eb] transition-colors hover:bg-white/[0.08] hover:text-white"
          >
            <Search
              className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px] stroke-[1.75]"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={onOpenAccount}
            aria-label={
              currentUser ? `Conta: ${currentUser.name}` : 'Entrar ou cadastrar'
            }
            className={`relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full transition-colors hover:bg-white/[0.08] ${
              currentUser
                ? 'border border-[#00a8f3]/70 bg-[#0071e3]/15 text-[#7dd3fc]'
                : 'text-[#e5e7eb] hover:text-white'
            }`}
          >
            <User
              className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px] stroke-[1.75]"
              aria-hidden="true"
            />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label={`Carrinho (${cartCount} itens)`}
            className="relative flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-[#e5e7eb] transition-colors hover:bg-white/[0.08] hover:text-white"
          >
            <ShoppingCart
              className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px] stroke-[1.75]"
              aria-hidden="true"
            />
            {cartCount > 0 && (
              <span className="absolute -top-0.5 -right-0.5 flex h-[16px] min-w-[16px] sm:h-[17px] sm:min-w-[17px] items-center justify-center rounded-full bg-[#0071e3] px-1 text-[10px] font-bold leading-none text-white tabular-nums shadow-[0_0_10px_rgba(0,113,227,0.7)]">
                {cartCount}
              </span>
            )}
          </button>

          <a
            href={whatsappHref}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Falar no WhatsApp ${WHATSAPP_DISPLAY}`}
            className="flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full bg-[#0071e3] text-white shadow-[0_0_16px_rgba(0,113,227,0.55)] transition-all hover:scale-105 hover:bg-[#0077ed]"
          >
            <WhatsAppIcon className="h-[18px] w-[18px] sm:h-[19px] sm:w-[19px]" />
          </a>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
            className="ml-0.5 flex xl:hidden h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-white/[0.1] bg-[#0c1118] text-[#f5f5f7] transition-colors hover:bg-white/[0.1]"
          >
            {mobileMenuOpen ? (
              <X className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Menu className="h-4 w-4" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {/* Responsive Drawer Menu (< xl) */}
      {mobileMenuOpen && (
        <div className="xl:hidden border-t border-white/[0.08] bg-[#0a0f18]/98 backdrop-blur-xl px-5 py-4">
          <nav
            aria-label="Menu móvel"
            className="mx-auto flex max-w-[1380px] flex-col gap-1.5"
          >
            {NAV_LINKS.map((item) => {
              const active = isNavItemActive(item);
              return (
                <a
                  key={item.label}
                  href={item.href}
                  onClick={(e) => {
                    if (isModifiedMouseEvent(e)) return;
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    onNavigatePath(item.href);
                  }}
                  aria-current={active ? 'page' : undefined}
                  className={`rounded-xl px-3.5 py-2.5 text-left text-[14px] font-medium transition-colors ${
                    active
                      ? 'bg-[#0071e3]/20 text-[#7dd3fc]'
                      : 'text-[#e5e7eb] hover:bg-white/[0.06] hover:text-white'
                  }`}
                >
                  {item.label}
                </a>
              );
            })}
            <a
              href={ROUTE_PATHS.tradeIn}
              onClick={(e) => {
                if (isModifiedMouseEvent(e)) return;
                e.preventDefault();
                setMobileMenuOpen(false);
                onNavigatePath(ROUTE_PATHS.tradeIn);
              }}
              aria-current={activePage === 'trade-in' ? 'page' : undefined}
              className={`mt-2 rounded-full border px-4 py-2.5 text-center text-[13px] font-semibold transition-colors ${
                activePage === 'trade-in'
                  ? 'border-[#00a8f3] bg-[#0071e3] text-white'
                  : 'border-[#0071e3] bg-[#0071e3]/15 text-white hover:bg-[#0071e3]/30'
              }`}
            >
              Compramos seu Notebook
            </a>
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              className="mt-1.5 inline-flex items-center justify-center gap-2 rounded-full bg-[#0071e3] px-4 py-2.5 text-center text-[13px] font-semibold text-white hover:bg-[#0077ed]"
            >
              <WhatsAppIcon className="h-4 w-4" />
              Atendimento via WhatsApp
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
