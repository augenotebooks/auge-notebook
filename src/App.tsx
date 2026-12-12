import { useCallback, useEffect, useMemo, useState } from 'react';
import { ChevronRight, Search, X } from 'lucide-react';
import { motion, MotionConfig } from 'motion/react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { AssistancePage } from './components/AssistancePage';
import { AuthAccountModal } from './components/AuthAccountModal';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { CheckoutReturnView } from './components/CheckoutReturnView';
import { ConfiguratorDrawer } from './components/ConfiguratorDrawer';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ProductPresentationView } from './components/ProductPresentationView';
import { ProductShelfCarousel } from './components/ProductShelfCarousel';
import { ReasonsToBuyCarousel } from './components/ReasonsToBuyCarousel';
import { ResilientImage } from './components/ResilientImage';
import { StoreHeroBannerCarousel } from './components/StoreHeroBannerCarousel';
import { StorePage } from './components/StorePage';
import { TradeInPage } from './components/TradeInPage';
import { WhatsAppIcon } from './components/WhatsAppIcon';
import { FinishId, ScreenSize } from './data/augeCatalog';
import {
  buildWhatsAppLink,
  STORE_PRODUCTS,
  StoreProduct,
  WHATSAPP_DISPLAY,
} from './data/storeCatalog';
import type { AuthUser } from './types/catalog';
import {
  getCategoryPath,
  getDocumentTitle,
  getProductPath,
  ParsedRoute,
  parseLocation,
  ROUTE_PATHS,
} from './utils/navigation';

