import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  BatteryCharging,
  Box,
  Cpu,
  Hammer,
  Package,
  RotateCcw,
  Wrench,
} from 'lucide-react';
import { Dictionary } from '../i18n';
import { resolveProductListingType } from '../data/taxonomy';
import {
  AppRoute,
  AvailabilityStatusOption,
  CategoryOption,
  Locale,
  Product,
  ProductListingType,
  ShopPreset,
} from '../types';
import { EditableText } from './EditableText';
import { ProductReel } from './ProductReel';
import { useEditMode } from '../utils/inlineEditor';

const HERO_CHANNEL_IMAGES: Record<ProductListingType, string> = {
  retail: '/src/assets/images/shortcut_hardware_shop_1797135638455.jpg',
  resale: '/src/assets/images/shortcut_shop_used_1797167032895.jpg',
  custom: '/src/assets/images/hero_fpv_drone_bench_1796523066953.jpg',
};

const CUSTOM_ORDER_MEDIA: Record<
  '/drone-configurator' | '/li-ion-configurator' | '/3d-print',
  {
    image: string;
    Icon: React.ComponentType<{ className?: string }>;
  }
> = {
  '/drone-configurator': {
    image: '/src/assets/images/shortcut_drone_configurator_1797135638376.jpg',
    Icon: Cpu,
  },
  '/li-ion-configurator': {
    image: '/src/assets/images/shortcut_liion_configurator_1797135638919.jpg',
    Icon: BatteryCharging,
  },
  '/3d-print': {
    image: '/src/assets/images/shortcut_print_studio_1797135638757.jpg',
    Icon: Box,
  },
};

