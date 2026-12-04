import { useEffect, useState } from 'react';
import { MotionConfig } from 'motion/react';
import { BagItem, ConfiguratorDrawer } from './components/ConfiguratorDrawer';
import { Footer } from './components/Footer';
import { Navbar } from './components/Navbar';
import { ProductPresentationView } from './components/ProductPresentationView';
import { ProductShelfCarousel } from './components/ProductShelfCarousel';
import { ReasonsToBuyCarousel } from './components/ReasonsToBuyCarousel';
import { StoreHeroBannerCarousel } from './components/StoreHeroBannerCarousel';
import { TradeInSection } from './components/TradeInSection';
import { FinishId, ScreenSize } from './data/augeCatalog';
import { ProductCategory, STORE_PRODUCTS } from './data/storeCatalog';

type ThemeMode = 'white' | 'cinema';
type AppView = 'home' | 'product';

export default function App() {
  const [theme, setTheme] = useState<ThemeMode>('white');
  const [view, setView] = useState<AppView>('home');
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('all');
  const [activeProductId, setActiveProductId] =
    useState<string>('asus-vivobook-15');

  const [drawerOpen, setDrawerOpen] = useState(false);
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

  const totalBagCount = bag.reduce((sum, item) => sum + item.quantity, 0);

  const openConfigurator = (size?: ScreenSize, finish?: FinishId) => {
    if (size) setSelectedSize(size);
    if (finish) setSelectedFinish(finish);
    setDrawerOpen(true);
  };

  const navigateHome = () => {
    setView('home');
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

  const activeProduct =
    STORE_PRODUCTS.find((p) => p.id === activeProductId) ?? STORE_PRODUCTS[0];

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen bg-white text-[#1d1d1f] dark:bg-black dark:text-[#f5f5f7]">
        <Navbar
          bagCount={totalBagCount}
          onOpenConfigurator={() => openConfigurator()}
          onNavigateHome={navigateHome}
          onSelectCategory={handleSelectCategory}
          onOpenTradeIn={handleOpenTradeIn}
        />

        {view === 'home' ? (
          <main>
            <StoreHeroBannerCarousel
              theme={theme}
              onChangeTheme={setTheme}
              onExploreProduct={handleExploreProduct}
              onSelectCategory={handleSelectCategory}
            />
            <ProductShelfCarousel
              activeCategory={activeCategory}
              onChangeCategory={setActiveCategory}
              onExploreProduct={handleExploreProduct}
              onBuyProduct={(size, finish) => openConfigurator(size, finish)}
            />
            <TradeInSection />
            <ReasonsToBuyCarousel
              onOpenStoreConfigurator={() => openConfigurator('14', 'space-black')}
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
        />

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
