import { FormEvent, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  ExternalLink,
  LayoutDashboard,
  Search,
  ShoppingBag,
  User,
  Wrench,
  X,
} from 'lucide-react';
import { motion, MotionConfig } from 'motion/react';
import { AdminDashboardView } from './components/AdminDashboardView';
import { BagItem, ConfiguratorDrawer } from './components/ConfiguratorDrawer';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ProductPresentationView } from './components/ProductPresentationView';
import { ProductShelfCarousel } from './components/ProductShelfCarousel';
import { ReasonsToBuyCarousel } from './components/ReasonsToBuyCarousel';
import { ResilientImage } from './components/ResilientImage';
import { StoreHeroBannerCarousel } from './components/StoreHeroBannerCarousel';
import { TradeInSection } from './components/TradeInSection';
import { FinishId, ScreenSize } from './data/augeCatalog';
import {
  buildWhatsAppLink,
  ProductCategory,
  STORE_PRODUCTS,
  StoreProduct,
} from './data/storeCatalog';

type ThemeMode = 'white' | 'cinema';
type AppView = 'home' | 'product' | 'admin';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>('cinema');
  const [view, setView] = useState<AppView>('home');
  const [liveProducts, setLiveProducts] = useState<StoreProduct[]>(STORE_PRODUCTS);
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [activeProductId, setActiveProductId] =
    useState<string>('asus-vivobook-15');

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
  const [bag, setBag] = useState<BagItem[]>([]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'cinema') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  useEffect(() => {
    if (!searchOpen && !assistanceOpen && !accountOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSearchOpen(false);
        setAssistanceOpen(false);
        setAccountOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [searchOpen, assistanceOpen, accountOpen]);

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

  const totalBagCount = bag.reduce((sum, item) => sum + item.quantity, 0);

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

  const navigateHome = () => {
    setView('home');
    setActiveCategory('all');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectCategory = (category: ProductCategory) => {
    setActiveCategory(category);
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
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const handleAddToBag = (newItem: Omit<BagItem, 'id' | 'quantity'>) => {
    const signature = `${newItem.size}-${newItem.finish}-${newItem.chip}-${newItem.memoryGb}-${newItem.storageTb}-${newItem.glass}`;
    setBag((prev) => {
      const existing = prev.find((item) => item.id === signature);
      if (existing) {
        return prev.map((item) =>
          item.id === signature
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
      }
      return [...prev, { ...newItem, id: signature, quantity: 1 }];
    });
  };

  const handleUpdateQty = (id: string, delta: number) => {
    setBag((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (id: string) => {
    setBag((prev) => prev.filter((item) => item.id !== id));
  };

  const handleAssistanceSubmit = (e: FormEvent) => {
    e.preventDefault();
    setAssistanceReady(true);
  };

  const assistanceWhatsAppMessage = `Olá, equipe AUGE Notebooks! Preciso de atendimento na Assistência Técnica para: *${assistanceDevice}*.${assistanceIssue.trim() ? `\nDescrição do serviço: ${assistanceIssue.trim()}` : ''}`;

  const activeProduct =
    liveProducts.find((p) => p.id === activeProductId) ?? liveProducts[0];

  const handleOpenAdmin = () => {
    setAccountOpen(false);
    setView('admin');
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  if (view === 'admin') {
    return (
      <MotionConfig reducedMotion="user">
        <AdminDashboardView
          products={liveProducts}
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
          bagCount={totalBagCount}
          onOpenConfigurator={() => openConfigurator()}
          onOpenSearch={() => setSearchOpen(true)}
          onOpenAccount={() => setAccountOpen(true)}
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
              activeCategory={activeCategory}
              onChangeCategory={setActiveCategory}
              onExploreProduct={handleExploreProduct}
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
            theme={theme}
            onChangeTheme={setTheme}
            onNavigateHome={navigateHome}
            onOpenConfigurator={openConfigurator}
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
          onOpenAdmin={handleOpenAdmin}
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

        {/* Account & Quick Atendimento Modal */}
        {accountOpen && (
          <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
            onClick={() => setAccountOpen(false)}
            role="dialog"
            aria-modal="true"
            aria-label="Atendimento do Cliente AUGE"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="gpu-layer w-full max-w-md rounded-[28px] border border-[#2b323c] bg-[#11151b] p-7 text-[#f5f5f7] shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#0071e3]/15 text-[#00a8f3]">
                    <User className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-[0.12em] text-[#00a8f3]">
                      AUGE Notebooks · Brasília
                    </p>
                    <h3 className="font-display text-[21px] font-semibold text-white">
                      Central do Cliente
                    </h3>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setAccountOpen(false)}
                  aria-label="Fechar central do cliente"
                  className="flex h-8 w-8 items-center justify-center rounded-full bg-[#1b2028] text-[#cccccc] hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-5 space-y-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    openConfigurator();
                  }}
                  className="flex w-full items-center justify-between rounded-2xl border border-[#2b323c] bg-[#1b2028]/70 px-4 py-3.5 text-left transition-colors hover:border-[#0071e3]"
                >
                  <div className="flex items-center gap-3">
                    <ShoppingBag className="h-4 w-4 text-[#00a8f3]" />
                    <div>
                      <p className="text-[14px] font-semibold text-white">
                        Minha Sacola ({totalBagCount})
                      </p>
                      <p className="text-[12px] text-[#86868b]">
                        Revisar configurações e reservas
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#86868b]" />
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setAccountOpen(false);
                    handleOpenTradeIn();
                  }}
                  className="flex w-full items-center justify-between rounded-2xl border border-[#2b323c] bg-[#1b2028]/70 px-4 py-3.5 text-left transition-colors hover:border-[#0071e3]"
                >
                  <div>
                    <p className="text-[14px] font-semibold text-white">
                      Vender ou trocar meu notebook
                    </p>
                    <p className="text-[12px] text-[#86868b]">
                      Avaliação gratuita com resposta rápida
                    </p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#86868b]" />
                </button>

                <button
                  type="button"
                  onClick={handleOpenAdmin}
                  className="flex w-full items-center justify-between rounded-2xl border border-[#2b323c] bg-[#1b2028]/70 px-4 py-3.5 text-left transition-colors hover:border-[#0071e3]"
                >
                  <div className="flex items-center gap-3">
                    <LayoutDashboard className="h-4 w-4 text-[#00a8f3]" />
                    <div>
                      <p className="text-[14px] font-semibold text-white">
                        Painel de Controle · ChatGPT
                      </p>
                      <p className="text-[12px] text-[#86868b]">
                        Gerenciar estoque e cadastrar via API
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="h-4 w-4 text-[#86868b]" />
                </button>

                <a
                  href={buildWhatsAppLink(
                    'Olá, equipe AUGE Notebooks! Gostaria de falar com um consultor em Brasília.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex w-full items-center justify-center gap-2 rounded-full bg-[#0071e3] py-3 text-[14px] font-medium text-white hover:bg-[#0077ed]"
                >
                  Falar no WhatsApp agora
                  <ExternalLink className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </motion.div>
          </div>
        )}

        <ConfiguratorDrawer
          isOpen={drawerOpen}
          onClose={() => setDrawerOpen(false)}
          initialSize={selectedSize}
          initialFinish={selectedFinish}
          bag={bag}
          onAddToBag={handleAddToBag}
          onUpdateQty={handleUpdateQty}
          onRemoveItem={handleRemoveItem}
          onClearBag={() => setBag([])}
        />
      </div>
    </MotionConfig>
  );
}