interface LandingPageProps {
  locale: Locale;
  t: Dictionary;
  products: Product[];
  categories: CategoryOption[];
  availabilityStatuses: AvailabilityStatusOption[];
  onNavigate: (route: AppRoute) => void;
  onNavigateToShop: (preset?: ShopPreset) => void;
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  locale,
  t,
  products,
  categories,
  availabilityStatuses,
  onNavigate,
  onNavigateToShop,
  onSelectProduct,
  onQuickAdd,
}) => {
  const { isEditMode } = useEditMode();
  const [heroImgErrors, setHeroImgErrors] = useState<Record<string, boolean>>({});
  const [shortcutImgErrors, setShortcutImgErrors] = useState<Record<string, boolean>>({});
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    if (product.stockStatus === 'out_of_stock') return;
    onQuickAdd(product);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1200);
  };

  const channelCounts = useMemo(() => {
    const counts: Record<ProductListingType, number> = {
      retail: 0,
      resale: 0,
      custom: 0,
    };
    for (const p of products) {
      counts[resolveProductListingType(p)] += 1;
    }
    return counts;
  }, [products]);

  const popularProducts = useMemo(() => {
    const flagged = products.filter((p) => p.isPopular);
    if (flagged.length >= 4) return flagged.slice(0, 10);
    const seen = new Set(flagged.map((p) => p.id));
    const filler = products.filter(
      (p) => !seen.has(p.id) && p.stockStatus !== 'out_of_stock'
    );
    return [...flagged, ...filler].slice(0, 8);
  }, [products]);

  const newestProducts = useMemo(() => {
    const sorted = [...products].sort((a, b) => {
      const aFlag = a.isNewArrival ? 1 : 0;
      const bFlag = b.isNewArrival ? 1 : 0;
      if (bFlag !== aFlag) return bFlag - aFlag;
      const aTime = a.addedAt ?? 0;
      const bTime = b.addedAt ?? 0;
      return bTime - aTime;
    });
    const flaggedOrRecent = sorted.filter(
      (p) => p.isNewArrival || (p.addedAt ?? 0) > 0
    );
    return (flaggedOrRecent.length >= 4 ? flaggedOrRecent : sorted).slice(0, 8);
  }, [products]);

  return (
    <div>
      {/* 1. Storefront Hero with 3 Interactive Image Channel Sections */}
      <section className="py-8 md:py-11 border-b border-[#D8D8D2] dark:border-[#2B2F36]">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-end mb-7">
            <div className="lg:col-span-7">
              <EditableText
                as="p"
                editKey="hero.locationLine"
                value={t.hero.locationLine}
                className="text-xs font-medium text-[#4B4E54] dark:text-[#A4A8B0]"
              />

              <EditableText
                as="h1"
                multiline
                editKey="hero.headline"
                value={t.hero.headline}
                className="mt-2 text-[clamp(2rem,3.4vw,2.85rem)] font-bold tracking-tight leading-[1.08] text-[#111214] dark:text-[#F2F3F5] [text-wrap:balance]"
              />
            </div>

            <div className="lg:col-span-5 lg:pb-1">
              <EditableText
                as="p"
                multiline
                editKey="hero.subtitle"
                value={t.hero.subtitle}
                className="text-[15px] leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0]"
              />

              <EditableText
                as="p"
                editKey="hero.trustLine"
                value={t.hero.trustLine}
                className="mt-3 text-xs text-[#737780] dark:text-[#8E939D]"
              />
            </div>
          </div>

          {/* 3-Section Full-Bleed Image Showcase (each section acts as a button) */}
          <div className="group/showcase grid grid-cols-1 md:grid-cols-3 gap-3.5">
            {(
              [
                {
                  type: 'retail' as ProductListingType,
                  titleEditKey: 'hero.primaryCta',
                  title: t.hero.primaryCta,
                  subEditKey: 'hero.primarySub',
                  sub: t.hero.primarySub,
                  descEditKey: 'catalog.channelGuide.retailDesc',
                  desc: t.catalog.channelGuide.retailDesc,
                  Icon: Package,
                  accentBorder:
                    'hover:border-[#3B82F6] focus-visible:border-[#3B82F6] dark:hover:border-[#60A5FA]',
                  accentText: 'text-[#93C5FD]',
                },
                {
                  type: 'resale' as ProductListingType,
                  titleEditKey: 'hero.secondaryCta',
                  title: t.hero.secondaryCta,
                  subEditKey: 'hero.secondarySub',
                  sub: t.hero.secondarySub,
                  descEditKey: 'catalog.channelGuide.resaleDesc',
                  desc: t.catalog.channelGuide.resaleDesc,
                  Icon: RotateCcw,
                  accentBorder:
                    'hover:border-[#8B5CF6] focus-visible:border-[#8B5CF6] dark:hover:border-[#C4B5FD]',
                  accentText: 'text-[#DDD6FE]',
                },
                {
                  type: 'custom' as ProductListingType,
                  titleEditKey: 'hero.tertiaryCta',
                  title: t.hero.tertiaryCta,
                  subEditKey: 'hero.tertiarySub',
                  sub: t.hero.tertiarySub,
                  descEditKey: 'catalog.channelGuide.customDesc',
                  desc: t.catalog.channelGuide.customDesc,
                  Icon: Hammer,
                  accentBorder:
                    'hover:border-[#D94E1F] focus-visible:border-[#D94E1F] dark:hover:border-[#FDBA74]',
                  accentText: 'text-[#FDBA74]',
                },
              ] as const
            ).map((ch) => {
              const Icon = ch.Icon;
              const imgSrc = HERO_CHANNEL_IMAGES[ch.type];
              const hasImgError = Boolean(heroImgErrors[ch.type]);
              return (
                <button
                  key={ch.type}
                  type="button"
                  onClick={() =>
                    onNavigateToShop({
                      listingType: ch.type,
                      condition: 'all',
                      sortBy: 'featured',
                    })
                  }
                  className={`group relative aspect-[4/3] w-full rounded-xl overflow-hidden text-left border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#181A1D] ${ch.accentBorder} cursor-pointer transition-all duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] hover:scale-[1.03] focus-visible:scale-[1.03] hover:z-20 focus-visible:z-20 hover:shadow-[0_18px_40px_-14px_rgba(0,0,0,0.55)] md:group-hover/showcase:opacity-85 md:hover:!opacity-100 md:focus-visible:!opacity-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94E1F]`}
                >
                  {!hasImgError ? (
                    <img
                      src={imgSrc}
                      alt={`${ch.title} — ${ch.sub}`}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setHeroImgErrors((prev) => ({
                          ...prev,
                          [ch.type]: true,
                        }))
                      }
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.05] group-focus-visible:scale-[1.05]"
                    />
                  ) : (
                    <span className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#1C1E22] text-[#A4A8B0]">
                      <Icon className="w-8 h-8 text-[#D94E1F]" />
                      <span className="text-xs font-medium">{ch.title}</span>
                    </span>
                  )}

                  {/* Measured Contrast Scrim (deepens smoothly on hover for revealed copy) */}
                  <span
                    aria-hidden="true"
                    className="absolute inset-0 bg-gradient-to-t from-[#0B0C0E]/90 via-[#0B0C0E]/30 to-transparent opacity-85 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity duration-200"
                  />

                  {/* Bottom Text Overlay: Title always anchored, details revealed on hover */}
                  <span className="absolute inset-x-0 bottom-0 p-4 sm:p-5 flex flex-col justify-end">
                    <span className="flex items-center justify-between gap-2 w-full">
                      <span className="flex items-center gap-2.5 min-w-0">
                        <EditableText
                          editKey={ch.titleEditKey}
                          value={ch.title}
                          className="font-display text-lg font-bold tracking-tight text-[#FFFFFF] whitespace-nowrap truncate"
                        />
                        <span className="font-mono text-xs text-[#D1D5DB] tabular-nums whitespace-nowrap shrink-0">
                          {channelCounts[ch.type]}
                        </span>
                      </span>

                      <ArrowRight className="w-4 h-4 text-[#FFFFFF] shrink-0 transition-transform duration-200 group-hover:translate-x-1 group-focus-visible:translate-x-1" />
                    </span>

                    <span
                      className={`grid transition-[grid-template-rows,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] ${
                        isEditMode
                          ? 'grid-rows-[1fr] opacity-100'
                          : 'grid-rows-[1fr] opacity-100 md:grid-rows-[0fr] md:opacity-0 md:group-hover:grid-rows-[1fr] md:group-hover:opacity-100 md:group-focus-visible:grid-rows-[1fr] md:group-focus-visible:opacity-100'
                      }`}
                    >
                      <span className="overflow-hidden block">
                        <span className="block pt-1.5">
                          <EditableText
                            as="span"
                            editKey={ch.subEditKey}
                            value={ch.sub}
                            className={`block text-xs font-semibold ${ch.accentText}`}
                          />
                          <EditableText
                            as="span"
                            multiline
                            editKey={ch.descEditKey}
                            value={ch.desc}
                            className="mt-1 block text-xs leading-relaxed text-[#E5E7EB]"
                          />
                        </span>
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </section>

      {/* 2. Custom Order Shortcuts (Drone, Li-Ion, 3D) */}
      <section className="py-12 md:py-14 border-b border-[#D8D8D2] dark:border-[#2B2F36] bg-[#ECECE8]/55 dark:bg-[#141619]">
        <div className="max-w-[1200px] mx-auto px-6">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div className="max-w-2xl">
              <EditableText
                as="h2"
                editKey="landing.customOrdersTitle"
                value={t.landing.customOrdersTitle}
                className="text-2xl md:text-3xl font-semibold tracking-tight text-[#111214] dark:text-[#F2F3F5] [text-wrap:balance]"
              />
              <EditableText
                as="p"
                multiline
                editKey="landing.customOrdersSubtitle"
                value={t.landing.customOrdersSubtitle}
                className="mt-1.5 text-[15px] text-[#4B4E54] dark:text-[#A4A8B0]"
              />
            </div>

            <button
              type="button"
              onClick={() => onNavigate('/tools')}
              className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#111214] dark:text-[#F2F3F5] bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg hover:border-[#111214] dark:hover:border-[#6B7280] transition-colors whitespace-nowrap shrink-0 cursor-pointer self-start sm:self-auto"
            >
              <Wrench className="w-3.5 h-3.5 text-[#D94E1F]" />
              <span>{t.landing.exploreToolsCta}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.landing.customOrders.map((order, idx) => {
              const media = CUSTOM_ORDER_MEDIA[order.route];
              const hasImgError = Boolean(shortcutImgErrors[order.route]);
              const Icon = media.Icon;
              return (
                <div
                  key={order.route}
                  role="link"
                  tabIndex={0}
                  onClick={() => onNavigate(order.route)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onNavigate(order.route);
                    }
                  }}
                  className="group bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl overflow-hidden flex flex-col cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#D94E1F]/70 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94E1F]"
                >
                  <div className="aspect-[4/3] w-full bg-[#ECECE8] dark:bg-[#22252A] overflow-hidden border-b border-[#D8D8D2] dark:border-[#2B2F36]">
                    {!hasImgError ? (
                      <img
                        src={media.image}
                        alt={order.title}
                        referrerPolicy="no-referrer"
                        onError={() =>
                          setShortcutImgErrors((prev) => ({
                            ...prev,
                            [order.route]: true,
                          }))
                        }
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 text-[#4B4E54] dark:text-[#A4A8B0]">
                        <Icon className="w-8 h-8 text-[#D94E1F]" />
                        <span className="font-mono text-xs">{order.spec}</span>
                      </div>
                    )}
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                    <div>
                      <div className="flex items-center gap-1.5 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                        <EditableText
                          editKey={`landing.customOrders.${idx}.kicker`}
                          value={order.kicker}
                          className="truncate"
                        />
                        <span aria-hidden="true">·</span>
                        <EditableText
                          editKey={`landing.customOrders.${idx}.spec`}
                          value={order.spec}
                          className="font-mono text-[11px] text-[#D94E1F] truncate"
                        />
                      </div>

                      <EditableText
                        as="h3"
                        editKey={`landing.customOrders.${idx}.title`}
                        value={order.title}
                        className="mt-1.5 text-lg font-semibold text-[#111214] dark:text-[#F2F3F5] leading-snug"
                      />

                      <EditableText
                        as="p"
                        multiline
                        editKey={`landing.customOrders.${idx}.body`}
                        value={order.body}
                        className="mt-2 text-sm leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0]"
                      />
                    </div>

                    <div>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onNavigate(order.route);
                        }}
                        className="w-full inline-flex items-center justify-between gap-2 px-4 py-2.5 text-xs font-medium text-[#FFFFFF] bg-[#111214] dark:bg-[#2A2E35] rounded-lg group-hover:bg-[#D94E1F] hover:bg-[#D94E1F] dark:hover:bg-[#D94E1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        <EditableText
                          editKey={`landing.customOrders.${idx}.cta`}
                          value={order.cta}
                        />
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Popular Items & Newest Items Reels ("See More" links to pre-sorted Shop) */}
      <section className="py-12 md:py-16 border-b border-[#D8D8D2] dark:border-[#2B2F36]">
        <div className="max-w-[1200px] mx-auto px-6 space-y-14">
          <ProductReel
            id="popular-items-reel"
            titleEditKey="landing.popularReelTitle"
            subtitleEditKey="landing.popularReelSubtitle"
            title={t.landing.popularReelTitle}
            subtitle={t.landing.popularReelSubtitle}
            products={popularProducts}
            locale={locale}
            t={t}
            categories={categories}
            availabilityStatuses={availabilityStatuses}
            justAddedId={justAddedId}
            onSelectProduct={onSelectProduct}
            onQuickAdd={handleQuickAdd}
            onSeeMore={() => onNavigateToShop({ sortBy: 'popular' })}
          />

          <div className="border-t border-[#D8D8D2] dark:border-[#2B2F36] pt-14">
            <ProductReel
              id="newest-items-reel"
              titleEditKey="landing.newestReelTitle"
              subtitleEditKey="landing.newestReelSubtitle"
              title={t.landing.newestReelTitle}
              subtitle={t.landing.newestReelSubtitle}
              products={newestProducts}
              locale={locale}
              t={t}
              categories={categories}
              availabilityStatuses={availabilityStatuses}
              justAddedId={justAddedId}
              onSelectProduct={onSelectProduct}
              onQuickAdd={handleQuickAdd}
              onSeeMore={() => onNavigateToShop({ sortBy: 'newest' })}
            />
          </div>
        </div>
      </section>

      {/* 4. Compact Eindhoven Workshop Standards & Guarantees */}
      <section className="py-12 md:py-14 bg-[#FFFFFF] dark:bg-[#141619]">
        <div className="max-w-[1200px] mx-auto px-6 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <EditableText
                as="h2"
                editKey="workshop.sectionTitle"
                value={t.workshop.sectionTitle}
                className="text-xl md:text-2xl font-semibold tracking-tight text-[#111214] dark:text-[#F2F3F5] [text-wrap:balance]"
              />
              <EditableText
                as="p"
                multiline
                editKey="workshop.sectionSubtitle"
                value={t.workshop.sectionSubtitle}
                className="mt-1.5 text-sm leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0]"
              />
            </div>
          </div>

          {/* 4-Column Calibrated Spec Strip */}
          <div className="grid grid-cols-2 lg:grid-cols-4 border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl bg-[#F6F6F4] dark:bg-[#181A1D] divide-y lg:divide-y-0 lg:divide-x divide-[#D8D8D2] dark:divide-[#2B2F36]">
            {t.metrics.map((metric, idx) => (
              <div key={idx} className="p-4 sm:p-5">
                <EditableText
                  as="div"
                  editKey={`metrics.${idx}.value`}
                  value={metric.value}
                  className="font-mono text-lg sm:text-xl font-semibold text-[#111214] dark:text-[#F2F3F5] tabular-nums"
                />
                <EditableText
                  as="div"
                  editKey={`metrics.${idx}.label`}
                  value={metric.label}
                  className="mt-1 text-xs text-[#4B4E54] dark:text-[#A4A8B0] leading-snug"
                />
              </div>
            ))}
          </div>

          {/* 3 Concise Bench Guarantees */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.workshop.pillars.map((pillar, idx) => (
              <div
                key={pillar.index}
                className="p-5 rounded-xl border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#F6F6F4] dark:bg-[#181A1D]"
              >
                <div className="font-mono text-xs font-semibold text-[#D94E1F]">
                  {pillar.index}
                </div>
                <EditableText
                  as="h3"
                  editKey={`workshop.pillars.${idx}.title`}
                  value={pillar.title}
                  className="mt-1.5 text-sm font-semibold text-[#111214] dark:text-[#F2F3F5]"
                />
                <EditableText
                  as="p"
                  multiline
                  editKey={`workshop.pillars.${idx}.body`}
                  value={pillar.body}
                  className="mt-2 text-xs leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0]"
                />
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
