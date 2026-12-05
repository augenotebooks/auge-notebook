import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  Search,
  Wrench,
  X,
} from 'lucide-react';
import { motion, MotionConfig } from 'motion/react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { AuthAccountModal } from './components/AuthAccountModal';
import { CartDrawer, CartItem } from './components/CartDrawer';
import { ConfiguratorDrawer } from './components/ConfiguratorDrawer';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ProductPresentationView } from './components/ProductPresentationView';
import { ProductShelfCarousel } from './components/ProductShelfCarousel';
import { ReasonsToBuyCarousel } from './components/ReasonsToBuyCarousel';
import { ResilientImage } from './components/ResilientImage';
import { StoreHeroBannerCarousel } from './components/StoreHeroBannerCarousel';
import { TradeInSection } from './components/TradeInSection';
import { WhatsAppIcon } from './components/WhatsAppIcon';
import { FinishId, ScreenSize } from './data/augeCatalog';
import {
  buildWhatsAppLink,
  ProductCategory,
  STORE_PRODUCTS,
  StoreProduct,
  WHATSAPP_DISPLAY,
} from './data/storeCatalog';
import type { AuthUser } from './types/catalog';

type AppView = 'home' | 'product' | 'admin';

export default function App() {
  const [view, setView] = useState<AppView>('home');
  const [liveProducts, setLiveProducts] = useState<StoreProduct[]>(STORE_PRODUCTS);
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [activeProductId, setActiveProductId] =
    useState<string>('asus-vivobook-15');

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
  const [assistanceOpen, setAssistanceOpen] = useState(false);
  const [assistanceDevice, setAssistanceDevice] = useState('Notebook / Laptop');
  const [assistanceIssue, setAssistanceIssue] = useState('');
  const [assistanceReady, setAssistanceReady] = useState(false);
  const [accountOpen, setAccountOpen] = useState(false);

  const [selectedSize, setSelectedSize] = useState<ScreenSize>('14');
  const [selectedFinish, setSelectedFinish] = useState<FinishId>('space-black');

  useEffect(() => {
    document.documentElement.classList.add('dark');
  }, []);

  // Support deep linking directly to a product via /?produto=<id>
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedProduct = params.get('produto')?.trim();
    if (!requestedProduct) return;
    const match = liveProducts.find((p) => p.id === requestedProduct);
    if (match) {
      setActiveProductId(match.id);
      setView('product');
    }
  }, [liveProducts]);

  useEffect(() => {
    if (!searchOpen && !assistanceOpen && !accountOpen && !cartOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setAssistanceOpen(false);
        setAccountOpen(false);
        setCartOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, assistanceOpen, accountOpen, cartOpen]);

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

  const updateProductQueryUrl = (productId: string | null) => {
    try {
      const url = new URL(window.location.href);
      if (productId) {
        url.searchParams.set('produto', productId);
      } else {
        url.searchParams.delete('produto');
      }
      window.history.replaceState({}, '', url.pathname + url.search);
    } catch {
      // ignore history errors
    }
  };

  const navigateHome = () => {
    setView('home');
    setActiveCategory('all');
    updateProductQueryUrl(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (category: ProductCategory) => {
    setActiveCategory(category);
    updateProductQueryUrl(null);
    if (view !== 'home') {
      setView('home');
      window.setTimeout(() => {
        document
          .getElementById('categorias')
          ?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document
        .getElementById('categorias')
        ?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenTradeIn = () => {
    updateProductQueryUrl(null);
    if (view !== 'home') {
      setView('home');
      window.setTimeout(() => {
        document
          .getElementById('compramos-seu-notebook')
          ?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document
        .getElementById('compramos-seu-notebook')
        ?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleExploreProduct = (productId: string) => {
    setActiveProductId(productId);
    setView('product');
    updateProductQueryUrl(productId);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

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
    if (view === 'admin') {
      setView('home');
    }
  };

  const handleAssistanceSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAssistanceReady(true);
  };

  const assistanceWhatsAppMessage = `Olá, equipe AUGE Notebooks! Preciso de atendimento na Assistência Técnica para: *${assistanceDevice}*.${assistanceIssue.trim() ? `\nDescrição do serviço: ${assistanceIssue.trim()}` : ''}`;

  const activeProduct =
    liveProducts.find((p) => p.id === activeProductId) ?? liveProducts[0];

  // Strict role guard: only verified admin sessions can view AdminDashboardView
  if (view === 'admin' && currentUser?.role === 'admin' && authToken) {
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
              setView('home');
            }
          }}
          onProductsChanged={setLiveProducts}
          onExitDashboard={navigateHome}
          onPreviewProductInStore={(productId) => handleExploreProduct(productId)}
        />
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen overflow-x-clip bg-[#05070b] text-[#f5f5f7]">
        <Navbar
          cartCount={totalCartCount}
          currentUser={currentUser}
          onOpenCart={() => setCartOpen(true)}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenAccount={() => {
            setPendingCartAdd(null);
            setAccountOpen(true);
          }}
          onOpenAssistance={() => {
            setAssistanceReady(false);
            setAssistanceOpen(true);
          }}
          onNavigateHome={navigateHome}
          onSelectCategory={handleSelectCategory}
          onOpenTradeIn={handleOpenTradeIn}
        />

        {view === 'home' ? (
          <main>
            <StoreHeroBannerCarousel
              onSelectCategory={handleSelectCategory}
              onOpenAssistance={() => {
                setAssistanceReady(false);
                setAssistanceOpen(true);
              }}
              onOpenTradeIn={handleOpenTradeIn}
            />
            <ProductShelfCarousel
              products={liveProducts}
              currentUser={currentUser}
              activeCategory={activeCategory}
              onChangeCategory={setActiveCategory}
              onExploreProduct={handleExploreProduct}
              onAddToCart={(product) => handleAddToCart(product, 1)}
              onBuyProduct={(size, finish) => openConfigurator(size, finish)}
            />
            <TradeInSection />
            <ReasonsToBuyCarousel
              onOpenStoreConfigurator={() => openConfigurator('14', 'space-black')}
              onNavigateToTradeIn={handleOpenTradeIn}
              onSelectSeminovos={() => handleSelectCategory('seminovos')}
            />
          </main>
        ) : (
          <ProductPresentationView
            activeProduct={activeProduct}
            allProducts={liveProducts}
            currentUser={currentUser}
            onNavigateHome={navigateHome}
            onSelectProduct={handleExploreProduct}
            onAddToCart={handleAddToCart}
            onOpenConfigurator={openConfigurator}
            onOpenTradeIn={handleOpenTradeIn}
          />
        )}

        <Footer
          onNavigateHome={navigateHome}
          onSelectCategory={handleSelectCategory}
          onOpenShowcase={() => handleExploreProduct('asus-vivobook-15')}
          onOpenTradeIn={handleOpenTradeIn}
          onOpenAssistance={() => {
            setAssistanceReady(false);
            setAssistanceOpen(true);
          }}
        />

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

        {/* Assistência Técnica Modal */}
        {assistanceOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
            onClick={() => setAssistanceOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Assistência Técnica Especializada AUGE"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="gpu-layer w-full max-w-lg rounded-[28px] border border-[#2b323c] bg-[#11151b] p-7 text-[#f5f5f7] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0071e3]/15 text-[#00a8f3]">
                    <Wrench className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#00a8f3]">
                      Brasília / DF · Suporte Especializado
                    </p>
                    <h3 className="font-display text-[22px] font-semibold text-white">
                      Assistência Técnica AUGE
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAssistanceOpen(false)}
                  aria-label="Fechar assistência técnica"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1b2028] text-[#cccccc] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="mt-4 text-[14px] leading-[1.55] text-[#a7afb9]">
                Manutenção preventiva, limpeza e troca de pasta térmica, upgrade de SSD NVMe e memória RAM, substituição de bateria, tela e diagnóstico de placa em Brasília.
              </p>

              {assistanceReady ? (
                <div className="mt-5 space-y-4 rounded-2xl border border-emerald-500/30 bg-emerald-950/20 p-4">
                  <div className="flex items-center gap-2 text-emerald-400">
                    <CheckCircle2 className="h-5 w-5 shrink-0" />
                    <p className="text-[14px] font-semibold">
                      Atendimento preparado para o WhatsApp
                    </p>
                  </div>
                  <p className="text-[13px] text-[#d1d5db] whitespace-pre-wrap">
                    {assistanceWhatsAppMessage}
                  </p>
                  <a
                    href={buildWhatsAppLink(assistanceWhatsAppMessage)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0071e3] px-5 py-3 text-[14px] font-medium text-white hover:bg-[#0077ed]"
                  >
                    Enviar solicitação no WhatsApp
                    <ExternalLink className="h-4 w-4" aria-hidden="true" />
                  </a>
                </div>
              ) : (
                <form onSubmit={handleAssistanceSubmit} className="mt-5 space-y-4">
                  <div>
                    <label
                      htmlFor="assist-device"
                      className="mb-1.5 block text-[12px] font-medium text-[#a1a7b3]"
                    >
                      Tipo de equipamento
                    </label>
                    <select
                      id="assist-device"
                      value={assistanceDevice}
                      onChange={(e) => setAssistanceDevice(e.target.value)}
                      className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3.5 py-2.5 text-[14px] text-white"
                    >
                      <option value="Notebook / Laptop">Notebook / Laptop</option>
                      <option value="Apple MacBook">Apple MacBook</option>
                      <option value="Computador Desktop / Gamer">
                        Computador Desktop / Gamer
                      </option>
                      <option value="Monitor / Impressora">
                        Monitor / Impressora
                      </option>
                    </select>
                  </div>

                  <div>
                    <label
                      htmlFor="assist-issue"
                      className="mb-1.5 block text-[12px] font-medium text-[#a1a7b3]"
                    >
                      O que você precisa?
                    </label>
                    <textarea
                      id="assist-issue"
                      rows={3}
                      value={assistanceIssue}
                      onChange={(e) => setAssistanceIssue(e.target.value)}
                      placeholder="Ex.: Upgrade para SSD 1 TB, limpeza interna, troca de bateria ou orçamento de tela..."
                      className="w-full rounded-xl border border-[#2b323c] bg-[#0a0f18] px-3.5 py-2.5 text-[14px] text-white placeholder:text-[#6e7681]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full rounded-full bg-[#0071e3] py-3 text-[14px] font-semibold text-white transition-colors hover:bg-[#0077ed]"
                  >
                    Preparar atendimento técnico
                  </button>
                </form>
              )}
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
          onOpenTradeIn={handleOpenTradeIn}
          onOpenAdminDashboard={() => {
            if (currentUser?.role === 'admin' && authToken) {
              setAccountOpen(false);
              setView('admin');
              window.scrollTo({ top: 0, behavior: 'auto' });
            }
          }}
        />

        {/* Cart Drawer (Direct WhatsApp purchase with product photo, price & link) */}
        <CartDrawer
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
