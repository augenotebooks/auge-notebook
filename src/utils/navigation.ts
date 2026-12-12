import type { MouseEvent } from 'react';
import { CATEGORY_TABS } from '../data/storeCatalog';
import type { ProductCategory, StoreProduct } from '../types/catalog';

export type AppPage =
  | 'home'
  | 'store'
  | 'trade-in'
  | 'assistance'
  | 'product'
  | 'checkout-return'
  | 'admin';

export interface ParsedRoute {
  page: AppPage;
  category: ProductCategory;
  productId: string | null;
}

export const ROUTE_PATHS = {
  home: '/',
  store: '/loja',
  tradeIn: '/compramos-seu-notebook',
  assistance: '/assistencia',
} as const;

const VALID_CATEGORIES = new Set<ProductCategory>(
  CATEGORY_TABS.map((t) => t.id)
);

const CATEGORY_ALIASES: Record<string, ProductCategory> = {
  apple: 'macbook',
  todos: 'all',
  all: 'all',
};

export function getCategoryPath(category: ProductCategory): string {
  if (category === 'all') return ROUTE_PATHS.store;
  return `${ROUTE_PATHS.store}/${encodeURIComponent(category)}`;
}

export function getProductPath(productId: string): string {
  return `/?produto=${encodeURIComponent(productId)}`;
}

export function parseLocation(pathname: string, search: string): ParsedRoute {
  const params = new URLSearchParams(search);
  // Retorno do pagamento online (InfinitePay): ?pagamento=concluido&order_nsu=...&slug=...&transaction_nsu=...
  if (params.get('pagamento')?.trim() === 'concluido') {
    return {
      page: 'checkout-return',
      category: 'all',
      productId: null,
    };
  }
  const productParam = params.get('produto')?.trim();
  if (productParam) {
    return {
      page: 'product',
      category: 'all',
      productId: productParam,
    };
  }

  const normalizedPath =
    pathname.length > 1 ? pathname.replace(/\/+$/, '').toLowerCase() : '/';

  if (normalizedPath === ROUTE_PATHS.tradeIn) {
    return { page: 'trade-in', category: 'all', productId: null };
  }

  if (normalizedPath === ROUTE_PATHS.assistance) {
    return { page: 'assistance', category: 'all', productId: null };
  }

  if (normalizedPath === ROUTE_PATHS.store) {
    return { page: 'store', category: 'all', productId: null };
  }

  if (normalizedPath.startsWith(`${ROUTE_PATHS.store}/`)) {
    const rawSlug = decodeURIComponent(
      normalizedPath.slice(ROUTE_PATHS.store.length + 1).split('/')[0] || ''
    ).trim();

    const mapped = CATEGORY_ALIASES[rawSlug] ?? (rawSlug as ProductCategory);
    const category: ProductCategory = VALID_CATEGORIES.has(mapped)
      ? mapped
      : 'all';

    return { page: 'store', category, productId: null };
  }

  return { page: 'home', category: 'all', productId: null };
}

export function isModifiedMouseEvent(e: MouseEvent<HTMLElement>): boolean {
  return (
    e.metaKey ||
    e.ctrlKey ||
    e.shiftKey ||
    e.altKey ||
    (typeof e.button === 'number' && e.button !== 0)
  );
}

export function getDocumentTitle(
  route: ParsedRoute,
  products: StoreProduct[]
): string {
  if (route.page === 'product' && route.productId) {
    const prod = products.find((p) => p.id === route.productId);
    return prod
      ? `${prod.name} | AUGE Notebooks`
      : 'Produto | AUGE Notebooks';
  }
  if (route.page === 'checkout-return') {
    return 'Pagamento — AUGE Notebooks';
  }
  if (route.page === 'trade-in') {
    return 'Compramos seu Notebook — Avaliação Grátis | AUGE Notebooks';
  }
  if (route.page === 'assistance') {
    return 'Assistência Técnica Especializada | AUGE Notebooks';
  }
  if (route.page === 'store') {
    if (route.category === 'all') {
      return 'Loja — Catálogo Completo | AUGE Notebooks';
    }
    const catLabel =
      CATEGORY_TABS.find((t) => t.id === route.category)?.label ?? 'Catálogo';
    return `${catLabel} — Loja | AUGE Notebooks`;
  }
  if (route.page === 'admin') {
    return 'Painel Administrativo | AUGE Notebooks';
  }
  return 'AUGE Notebooks — Tecnologia no nível mais alto';
}
