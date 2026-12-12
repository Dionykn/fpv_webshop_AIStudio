import React, { useEffect, useState } from 'react';
import { ShoppingBag, Menu, X, Sun, Moon, Pencil, Check, RotateCcw } from 'lucide-react';
import { dictionaries } from './i18n';
import { catalogProducts } from './data/catalog';
import { defaultSiteContext } from './data/siteContext';
import { AppRoute, CartItem, Locale, Product } from './types';
import {
  EditModeProvider,
  applyDictionaryOverrides,
  applyProductOverrides,
  useEditMode,
} from './utils/inlineEditor';
import { EditableText } from './components/EditableText';
import { LandingPage } from './components/LandingPage';
import { CatalogSection } from './components/CatalogSection';
import { ConfiguratorStudio } from './components/ConfiguratorStudio';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import { QuoteModal } from './components/QuoteModal';
import { AdminPanel } from './components/AdminPanel';
import { DiyToolsPage } from './components/DiyToolsPage';
import { PrintStudioPage } from './components/PrintStudioPage';

const VALID_ROUTES: AppRoute[] = [
  '/',
  '/shop',
  '/drone-configurator',
  '/li-ion-configurator',
  '/3d-print',
  '/tools',
  '/admin',
];

function resolveRoute(pathname: string): AppRoute {
  const clean = pathname.replace(/\/+$/, '') || '/';
  return VALID_ROUTES.includes(clean as AppRoute) ? (clean as AppRoute) : '/';
}

export default function App() {
  const [locale, setLocale] = useState<Locale>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('fpv_webshop_locale');
      if (saved === 'nl' || saved === 'en') return saved;
      if (window.navigator.language?.toLowerCase().startsWith('nl')) return 'nl';
    }
    return 'en';
  });

  return (
    <EditModeProvider locale={locale}>
      <AppContent locale={locale} setLocale={setLocale} />
    </EditModeProvider>
  );
}