export default function App() {
  const [route, setRoute] = useState<ParsedRoute>(() =>
    parseLocation(window.location.pathname, window.location.search)
  );
  const [adminDashboardOpen, setAdminDashboardOpen] = useState(false);

  const [liveProducts, setLiveProducts] = useState<StoreProduct[]>(STORE_PRODUCTS);

  // Auth state strictly in React memory (never localStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);

  // Cart & Drawers
  const [cart, setCart] = useState<CartItem[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [pendingCartAdd, setPendingCartAdd] = useState<{
    product: StoreProduct;
    quantity: number;
  } | null>(null);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [accountOpen, setAccountOpen] = useState(false);

  const [selectedSize, setSelectedSize] = useState<ScreenSize>('14');
  const [selectedFinish, setSelectedFinish] = useState<FinishId>('space-black');

  const [lightTheme, setLightTheme] = useState(() => {
    try {
      return localStorage.getItem('auge-theme') === 'light';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle('dark', !lightTheme);
    root.dataset.augeTheme = lightTheme ? 'light' : 'dark';
    try {
      localStorage.setItem('auge-theme', root.dataset.augeTheme);
    } catch {
      // The switch remains usable when storage is unavailable.
    }
  }, [lightTheme]);

  // Sync route state with browser Back / Forward buttons
  useEffect(() => {
    const handlePopState = () => {
      setAdminDashboardOpen(false);
      setRoute(parseLocation(window.location.pathname, window.location.search));
    };
    window.addEventListener('popstate', handlePopState);
    return () => window.removeEventListener('popstate', handlePopState);
  }, []);

  // Keep browser tab title synchronized with the active page/category/product
  useEffect(() => {
    const effectiveRoute: ParsedRoute =
      adminDashboardOpen && currentUser?.role === 'admin' && authToken
        ? { page: 'admin', category: 'all', productId: null }
        : route;
    document.title = getDocumentTitle(effectiveRoute, liveProducts);
  }, [route, liveProducts, adminDashboardOpen, currentUser, authToken]);

  useEffect(() => {
    if (!searchOpen && !accountOpen && !cartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setAccountOpen(false);
        setCartOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, accountOpen, cartOpen]);

  useEffect(() => {
    let active = true;
    const syncProducts = async () => {
      try {
        const res = await fetch('/api/products');
        if (!res.ok) return;
        const data = (await res.json()) as { products?: StoreProduct[] };
        if (active && Array.isArray(data.products) && data.products.length > 0) {
          setLiveProducts(data.products);
        }
      } catch {
        // Keep bundled catalog fallback when offline
      }
    };
    void syncProducts();
    const onFocus = () => {
      void syncProducts();
    };
    window.addEventListener('focus', onFocus);
    return () => {
      active = false;
      window.removeEventListener('focus', onFocus);
    };
  }, []);

  const totalCartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return liveProducts.slice(0, 6);
    return liveProducts.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.subfolder.toLowerCase().includes(q) ||
        p.specs.some((s) => s.toLowerCase().includes(q))
    );
  }, [searchQuery, liveProducts]);

  const openConfigurator = (size?: ScreenSize, finish?: FinishId) => {
    if (size) setSelectedSize(size);
    if (finish) setSelectedFinish(finish);
    setDrawerOpen(true);
  };

  const navigateTo = useCallback(
    (targetPath: string, options?: { replace?: boolean }) => {
      setAdminDashboardOpen(false);
      setSearchOpen(false);
      try {
        const targetUrl = new URL(targetPath, window.location.origin);
        const normalizedTarget = targetUrl.pathname + targetUrl.search;
        const current = window.location.pathname + window.location.search;

        if (normalizedTarget !== current) {
          if (options?.replace) {
            window.history.replaceState({}, '', normalizedTarget);
          } else {
            window.history.pushState({}, '', normalizedTarget);
          }
        }
        setRoute(parseLocation(targetUrl.pathname, targetUrl.search));
        window.scrollTo({ top: 0, behavior: 'auto' });
      } catch {
        setRoute(parseLocation(ROUTE_PATHS.home, ''));
      }
    },
    []
  );

  const handleExploreProduct = useCallback(
    (productId: string) => {
      navigateTo(getProductPath(productId));
    },
    [navigateTo]
  );

  const commitAddToCart = (product: StoreProduct, quantity = 1) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.product.id === product.id);
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id
            ? { ...i, quantity: i.quantity + quantity }
            : i
        );
      }
      return [...prev, { product, quantity }];
    });
    setCartOpen(true);
  };

  const handleAddToCart = (product: StoreProduct, quantity = 1) => {
    if (!currentUser) {
      setPendingCartAdd({ product, quantity });
      setAccountOpen(true);
      return;
    }
    commitAddToCart(product, quantity);
  };

  const handleUpdateCartQty = (productId: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.product.id === productId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveCartItem = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const handleAuthSuccess = (token: string, user: AuthUser) => {
    setAuthToken(token);
    setCurrentUser(user);
    if (pendingCartAdd) {
      const pending = pendingCartAdd;
      setPendingCartAdd(null);
      setAccountOpen(false);
      commitAddToCart(pending.product, pending.quantity);
      return;
    }
    if (user.role === 'customer') {
      setAccountOpen(false);
    }
  };

  const handleLogout = () => {
    setAuthToken(null);
    setCurrentUser(null);
    setPendingCartAdd(null);
    setAdminDashboardOpen(false);
  };

  const activeProduct =
    liveProducts.find((p) => p.id === route.productId || p.variants?.some(variant => variant.id === route.productId)) ?? liveProducts[0];

  // Strict role guard: only verified admin sessions can view AdminDashboardView
  if (adminDashboardOpen && currentUser?.role === 'admin' && authToken) {
    return (
      <MotionConfig reducedMotion="user">
        <AdminDashboardView
          products={liveProducts}
          initialAuthToken={authToken}
          initialAuthUser={currentUser}
          onAuthUpdated={(nextToken, nextUser) => {
            setAuthToken(nextToken);
            setCurrentUser(nextUser);
            if (!nextToken || nextUser?.role !== 'admin') {
              setAdminDashboardOpen(false);
            }
          }}
          onProductsChanged={setLiveProducts}
          onExitDashboard={() => setAdminDashboardOpen(false)}
          onPreviewProductInStore={(productId) => {
            setAdminDashboardOpen(false);
            handleExploreProduct(productId);
          }}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-clip bg-[#05070b] text-[#f5f5f7]">
        <Navbar
          lightTheme={lightTheme}
          onToggleTheme={() => setLightTheme(value => !value)}
          activePage={route.page}
          activeCategory={route.category}
          cartCount={totalCartCount}
          currentUser={currentUser}
          onOpenCart={() => setCartOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenAccount={() => {
            setPendingCartAdd(null);
            setAccountOpen(true);
          }}
          onNavigatePath={navigateTo}
        />

        {route.page === 'home' && (
          <main>
            <StoreHeroBannerCarousel onNavigatePath={navigateTo} />
            <ProductShelfCarousel
              products={liveProducts}
              currentUser={currentUser}
              activeCategory="all"
              onChangeCategory={(cat) => navigateTo(getCategoryPath(cat))}
              onExploreProduct={handleExploreProduct}
              onAddToCart={(product) => handleAddToCart(product, 1)}
              onBuyProduct={(size, finish) => openConfigurator(size, finish)}
              onOpenTradeIn={() => navigateTo(ROUTE_PATHS.tradeIn)}
            />
            <ReasonsToBuyCarousel
              onOpenStoreConfigurator={() => openConfigurator('14', 'space-black')}
              onNavigateToTradeIn={() => navigateTo(ROUTE_PATHS.tradeIn)}
              onSelectSeminovos={() => navigateTo(getCategoryPath('seminovos'))}
            />
          </main>
        )}

        {route.page === 'store' && (
          <StorePage
            products={liveProducts}
            currentUser={currentUser}
            activeCategory={route.category}
            onChangeCategory={(cat) => navigateTo(getCategoryPath(cat))}
            onExploreProduct={handleExploreProduct}
            onAddToCart={(product) => handleAddToCart(product, 1)}
            onBuyProduct={(size, finish) => openConfigurator(size, finish)}
            onNavigatePath={navigateTo}
          />
        )}

        {route.page === 'trade-in' && (
          <TradeInPage onNavigatePath={navigateTo} />
        )}

        {route.page === 'assistance' && (
          <AssistancePage onNavigatePath={navigateTo} />
        )}

        {route.page === 'checkout-return' && (
          <CheckoutReturnView onNavigatePath={navigateTo} onClearCart={() => setCart([])} />
        )}

        {route.page === 'product' && (
          <ProductPresentationView
            activeProduct={activeProduct}
            allProducts={liveProducts}
            currentUser={currentUser}
            onNavigatePath={navigateTo}
            onSelectProduct={handleExploreProduct}
            onAddToCart={handleAddToCart}
            onOpenConfigurator={openConfigurator}
            onOpenTradeIn={() => navigateTo(ROUTE_PATHS.tradeIn)}
          />
        )}

        <Footer onNavigatePath={navigateTo} />

        {/* Quick Search Modal */}
        {searchOpen && (
          <div
            className="fixed inset-0 z-50 flex items-start justify-center bg-black/75 p-4 pt-16 sm:pt-24 backdrop-blur-md"
            onClick={() => setSearchOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Buscar no catálogo AUGE Notebooks"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="gpu-layer w-full max-w-2xl overflow-hidden rounded-[24px] border border-[#2b323c] bg-[#0d1118] text-[#f5f5f7] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center gap-3 border-b border-white/[0.08] px-5 py-4">
                <Search className="h-5 w-5 text-[#00a8f3] shrink-0" aria-hidden="true" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Buscar MacBook, Vivobook, Dell G15, PC Xeon, iPhone..."
                  className="w-full bg-transparent text-[15px] text-white placeholder:text-[#86868b] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => setSearchOpen(false)}
                  aria-label="Fechar busca"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1b2028] text-[#cccccc] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="max-h-[420px] overflow-y-auto p-4 space-y-2">
                {searchResults.length === 0 ? (
                  <p className="py-8 text-center text-[14px] text-[#86868b]">
                    Nenhum item encontrado para &ldquo;{searchQuery}&rdquo;.
                  </p>
                ) : (
                  searchResults.map((product) => (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => {
                        setSearchOpen(false);
                        handleExploreProduct(product.id);
                      }}
                      className="flex w-full items-center justify-between gap-4 rounded-2xl border border-transparent bg-[#11151b] p-3 text-left transition-colors hover:border-[#0071e3]/50 hover:bg-[#171c25]"
                    >
                      <div className="flex items-center gap-3.5 min-w-0">
                        <ResilientImage
                          src={product.photoSrc}
                          alt={product.name}
                          fallbackTitle={product.name}
                          darkSurface
                          className="h-12 w-16 shrink-0 rounded-xl object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate text-[14px] font-semibold text-white">
                            {product.name}
                          </p>
                          <p className="truncate text-[12px] text-[#86868b]">
                            {product.conditionTag} · {product.priceLabel}
                          </p>
                        </div>
                      </div>
                      <ChevronRight className="h-4 w-4 shrink-0 text-[#86868b]" />
                    </button>
                  ))
                )}
              </div>
            </motion.div>
          </div>
        )}

        {/* Auth & Account Modal (Login, Sign Up, Admin-only Dashboard shortcut) */}
        <AuthAccountModal
          isOpen={accountOpen}
          onClose={() => {
            setAccountOpen(false);
            setPendingCartAdd(null);
          }}
          authToken={authToken}
          currentUser={currentUser}
          cartCount={totalCartCount}
          pendingCartNotice={Boolean(pendingCartAdd)}
          onAuthSuccess={handleAuthSuccess}
          onLogout={handleLogout}
          onOpenCart={() => setCartOpen(true)}
          onOpenTradeIn={() => navigateTo(ROUTE_PATHS.tradeIn)}
          onOpenAdminDashboard={() => {
            if (currentUser?.role === 'admin' && authToken) {
              setAccountOpen(false);
              setAdminDashboardOpen(true);
              window.scrollTo({ top: 0, behavior: 'auto' });
            }
          }}
        />

        {/* Cart Drawer (Direct WhatsApp purchase with product photo, price & link) */}
        <CartDrawer
          authToken={authToken}
          isOpen={cartOpen}
          onClose={() => setCartOpen(false)}
          items={cart}
          currentUser={currentUser}
          onUpdateQty={handleUpdateCartQty}
          onRemoveItem={handleRemoveCartItem}
          onClearCart={() => setCart([])}
          onOpenAuth={() => setAccountOpen(true)}
        />

        {/* Hardware Configurator Drawer */}
        <ConfiguratorDrawer
          isOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          initialSize={selectedSize}
          initialFinish={selectedFinish}
        />

        {/* Floating Blue WhatsApp Icon Button (Bottom-Right Corner) */}
        <a
          href={buildWhatsAppLink(
            'Olá, equipe AUGE Notebooks! Gostaria de falar com um consultor pelo WhatsApp.'
          )}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Atendimento via WhatsApp ${WHATSAPP_DISPLAY}`}
          className="fixed right-4 bottom-4 sm:right-6 sm:bottom-6 z-40 flex h-13 w-13 sm:h-14 sm:w-14 items-center justify-center rounded-full border border-[#38bdf8]/55 bg-[#0071e3] text-white shadow-[0_14px_34px_-6px_rgba(0,113,227,0.8)] transition-all duration-200 hover:-translate-y-1 hover:scale-105 hover:bg-[#0077ed] hover:shadow-[0_18px_42px_-4px_rgba(0,168,243,0.9)] active:scale-[0.97]"
        >
          <WhatsAppIcon className="h-6 w-6 sm:h-7 sm:w-7" />
        </a>
      </div>
    </MotionConfig>
  );
}
