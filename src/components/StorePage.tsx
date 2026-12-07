import { ChevronLeft, ChevronRight, Laptop, Wrench } from 'lucide-react';
import { FinishId, ScreenSize } from '../data/augeCatalog';
import { CATEGORY_TABS } from '../data/storeCatalog';
import type { AuthUser, ProductCategory, StoreProduct } from '../types/catalog';
import {
  isModifiedMouseEvent,
  ROUTE_PATHS,
} from '../utils/navigation';
import { ProductShelfCarousel } from './ProductShelfCarousel';

interface StorePageProps {
  products: StoreProduct[];
  currentUser: AuthUser | null;
  activeCategory: ProductCategory;
  onChangeCategory: (category: ProductCategory) => void;
  onExploreProduct: (productId: string) => void;
  onAddToCart: (product: StoreProduct) => void;
  onBuyProduct: (size: ScreenSize, finish: FinishId) => void;
  onNavigatePath: (path: string) => void;
}

export function StorePage({
  products,
  currentUser,
  activeCategory,
  onChangeCategory,
  onExploreProduct,
  onAddToCart,
  onBuyProduct,
  onNavigatePath,
}: StorePageProps) {
  const activeTab =
    CATEGORY_TABS.find((tab) => tab.id === activeCategory) ?? CATEGORY_TABS[0];

  return (
    <main className="min-h-screen bg-[#05070b] text-[#f5f5f7]">
      {/* Breadcrumb Bar */}
      <div className="border-b border-white/[0.08] bg-[#080d16]/95 px-4 sm:px-6 py-3.5">
        <div className="mx-auto flex max-w-[1380px] flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 text-[13px] text-[#86868b] min-w-0">
            <a
              href={ROUTE_PATHS.home}
              onClick={(e) => {
                if (isModifiedMouseEvent(e)) return;
                e.preventDefault();
                onNavigatePath(ROUTE_PATHS.home);
              }}
              className="inline-flex items-center gap-1 font-medium text-[#00a8f3] hover:underline whitespace-nowrap shrink-0"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
              Início
            </a>
            <span aria-hidden="true">/</span>
            {activeCategory === 'all' ? (
              <span className="truncate font-medium text-white">Loja</span>
            ) : (
              <>
                <a
                  href={ROUTE_PATHS.store}
                  onClick={(e) => {
                    if (isModifiedMouseEvent(e)) return;
                    e.preventDefault();
                    onNavigatePath(ROUTE_PATHS.store);
                  }}
                  className="hover:text-white whitespace-nowrap shrink-0"
                >
                  Loja
                </a>
                <span aria-hidden="true">/</span>
                <span className="truncate font-medium text-white">
                  {activeTab.label}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-4 text-[12.5px]">
            <a
              href={ROUTE_PATHS.tradeIn}
              onClick={(e) => {
                if (isModifiedMouseEvent(e)) return;
                e.preventDefault();
                onNavigatePath(ROUTE_PATHS.tradeIn);
              }}
              className="hidden sm:inline-flex items-center gap-1 text-[#cbd5e1] hover:text-[#00a8f3] whitespace-nowrap shrink-0"
            >
              <Laptop className="h-3.5 w-3.5" aria-hidden="true" />
              Compramos seu notebook
            </a>
            <a
              href={ROUTE_PATHS.assistance}
              onClick={(e) => {
                if (isModifiedMouseEvent(e)) return;
                e.preventDefault();
                onNavigatePath(ROUTE_PATHS.assistance);
              }}
              className="inline-flex items-center gap-1 text-[#cbd5e1] hover:text-[#00a8f3] whitespace-nowrap shrink-0"
            >
              <Wrench className="h-3.5 w-3.5" aria-hidden="true" />
              Assistência
            </a>
          </div>
        </div>
      </div>

      {/* Store Catalog Shelf */}
      <ProductShelfCarousel
        products={products}
        currentUser={currentUser}
        activeCategory={activeCategory}
        onChangeCategory={onChangeCategory}
        onExploreProduct={onExploreProduct}
        onAddToCart={onAddToCart}
        onBuyProduct={onBuyProduct}
        onOpenTradeIn={() => onNavigatePath(ROUTE_PATHS.tradeIn)}
        titleOverride={
          activeCategory === 'all'
            ? 'Loja AUGE Notebooks.'
            : `${activeTab.label}.`
        }
        eyebrowOverride={
          activeCategory === 'all'
            ? 'Catálogo Oficial · Brasília / DF'
            : `Categoria · ${activeTab.label}`
        }
      />

      {/* Quick Store Services Strip */}
      <section className="border-t border-white/[0.06] bg-[#04060b] px-4 sm:px-6 py-10">
        <div className="mx-auto grid max-w-[1380px] grid-cols-1 gap-4 sm:grid-cols-2">
          <a
            href={ROUTE_PATHS.tradeIn}
            onClick={(e) => {
              if (isModifiedMouseEvent(e)) return;
              e.preventDefault();
              onNavigatePath(ROUTE_PATHS.tradeIn);
            }}
            className="group flex items-center justify-between gap-4 rounded-2xl border border-[#2b323c] bg-[#0b1018] p-5 transition-colors hover:border-[#0071e3]/70 hover:bg-[#101724]"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#00a8f3]">
                Avaliação grátis
              </p>
              <p className="mt-1 font-display text-[17px] font-semibold text-white group-hover:text-[#7dd3fc]">
                Compramos seu notebook ou aceitamos na troca
              </p>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#86868b] group-hover:text-white" />
          </a>

          <a
            href={ROUTE_PATHS.assistance}
            onClick={(e) => {
              if (isModifiedMouseEvent(e)) return;
              e.preventDefault();
              onNavigatePath(ROUTE_PATHS.assistance);
            }}
            className="group flex items-center justify-between gap-4 rounded-2xl border border-[#2b323c] bg-[#0b1018] p-5 transition-colors hover:border-[#0071e3]/70 hover:bg-[#101724]"
          >
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.08em] text-[#00a8f3]">
                Brasília / DF
              </p>
              <p className="mt-1 font-display text-[17px] font-semibold text-white group-hover:text-[#7dd3fc]">
                Assistência Técnica Especializada AUGE
              </p>
            </div>
            <ChevronRight className="h-5 w-5 shrink-0 text-[#86868b] group-hover:text-white" />
          </a>
        </div>
      </section>
    </main>
  );
}