function AppContent({
  locale,
  setLocale,
}: {
  locale: Locale;
  setLocale: React.Dispatch<React.SetStateAction<Locale>>;
}) {
  const {
    isEditMode,
    setEditMode,
    saveStatus,
    overrides,
    overrideCount,
    resetAllEdits,
  } = useEditMode();

  const [route, setRoute] = useState<AppRoute>(() => {
    if (typeof window !== 'undefined') {
      return resolveRoute(window.location.pathname);
    }
    return '/';
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window !== 'undefined') {
      const saved = window.localStorage.getItem('fpv_webshop_theme');
      if (saved === 'dark' || saved === 'light') return saved;
      if (window.matchMedia?.('(prefers-color-scheme: dark)').matches) return 'dark';
    }
    return 'light';
  });

  const [cartItems, setCartItems] = useState<CartItem[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = window.localStorage.getItem('fpv_webshop_cart');
        if (saved) return JSON.parse(saved) as CartItem[];
      } catch {
        return [];
      }
    }
    return [];
  });

  const [products, setProducts] = useState<Product[]>(() => {
    if (typeof window !== 'undefined') {
      try {
        const saved = window.localStorage.getItem('fpv_webshop_products');
        const catalogVersion = window.localStorage.getItem('fpv_webshop_catalog_version');
        if (saved) {
          const parsed = JSON.parse(saved) as Product[];
          if (Array.isArray(parsed)) {
            if (catalogVersion === '2') {
              return parsed;
            }
            const defaultById = new Map(catalogProducts.map((p) => [p.id, p]));
            const migrated = parsed.map((p) => {
              const def = defaultById.get(p.id);
              if (def?.configuratorMeta && !p.configuratorMeta) {
                return { ...p, configuratorMeta: def.configuratorMeta };
              }
              return p;
            });
            const existingIds = new Set(migrated.map((p) => p.id));
            const additions = catalogProducts.filter((p) => !existingIds.has(p.id));
            const merged = [...migrated, ...additions];
            window.localStorage.setItem('fpv_webshop_catalog_version', '2');
            window.localStorage.setItem('fpv_webshop_products', JSON.stringify(merged));
            return merged;
          }
        }
        window.localStorage.setItem('fpv_webshop_catalog_version', '2');
      } catch {
        return catalogProducts;
      }
    }
    return catalogProducts;
  });

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [quoteModalState, setQuoteModalState] = useState<{
    open: boolean;
    title: string;
    specs: Array<{ label: string; value: string }>;
  }>({
    open: false,
    title: '',
    specs: [],
  });

  const t = applyDictionaryOverrides(dictionaries[locale], overrides.dictionary[locale]);
  const effectiveProducts = applyProductOverrides(products, overrides.products);

  useEffect(() => {
    const onPopState = () => {
      setRoute(resolveRoute(window.location.pathname));
      setMobileMenuOpen(false);
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    document.documentElement.lang = locale;
    try {
      window.localStorage.setItem('fpv_webshop_locale', locale);
    } catch {
      // Ignore storage write errors in restricted iframe contexts
    }
  }, [locale]);

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    try {
      window.localStorage.setItem('fpv_webshop_theme', theme);
    } catch {
      // Ignore storage write errors in restricted iframe contexts
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem('fpv_webshop_cart', JSON.stringify(cartItems));
    } catch {
      // Ignore storage write errors in restricted iframe contexts
    }
  }, [cartItems]);

  useEffect(() => {
    try {
      window.localStorage.setItem('fpv_webshop_products', JSON.stringify(products));
    } catch {
      // Ignore storage write errors in restricted iframe contexts
    }
  }, [products]);

  const navigate = (nextRoute: AppRoute) => {
    if (nextRoute !== route) {
      window.history.pushState({}, '', nextRoute);
      setRoute(nextRoute);
    }
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  };

  const totalCartCount = cartItems.reduce((sum, item) => sum + item.quantity, 0);

  const handleAddToCart = (newItem: CartItem) => {
    setCartItems((prev) => {
      const existing = prev.find((i) => i.cartItemId === newItem.cartItemId);
      if (existing) {
        return prev.map((i) =>
          i.cartItemId === newItem.cartItemId
            ? { ...i, quantity: i.quantity + newItem.quantity }
            : i
        );
      }
      return [...prev, newItem];
    });
  };

  const handleQuickAddProduct = (product: Product) => {
    const defaultVariant = product.variants[0];
    const finalPrice = product.price + (defaultVariant?.priceDelta ?? 0);
    handleAddToCart({
      cartItemId: `${product.id}-${defaultVariant?.id ?? 'default'}`,
      kind: 'catalog',
      title: product.name[locale],
      subtitle: defaultVariant ? defaultVariant.label[locale] : product.shortSpec[locale],
      unitPrice: finalPrice,
      quantity: 1,
      image: product.image,
    });
  };

  const handleUpdateQty = (cartItemId: string, delta: number) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.cartItemId === cartItemId
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (cartItemId: string) => {
    setCartItems((prev) => prev.filter((item) => item.cartItemId !== cartItemId));
  };

  const handleSaveProduct = (savedProduct: Product, isNew: boolean) => {
    setProducts((prev) => {
      if (isNew) {
        return [savedProduct, ...prev];
      }
      return prev.map((p) => (p.id === savedProduct.id ? savedProduct : p));
    });
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setSelectedProduct((curr) => (curr?.id === productId ? null : curr));
  };

  const handleResetDefaultProducts = () => {
    try {
      window.localStorage.setItem('fpv_webshop_catalog_version', '2');
    } catch {
      // Ignore storage write errors in restricted iframe contexts
    }
    setProducts(catalogProducts);
  };

  const navItems: Array<{ route: AppRoute; label: string; editKey: string }> = [
    { route: '/', label: t.nav.home, editKey: 'nav.home' },
    { route: '/shop', label: t.nav.shop, editKey: 'nav.shop' },
    { route: '/drone-configurator', label: t.nav.droneBuilder, editKey: 'nav.droneBuilder' },
    { route: '/li-ion-configurator', label: t.nav.liionBuilder, editKey: 'nav.liionBuilder' },
    { route: '/3d-print', label: t.nav.print3d, editKey: 'nav.print3d' },
    { route: '/tools', label: t.nav.tools, editKey: 'nav.tools' },
  ];

  const allNavItems: Array<{ route: AppRoute; label: string; editKey: string }> = [
    ...navItems,
    { route: '/admin', label: t.nav.admin, editKey: 'nav.admin' },
  ];

  const featuredProducts = effectiveProducts.slice(0, 3);

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F6F4] dark:bg-[#101113] text-[#111214] dark:text-[#F2F3F5] transition-colors">
      {/* Slim Non-Sticky Utility Strip (Admin Link + Edit Mode + Dark Mode Toggle + Language Switch) */}
      <div className="bg-[#111214] text-[#E5E5E0] border-b border-[#26282C]">
        <div className="max-w-[1200px] mx-auto px-6 h-9 flex items-center justify-between gap-4 text-xs">
          <EditableText editKey="utilityBanner" value={t.utilityBanner} className="truncate" />

          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => setEditMode((v) => !v)}
              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded text-xs transition-colors whitespace-nowrap cursor-pointer ${
                isEditMode
                  ? 'bg-[#D94E1F] text-[#FFFFFF] font-medium'
                  : 'text-[#A1A5AE] hover:text-[#FFFFFF] hover:bg-[#1C1E22]'
              }`}
              title={
                locale === 'nl'
                  ? 'Klik om teksten direct op de pagina te bewerken'
                  : 'Toggle inline text editing on the page'
              }
            >
              {isEditMode ? <Check className="w-3 h-3" /> : <Pencil className="w-3 h-3" />}
              <span>
                {isEditMode
                  ? locale === 'nl'
                    ? 'Klaar met bewerken'
                    : 'Done editing'
                  : locale === 'nl'
                    ? 'Tekst bewerken'
                    : 'Edit text'}
              </span>
            </button>

            <span className="text-[#3A3D45]" aria-hidden="true">
              |
            </span>
            <a
              href="/admin"
              onClick={(e) => {
                e.preventDefault();
                navigate('/admin');
              }}
              className={`px-2 py-0.5 rounded text-xs transition-colors whitespace-nowrap ${
                route === '/admin'
                  ? 'text-[#FFFFFF] bg-[#26282C] font-medium'
                  : 'text-[#A1A5AE] hover:text-[#FFFFFF]'
              }`}
            >
              {t.nav.admin}
            </a>

            <span className="text-[#3A3D45]" aria-hidden="true">
              |
            </span>

            <button
              type="button"
              onClick={() => setTheme((curr) => (curr === 'dark' ? 'light' : 'dark'))}
              aria-label={theme === 'dark' ? t.nav.switchToLight : t.nav.switchToDark}
              className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded text-xs text-[#E5E5E0] hover:text-[#FFFFFF] hover:bg-[#1C1E22] transition-colors cursor-pointer whitespace-nowrap"
            >
              {theme === 'dark' ? (
                <>
                  <Sun className="w-3.5 h-3.5 text-[#FBBF24]" />
                  <span className="hidden sm:inline">{t.nav.switchToLight}</span>
                </>
              ) : (
                <>
                  <Moon className="w-3.5 h-3.5 text-[#A1A5AE]" />
                  <span className="hidden sm:inline">{t.nav.switchToDark}</span>
                </>
              )}
            </button>

            <span className="text-[#3A3D45]" aria-hidden="true">
              |
            </span>

            <div
              role="group"
              aria-label={t.footer.languageLabel}
              className="flex items-center gap-1 shrink-0"
            >
              <button
                type="button"
                onClick={() => setLocale('nl')}
                className={`px-2 py-0.5 rounded text-xs font-mono transition-colors cursor-pointer ${
                  locale === 'nl'
                    ? 'bg-[#D94E1F] text-[#FFFFFF] font-medium'
                    : 'text-[#A1A5AE] hover:text-[#FFFFFF]'
                }`}
              >
                NL
              </button>
              <span className="text-[#4B4E54]" aria-hidden="true">
                /
              </span>
              <button
                type="button"
                onClick={() => setLocale('en')}
                className={`px-2 py-0.5 rounded text-xs font-mono transition-colors cursor-pointer ${
                  locale === 'en'
                    ? 'bg-[#D94E1F] text-[#FFFFFF] font-medium'
                    : 'text-[#A1A5AE] hover:text-[#FFFFFF]'
                }`}
              >
                EN
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Top Bar Contract: 3 Zones, gap-8, 1-line brand, 5 nav links, 1 primary action */}
      <header className="sticky top-0 z-40 bg-[#F6F6F4]/95 dark:bg-[#101113]/95 backdrop-blur-sm border-b border-[#D8D8D2] dark:border-[#2B2F36]">
        <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand Wordmark */}
          <a
            href="/"
            onClick={(e) => {
              e.preventDefault();
              navigate('/');
            }}
            className="font-display text-lg font-bold tracking-tight text-[#111214] dark:text-[#F2F3F5] whitespace-nowrap shrink-0"
          >
            {defaultSiteContext.brandName}
          </a>

          {/* Zone 2: Clean Single-Line Nav Links */}
          <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#4B4E54] dark:text-[#A4A8B0]">
            {navItems.map((item) => {
              const isActive = route === item.route;
              return (
                <a
                  key={item.route}
                  href={item.route}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(item.route);
                  }}
                  aria-current={isActive ? 'page' : undefined}
                  className={`py-1 border-b-2 transition-colors whitespace-nowrap shrink-0 ${
                    isActive
                      ? 'text-[#111214] dark:text-[#F2F3F5] border-[#D94E1F]'
                      : 'border-transparent hover:text-[#111214] dark:hover:text-[#F2F3F5]'
                  }`}
                >
                  <EditableText editKey={item.editKey} value={item.label} />
                </a>
              );
            })}
          </nav>

          {/* Zone 3: 1 Primary Action (Cart) + Mobile Menu Toggle */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-[#FFFFFF] bg-[#111214] dark:bg-[#2A2E35] rounded-lg hover:bg-[#D94E1F] dark:hover:bg-[#D94E1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94E1F]"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>{t.nav.cart}</span>
              <span className="font-mono tabular-nums">({totalCartCount})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((v) => !v)}
              aria-label={t.nav.menu}
              aria-expanded={mobileMenuOpen}
              className="md:hidden p-2 text-[#111214] dark:text-[#F2F3F5] rounded-lg border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#FFFFFF] dark:bg-[#181A1D] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <nav className="md:hidden border-t border-[#D8D8D2] dark:border-[#2B2F36] bg-[#FFFFFF] dark:bg-[#181A1D] px-6 py-3 space-y-1">
            {allNavItems.map((item) => {
              const isActive = route === item.route;
              return (
                <a
                  key={item.route}
                  href={item.route}
                  onClick={(e) => {
                    e.preventDefault();
                    navigate(item.route);
                  }}
                  className={`block py-2.5 text-sm font-medium border-b border-[#ECECE8] dark:border-[#24272D] last:border-b-0 ${
                    isActive ? 'text-[#D94E1F]' : 'text-[#111214] dark:text-[#F2F3F5]'
                  }`}
                >
                  <EditableText editKey={item.editKey} value={item.label} />
                </a>
              );
            })}
          </nav>
        )}
      </header>

      {/* Dedicated Route View */}
      <main className="flex-1">
        {route === '/' && (
          <LandingPage
            locale={locale}
            t={t}
            featuredProducts={featuredProducts}
            onNavigate={navigate}
            onSelectProduct={(p) => setSelectedProduct(p)}
            onQuickAdd={handleQuickAddProduct}
          />
        )}

        {route === '/shop' && (
          <CatalogSection
            locale={locale}
            t={t}
            products={effectiveProducts}
            onSelectProduct={(p) => setSelectedProduct(p)}
            onQuickAdd={handleQuickAddProduct}
          />
        )}

        {route === '/drone-configurator' && (
          <ConfiguratorStudio
            locale={locale}
            t={t}
            mode="drone"
            products={effectiveProducts}
            onAddConfiguredItem={handleAddToCart}
            onOpenQuoteModal={(title, specs) =>
              setQuoteModalState({ open: true, title, specs })
            }
          />
        )}

        {route === '/li-ion-configurator' && (
          <ConfiguratorStudio
            locale={locale}
            t={t}
            mode="liion"
            products={effectiveProducts}
            onAddConfiguredItem={handleAddToCart}
            onOpenQuoteModal={(title, specs) =>
              setQuoteModalState({ open: true, title, specs })
            }
          />
        )}

        {route === '/3d-print' && (
          <PrintStudioPage
            locale={locale}
            t={t}
            isDarkTheme={theme === 'dark'}
            onAddToCart={handleAddToCart}
            onOpenCart={() => setIsCartOpen(true)}
          />
        )}

        {route === '/tools' && <DiyToolsPage locale={locale} t={t} />}

        {route === '/admin' && (
          <AdminPanel
            locale={locale}
            t={t}
            products={products}
            onSaveProduct={handleSaveProduct}
            onDeleteProduct={handleDeleteProduct}
            onResetDefaults={handleResetDefaultProducts}
          />
        )}
      </main>

      {/* Quiet Industrial Footer */}
      <footer className="bg-[#111214] text-[#E5E5E0] border-t border-[#26282C]">
        <div className="max-w-[1200px] mx-auto px-6 py-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-10 border-b border-[#26282C]">
            <div className="md:col-span-5">
              <div className="font-display text-lg font-bold text-[#FFFFFF]">
                {defaultSiteContext.brandName}
              </div>
              <EditableText
                as="p"
                multiline
                editKey="footer.workshopAddress"
                value={t.footer.workshopAddress}
                className="mt-2 text-xs text-[#A1A5AE] leading-relaxed"
              />
              <EditableText
                as="p"
                editKey="footer.kvkLine"
                value={t.footer.kvkLine}
                className="mt-1 font-mono text-xs text-[#737780]"
              />
            </div>

            <div className="md:col-span-4 space-y-2">
              <EditableText
                as="div"
                editKey="footer.linksTitle"
                value={t.footer.linksTitle}
                className="text-xs font-semibold text-[#FFFFFF]"
              />
              <ul className="space-y-1.5 text-xs text-[#A1A5AE]">
                {allNavItems.map((item) => (
                  <li key={item.route}>
                    <a
                      href={item.route}
                      onClick={(e) => {
                        e.preventDefault();
                        navigate(item.route);
                      }}
                      className="hover:text-[#FFFFFF] transition-colors"
                    >
                      {item.label}
                    </a>
                  </li>
                ))}
              </ul>
            </div>

            <div className="md:col-span-3 space-y-4">
              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#FFFFFF]">{t.footer.languageLabel}</div>
                <div className="inline-flex items-center gap-1 p-1 bg-[#1C1E22] border border-[#2C2F36] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setLocale('nl')}
                    className={`px-3 py-1.5 text-xs font-mono rounded-md transition-colors cursor-pointer ${
                      locale === 'nl'
                        ? 'bg-[#D94E1F] text-[#FFFFFF]'
                        : 'text-[#A1A5AE] hover:text-[#FFFFFF]'
                    }`}
                  >
                    Nederlands
                  </button>
                  <button
                    type="button"
                    onClick={() => setLocale('en')}
                    className={`px-3 py-1.5 text-xs font-mono rounded-md transition-colors cursor-pointer ${
                      locale === 'en'
                        ? 'bg-[#D94E1F] text-[#FFFFFF]'
                        : 'text-[#A1A5AE] hover:text-[#FFFFFF]'
                    }`}
                  >
                    English
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <div className="text-xs font-semibold text-[#FFFFFF]">{t.nav.themeLabel}</div>
                <div className="inline-flex items-center gap-1 p-1 bg-[#1C1E22] border border-[#2C2F36] rounded-lg">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
                      theme === 'light'
                        ? 'bg-[#D94E1F] text-[#FFFFFF]'
                        : 'text-[#A1A5AE] hover:text-[#FFFFFF]'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5" />
                    <span>{t.nav.switchToLight}</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs rounded-md transition-colors cursor-pointer ${
                      theme === 'dark'
                        ? 'bg-[#D94E1F] text-[#FFFFFF]'
                        : 'text-[#A1A5AE] hover:text-[#FFFFFF]'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    <span>{t.nav.switchToDark}</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          <EditableText
            as="div"
            editKey="footer.copyright"
            value={t.footer.copyright}
            className="pt-6 text-xs text-[#737780]"
          />
        </div>
      </footer>

      {isEditMode && (
        <div className="fixed bottom-4 right-4 z-50 flex items-center gap-3 px-4 py-2.5 rounded-xl bg-[#111214]/95 text-[#FFFFFF] border border-[#2B2F36] shadow-lg text-xs backdrop-blur-sm">
          <span className="inline-block w-2 h-2 rounded-full bg-[#D94E1F]" aria-hidden="true" />
          <span className="font-medium">
            {locale === 'nl'
              ? 'Bewerkmodus actief — klik op gemarkeerde tekst'
              : 'Edit mode — click any highlighted text'}
          </span>
          <span className="text-[#A1A5AE] font-mono">
            {saveStatus === 'saving'
              ? locale === 'nl'
                ? 'Opslaan…'
                : 'Saving…'
              : saveStatus === 'error'
                ? locale === 'nl'
                  ? 'Opslaan mislukt'
                  : 'Save error'
                : saveStatus === 'saved'
                  ? import.meta.env.DEV
                    ? locale === 'nl'
                      ? 'Opgeslagen in project'
                      : 'Saved to project'
                    : locale === 'nl'
                      ? 'Opgeslagen in browser'
                      : 'Saved in browser'
                  : null}
          </span>
          {overrideCount > 0 && (
            <button
              type="button"
              onClick={resetAllEdits}
              className="inline-flex items-center gap-1 px-2 py-1 rounded bg-[#26282C] hover:bg-[#343840] text-[#E5E5E0] cursor-pointer transition-colors"
              title={locale === 'nl' ? 'Alle tekstwijzigingen resetten' : 'Reset all text edits'}
            >
              <RotateCcw className="w-3 h-3" />
              <span>{locale === 'nl' ? 'Reset' : 'Reset'}</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => setEditMode(false)}
            className="px-2.5 py-1 rounded bg-[#D94E1F] hover:bg-[#BF4117] text-[#FFFFFF] font-medium cursor-pointer transition-colors"
          >
            {locale === 'nl' ? 'Klaar' : 'Done'}
          </button>
        </div>
      )}

      {/* Modals & Drawers */}
      <ProductModal
        product={selectedProduct}
        locale={locale}
        t={t}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      <CartDrawer
        isOpen={isCartOpen}
        locale={locale}
        t={t}
        siteContext={defaultSiteContext}
        items={cartItems}
        onClose={() => setIsCartOpen(false)}
        onUpdateQty={handleUpdateQty}
        onRemoveItem={handleRemoveItem}
        onClearCart={() => setCartItems([])}
        onBrowseShop={() => navigate('/shop')}
      />

      <QuoteModal
        isOpen={quoteModalState.open}
        t={t}
        specSummaryTitle={quoteModalState.title}
        specLines={quoteModalState.specs}
        onClose={() => setQuoteModalState((s) => ({ ...s, open: false }))}
      />
    </div>
  );
}
