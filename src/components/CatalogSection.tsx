import React, { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, Check, Plus, X } from 'lucide-react';
import { Dictionary } from '../i18n';
import { DronePartRole, DronePropStyle, Locale, Product, ProductCategory } from '../types';
import { droneCellCounts, dronePropSizes } from '../data/catalog';
import { ProductMedia } from './ProductMedia';
import { EditableText } from './EditableText';

interface CatalogSectionProps {
  locale: Locale;
  t: Dictionary;
  products: Product[];
  onSelectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
}

type FilterOption = 'all' | ProductCategory;
type SortOption = 'featured' | 'price_asc' | 'price_desc';
type StockFilter = 'all' | 'in_stock' | 'built_to_order';
type PriceTier = 'all' | 'under_50' | '50_150' | 'over_150';
type DiyGroup = 'all' | 'electronics' | 'bench';

function getPriceTier(price: number): Exclude<PriceTier, 'all'> {
  if (price < 50) return 'under_50';
  if (price <= 150) return '50_150';
  return 'over_150';
}

function getPrebuiltDroneStyle(p: Product): DronePropStyle | null {
  const txt = `${p.name.en} ${p.shortSpec.en} ${p.description.en}`.toLowerCase();
  if (txt.includes('duct') || txt.includes('cinewhoop') || txt.includes('whoop')) return 'ducted';
  if (
    txt.includes('open') ||
    txt.includes('deadcat') ||
    txt.includes('long-range') ||
    txt.includes('freestyle') ||
    txt.includes('mountain') ||
    txt.includes('twin-arm')
  ) {
    return 'open';
  }
  return null;
}

function getPrebuiltDroneSize(p: Product): string | null {
  const match = `${p.shortSpec.en} ${p.name.en}`.match(/(\d+(?:\.\d+)?)\s*"/);
  return match ? `${match[1]}"` : null;
}

function getPackFormat(p: Product): '21700' | '18650' | null {
  const txt = `${p.name.en} ${p.shortSpec.en} ${p.description.en} ${p.specs
    .map((s) => s.value.en)
    .join(' ')}`;
  if (txt.includes('21700')) return '21700';
  if (txt.includes('18650')) return '18650';
  return null;
}

function getPackSeries(p: Product): string | null {
  const match = `${p.name.en} ${p.shortSpec.en}`.match(/\b(\d+S)/i);
  return match ? match[1].toUpperCase() : null;
}

function getDiyGroup(p: Product): Exclude<DiyGroup, 'all'> | null {
  const txt = `${p.name.en} ${p.shortSpec.en} ${p.description.en}`.toLowerCase();
  if (txt.includes('weld') || txt.includes('iron') || txt.includes('solder')) return 'bench';
  if (
    txt.includes('stack') ||
    txt.includes('fc') ||
    txt.includes('esc') ||
    txt.includes('elrs') ||
    txt.includes('rx') ||
    txt.includes('receiver')
  ) {
    return 'electronics';
  }
  return null;
}

function matchesDronePartPropSize(p: Product, size: number): boolean {
  const meta = p.configuratorMeta;
  if (!meta) return false;
  if (meta.role === 'frame' || meta.role === 'motor') {
    return meta.propSizes?.includes(size) ?? false;
  }
  if (meta.role === 'prop') {
    return size >= (meta.minPropSize ?? 0) && size <= (meta.maxPropSize ?? 99);
  }
  if (meta.role === 'video') {
    return size >= (meta.minPropSize ?? 0);
  }
  return false;
}

export const CatalogSection: React.FC<CatalogSectionProps> = ({
  locale,
  t,
  products,
  onSelectProduct,
  onQuickAdd,
}) => {
  const [activeCategory, setActiveCategory] = useState<FilterOption>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [justAddedId, setJustAddedId] = useState<string | null>(null);

  // Contextual sub-filters
  const [stockFilter, setStockFilter] = useState<StockFilter>('all');
  const [priceFilter, setPriceFilter] = useState<PriceTier>('all');

  // Drone Parts sub-filters
  const [partRoleFilter, setPartRoleFilter] = useState<'all' | DronePartRole>('all');
  const [propStyleFilter, setPropStyleFilter] = useState<'all' | DronePropStyle>('all');
  const [propSizeFilter, setPropSizeFilter] = useState<number | null>(null);
  const [cellFilter, setCellFilter] = useState<number | null>(null);

  // Category-specific sub-filters for Drones / Li-Ion / DIY
  const [droneStyleFilter, setDroneStyleFilter] = useState<'all' | DronePropStyle>('all');
  const [droneSizeFilter, setDroneSizeFilter] = useState<string | null>(null);
  const [packFormatFilter, setPackFormatFilter] = useState<'all' | '21700' | '18650'>('all');
  const [packSeriesFilter, setPackSeriesFilter] = useState<string | null>(null);
  const [diyGroupFilter, setDiyGroupFilter] = useState<DiyGroup>('all');

  const clearSubFilters = () => {
    setStockFilter('all');
    setPriceFilter('all');
    setPartRoleFilter('all');
    setPropStyleFilter('all');
    setPropSizeFilter(null);
    setCellFilter(null);
    setDroneStyleFilter('all');
    setDroneSizeFilter(null);
    setPackFormatFilter('all');
    setPackSeriesFilter(null);
    setDiyGroupFilter('all');
  };

  const handleCategoryChange = (nextCategory: FilterOption) => {
    setActiveCategory(nextCategory);
    clearSubFilters();
  };

  // Base products for the active category + search query
  const categorySearchProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      const catMatch = activeCategory === 'all' || p.category === activeCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.name[locale].toLowerCase().includes(q) ||
        p.shortSpec[locale].toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q)
      );
    });
  }, [products, activeCategory, searchQuery, locale]);

  // Progressive contextual options for Drone Parts
  const dronePartFilterContext = useMemo(() => {
    if (activeCategory !== 'drone_parts') {
      return {
        availableRoles: [] as DronePartRole[],
        availableStyles: [] as DronePropStyle[],
        availableSizes: [] as number[],
        availableCells: [] as number[],
        effectiveRole: 'all' as 'all' | DronePartRole,
        effectiveStyle: 'all' as 'all' | DronePropStyle,
        effectiveSize: null as number | null,
        effectiveCell: null as number | null,
      };
    }

    const roleOrder: DronePartRole[] = ['frame', 'motor', 'prop', 'video', 'rx', 'gps'];
    const presentRoles = new Set(
      categorySearchProducts
        .map((p) => p.configuratorMeta?.role)
        .filter((r): r is DronePartRole => Boolean(r))
    );
    const availableRoles = roleOrder.filter((r) => presentRoles.has(r));
    const effectiveRole: 'all' | DronePartRole =
      partRoleFilter !== 'all' && availableRoles.includes(partRoleFilter) ? partRoleFilter : 'all';

    const byRole =
      effectiveRole === 'all'
        ? categorySearchProducts
        : categorySearchProducts.filter((p) => p.configuratorMeta?.role === effectiveRole);

    // Prop Style: only relevant if at least one item in `byRole` has `styles`
    const styleSet = new Set<DronePropStyle>();
    byRole.forEach((p) => {
      p.configuratorMeta?.styles?.forEach((st) => styleSet.add(st));
    });
    const availableStyles = (['open', 'ducted'] as DronePropStyle[]).filter((st) =>
      styleSet.has(st)
    );
    const effectiveStyle: 'all' | DronePropStyle =
      availableStyles.length > 1 &&
      propStyleFilter !== 'all' &&
      availableStyles.includes(propStyleFilter)
        ? propStyleFilter
        : 'all';

    const byStyle =
      effectiveStyle === 'all'
        ? byRole
        : byRole.filter((p) => p.configuratorMeta?.styles?.includes(effectiveStyle));

    // Prop Size: only relevant if items in `byStyle` define propSizes / minPropSize / maxPropSize
    const hasSizeCapableItems = byStyle.some((p) => {
      const m = p.configuratorMeta;
      return m && (m.role === 'frame' || m.role === 'motor' || m.role === 'prop' || m.role === 'video');
    });
    const availableSizes: number[] = hasSizeCapableItems
      ? [...dronePropSizes].filter((sz) => byStyle.some((p) => matchesDronePartPropSize(p, sz)))
      : [];
    const effectiveSize =
      availableSizes.length > 1 && propSizeFilter !== null && availableSizes.includes(propSizeFilter)
        ? propSizeFilter
        : null;

    const bySize =
      effectiveSize === null
        ? byStyle
        : byStyle.filter((p) => matchesDronePartPropSize(p, effectiveSize));

    // Cell Count: only relevant if items in `bySize` define `cells`
    const cellSet = new Set<number>();
    bySize.forEach((p) => {
      p.configuratorMeta?.cells?.forEach((c) => cellSet.add(c));
    });
    const availableCells: number[] = [...droneCellCounts].filter((c) => cellSet.has(c));
    const effectiveCell =
      availableCells.length > 1 && cellFilter !== null && availableCells.includes(cellFilter)
        ? cellFilter
        : null;

    return {
      availableRoles,
      availableStyles,
      availableSizes,
      availableCells,
      effectiveRole,
      effectiveStyle,
      effectiveSize,
      effectiveCell,
    };
  }, [
    activeCategory,
    categorySearchProducts,
    partRoleFilter,
    propStyleFilter,
    propSizeFilter,
    cellFilter,
  ]);

  // Progressive contextual options for FPV Drones, Li-Ion Packs, DIY Electronics
  const categorySpecificContext = useMemo(() => {
    if (activeCategory === 'fpv_drones') {
      const styles = new Set<DronePropStyle>();
      categorySearchProducts.forEach((p) => {
        const s = getPrebuiltDroneStyle(p);
        if (s) styles.add(s);
      });
      const availableDroneStyles = (['open', 'ducted'] as DronePropStyle[]).filter((s) =>
        styles.has(s)
      );
      const effectiveDroneStyle =
        availableDroneStyles.length > 1 &&
        droneStyleFilter !== 'all' &&
        availableDroneStyles.includes(droneStyleFilter)
          ? droneStyleFilter
          : 'all';

      const byStyle =
        effectiveDroneStyle === 'all'
          ? categorySearchProducts
          : categorySearchProducts.filter((p) => getPrebuiltDroneStyle(p) === effectiveDroneStyle);

      const sizesSet = new Set<string>();
      byStyle.forEach((p) => {
        const sz = getPrebuiltDroneSize(p);
        if (sz) sizesSet.add(sz);
      });
      const availableDroneSizes = Array.from(sizesSet).sort(
        (a, b) => parseFloat(a) - parseFloat(b)
      );
      const effectiveDroneSize =
        availableDroneSizes.length > 1 &&
        droneSizeFilter !== null &&
        availableDroneSizes.includes(droneSizeFilter)
          ? droneSizeFilter
          : null;

      return {
        availableDroneStyles,
        effectiveDroneStyle,
        availableDroneSizes,
        effectiveDroneSize,
        availablePackFormats: [] as Array<'21700' | '18650'>,
        effectivePackFormat: 'all' as const,
        availablePackSeries: [] as string[],
        effectivePackSeries: null as string | null,
        availableDiyGroups: [] as Array<Exclude<DiyGroup, 'all'>>,
        effectiveDiyGroup: 'all' as DiyGroup,
      };
    }

    if (activeCategory === 'liion_packs') {
      const fmts = new Set<'21700' | '18650'>();
      categorySearchProducts.forEach((p) => {
        const f = getPackFormat(p);
        if (f) fmts.add(f);
      });
      const availablePackFormats = (['21700', '18650'] as const).filter((f) => fmts.has(f));
      const effectivePackFormat =
        availablePackFormats.length > 1 &&
        packFormatFilter !== 'all' &&
        availablePackFormats.includes(packFormatFilter)
          ? packFormatFilter
          : 'all';

      const byFmt =
        effectivePackFormat === 'all'
          ? categorySearchProducts
          : categorySearchProducts.filter((p) => getPackFormat(p) === effectivePackFormat);

      const seriesSet = new Set<string>();
      byFmt.forEach((p) => {
        const s = getPackSeries(p);
        if (s) seriesSet.add(s);
      });
      const availablePackSeries = Array.from(seriesSet).sort(
        (a, b) => parseInt(a, 10) - parseInt(b, 10)
      );
      const effectivePackSeries =
        availablePackSeries.length > 1 &&
        packSeriesFilter !== null &&
        availablePackSeries.includes(packSeriesFilter)
          ? packSeriesFilter
          : null;

      return {
        availableDroneStyles: [] as DronePropStyle[],
        effectiveDroneStyle: 'all' as const,
        availableDroneSizes: [] as string[],
        effectiveDroneSize: null as string | null,
        availablePackFormats,
        effectivePackFormat,
        availablePackSeries,
        effectivePackSeries,
        availableDiyGroups: [] as Array<Exclude<DiyGroup, 'all'>>,
        effectiveDiyGroup: 'all' as DiyGroup,
      };
    }

    if (activeCategory === 'diy_electronics') {
      const grpSet = new Set<Exclude<DiyGroup, 'all'>>();
      categorySearchProducts.forEach((p) => {
        const g = getDiyGroup(p);
        if (g) grpSet.add(g);
      });
      const availableDiyGroups = (['electronics', 'bench'] as const).filter((g) => grpSet.has(g));
      const effectiveDiyGroup =
        availableDiyGroups.length > 1 &&
        diyGroupFilter !== 'all' &&
        availableDiyGroups.includes(diyGroupFilter)
          ? diyGroupFilter
          : 'all';

      return {
        availableDroneStyles: [] as DronePropStyle[],
        effectiveDroneStyle: 'all' as const,
        availableDroneSizes: [] as string[],
        effectiveDroneSize: null as string | null,
        availablePackFormats: [] as Array<'21700' | '18650'>,
        effectivePackFormat: 'all' as const,
        availablePackSeries: [] as string[],
        effectivePackSeries: null as string | null,
        availableDiyGroups,
        effectiveDiyGroup,
      };
    }

    return {
      availableDroneStyles: [] as DronePropStyle[],
      effectiveDroneStyle: 'all' as const,
      availableDroneSizes: [] as string[],
      effectiveDroneSize: null as string | null,
      availablePackFormats: [] as Array<'21700' | '18650'>,
      effectivePackFormat: 'all' as const,
      availablePackSeries: [] as string[],
      effectivePackSeries: null as string | null,
      availableDiyGroups: [] as Array<Exclude<DiyGroup, 'all'>>,
      effectiveDiyGroup: 'all' as DiyGroup,
    };
  }, [
    activeCategory,
    categorySearchProducts,
    droneStyleFilter,
    droneSizeFilter,
    packFormatFilter,
    packSeriesFilter,
    diyGroupFilter,
  ]);

  // Apply category-specific sub-filters first so Availability & Price reflect the active subset
  const domainFilteredProducts = useMemo(() => {
    return categorySearchProducts.filter((p) => {
      if (activeCategory === 'drone_parts') {
        const meta = p.configuratorMeta;
        if (
          dronePartFilterContext.effectiveRole !== 'all' &&
          meta?.role !== dronePartFilterContext.effectiveRole
        ) {
          return false;
        }
        if (
          dronePartFilterContext.effectiveStyle !== 'all' &&
          !meta?.styles?.includes(dronePartFilterContext.effectiveStyle)
        ) {
          return false;
        }
        if (
          dronePartFilterContext.effectiveSize !== null &&
          !matchesDronePartPropSize(p, dronePartFilterContext.effectiveSize)
        ) {
          return false;
        }
        if (
          dronePartFilterContext.effectiveCell !== null &&
          !meta?.cells?.includes(dronePartFilterContext.effectiveCell)
        ) {
          return false;
        }
      } else if (activeCategory === 'fpv_drones') {
        if (
          categorySpecificContext.effectiveDroneStyle !== 'all' &&
          getPrebuiltDroneStyle(p) !== categorySpecificContext.effectiveDroneStyle
        ) {
          return false;
        }
        if (
          categorySpecificContext.effectiveDroneSize !== null &&
          getPrebuiltDroneSize(p) !== categorySpecificContext.effectiveDroneSize
        ) {
          return false;
        }
      } else if (activeCategory === 'liion_packs') {
        if (
          categorySpecificContext.effectivePackFormat !== 'all' &&
          getPackFormat(p) !== categorySpecificContext.effectivePackFormat
        ) {
          return false;
        }
        if (
          categorySpecificContext.effectivePackSeries !== null &&
          getPackSeries(p) !== categorySpecificContext.effectivePackSeries
        ) {
          return false;
        }
      } else if (activeCategory === 'diy_electronics') {
        if (
          categorySpecificContext.effectiveDiyGroup !== 'all' &&
          getDiyGroup(p) !== categorySpecificContext.effectiveDiyGroup
        ) {
          return false;
        }
      }
      return true;
    });
  }, [activeCategory, categorySearchProducts, dronePartFilterContext, categorySpecificContext]);

  // Shared contextual options (Availability & Price Tier) derived from `domainFilteredProducts`
  const sharedFilterContext = useMemo(() => {
    const stockSet = new Set(domainFilteredProducts.map((p) => p.stockStatus));
    const availableStocks: Array<'in_stock' | 'built_to_order'> = (
      ['in_stock', 'built_to_order'] as const
    ).filter((s) => stockSet.has(s));
    const effectiveStock =
      availableStocks.length > 1 && stockFilter !== 'all' && availableStocks.includes(stockFilter)
        ? stockFilter
        : 'all';

    const afterStock =
      effectiveStock === 'all'
        ? domainFilteredProducts
        : domainFilteredProducts.filter((p) => p.stockStatus === effectiveStock);

    const tierSet = new Set(afterStock.map((p) => getPriceTier(p.price)));
    const availableTiers: Array<Exclude<PriceTier, 'all'>> = (
      ['under_50', '50_150', 'over_150'] as const
    ).filter((tier) => tierSet.has(tier));
    const effectivePrice =
      availableTiers.length > 1 && priceFilter !== 'all' && availableTiers.includes(priceFilter)
        ? priceFilter
        : 'all';

    return {
      availableStocks,
      effectiveStock,
      availableTiers,
      effectivePrice,
    };
  }, [domainFilteredProducts, stockFilter, priceFilter]);

  const filteredProducts = useMemo(() => {
    const list = domainFilteredProducts.filter((p) => {
      if (
        sharedFilterContext.effectiveStock !== 'all' &&
        p.stockStatus !== sharedFilterContext.effectiveStock
      ) {
        return false;
      }
      if (
        sharedFilterContext.effectivePrice !== 'all' &&
        getPriceTier(p.price) !== sharedFilterContext.effectivePrice
      ) {
        return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...list].sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price_desc') {
      return [...list].sort((a, b) => b.price - a.price);
    }
    return list;
  }, [domainFilteredProducts, sharedFilterContext, sortBy]);

  const hasActiveSubFilters =
    sharedFilterContext.effectiveStock !== 'all' ||
    sharedFilterContext.effectivePrice !== 'all' ||
    dronePartFilterContext.effectiveRole !== 'all' ||
    dronePartFilterContext.effectiveStyle !== 'all' ||
    dronePartFilterContext.effectiveSize !== null ||
    dronePartFilterContext.effectiveCell !== null ||
    categorySpecificContext.effectiveDroneStyle !== 'all' ||
    categorySpecificContext.effectiveDroneSize !== null ||
    categorySpecificContext.effectivePackFormat !== 'all' ||
    categorySpecificContext.effectivePackSeries !== null ||
    categorySpecificContext.effectiveDiyGroup !== 'all';

  const hasAnyContextualFilterGroup =
    dronePartFilterContext.availableRoles.length > 1 ||
    dronePartFilterContext.availableStyles.length > 1 ||
    dronePartFilterContext.availableSizes.length > 1 ||
    dronePartFilterContext.availableCells.length > 1 ||
    categorySpecificContext.availableDroneStyles.length > 1 ||
    categorySpecificContext.availableDroneSizes.length > 1 ||
    categorySpecificContext.availablePackFormats.length > 1 ||
    categorySpecificContext.availablePackSeries.length > 1 ||
    categorySpecificContext.availableDiyGroups.length > 1 ||
    sharedFilterContext.availableStocks.length > 1 ||
    sharedFilterContext.availableTiers.length > 1;

  const handleQuickAdd = (e: React.MouseEvent, product: Product) => {
    e.stopPropagation();
    onQuickAdd(product);
    setJustAddedId(product.id);
    window.setTimeout(() => {
      setJustAddedId((curr) => (curr === product.id ? null : curr));
    }, 1200);
  };

  const filterButtons: Array<{ key: FilterOption; label: string }> = [
    { key: 'all', label: t.catalog.filters.all },
    { key: 'fpv_drones', label: t.catalog.filters.fpv_drones },
    { key: 'liion_packs', label: t.catalog.filters.liion_packs },
    { key: 'drone_parts', label: t.catalog.filters.drone_parts },
    { key: 'diy_electronics', label: t.catalog.filters.diy_electronics },
  ];

  const chipIdle =
    'bg-[#FFFFFF] dark:bg-[#181A1D] text-[#4B4E54] dark:text-[#A4A8B0] border-[#D8D8D2] dark:border-[#2B2F36] hover:text-[#111214] dark:hover:text-[#F2F3F5] hover:border-[#9CA0A8] dark:hover:border-[#6B7280]';
  const chipActive =
    'bg-[#111214] dark:bg-[#D94E1F] text-[#FFFFFF] border-[#111214] dark:border-[#D94E1F]';

  return (
    <section className="py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <EditableText
              as="h1"
              editKey="catalog.sectionTitle"
              value={t.catalog.sectionTitle}
              className="text-3xl md:text-4xl font-bold tracking-tight text-[#111214] dark:text-[#F2F3F5] [text-wrap:balance]"
            />
            <EditableText
              as="p"
              multiline
              editKey="catalog.sectionSubtitle"
              value={t.catalog.sectionSubtitle}
              className="mt-3 text-[15px] leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0]"
            />
          </div>
        </div>

        {/* Interactive Filter Toolbar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-[#D8D8D2] dark:border-[#2B2F36]">
          <div
            role="tablist"
            aria-label={t.catalog.sectionTitle}
            className="flex flex-wrap items-center gap-1.5 p-1 bg-[#ECECE8] dark:bg-[#1C1F24] rounded-lg w-fit"
          >
            {filterButtons.map((btn) => {
              const isActive = activeCategory === btn.key;
              return (
                <button
                  key={btn.key}
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => handleCategoryChange(btn.key)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94E1F] ${
                    isActive
                      ? 'bg-[#FFFFFF] dark:bg-[#2A2E35] text-[#111214] dark:text-[#F2F3F5] shadow-xs'
                      : 'text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5]'
                  }`}
                >
                  {btn.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#4B4E54] dark:text-[#A4A8B0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.catalog.searchPlaceholder}
                aria-label={t.catalog.searchPlaceholder}
                className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg text-[#111214] dark:text-[#F2F3F5] placeholder:text-[#737780] dark:placeholder:text-[#7E838C] focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
              />
            </div>

            <div className="flex items-center gap-2 bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg px-3 py-2">
              <SlidersHorizontal className="w-3.5 h-3.5 text-[#4B4E54] dark:text-[#A4A8B0] shrink-0" />
              <label htmlFor="catalog-sort" className="sr-only">
                {t.catalog.sortLabel}
              </label>
              <select
                id="catalog-sort"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="text-xs font-medium text-[#111214] dark:text-[#F2F3F5] bg-transparent dark:bg-[#181A1D] focus:outline-none cursor-pointer"
              >
                <option value="featured">{t.catalog.sortOptions.featured}</option>
                <option value="price_asc">{t.catalog.sortOptions.priceAsc}</option>
                <option value="price_desc">{t.catalog.sortOptions.priceDesc}</option>
              </select>
            </div>
          </div>
        </div>

        {/* Context-Aware Secondary Filter Bar (Only renders groups relevant to current selection) */}
        {hasAnyContextualFilterGroup && (
          <div className="py-4 border-b border-[#ECECE8] dark:border-[#24272D] flex flex-wrap items-center justify-between gap-x-6 gap-y-3">
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5">
              {/* Drone Parts: Part Type */}
              {activeCategory === 'drone_parts' && dronePartFilterContext.availableRoles.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737780] dark:text-[#8E939D] mr-1">
                    {t.catalog.subFilters.partTypeLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setPartRoleFilter('all');
                    }}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      dronePartFilterContext.effectiveRole === 'all' ? chipActive : chipIdle
                    }`}
                  >
                    {t.catalog.subFilters.allOption}
                  </button>
                  {dronePartFilterContext.availableRoles.map((role) => (
                    <button
                      key={role}
                      type="button"
                      onClick={() =>
                        setPartRoleFilter((curr) => (curr === role ? 'all' : role))
                      }
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        dronePartFilterContext.effectiveRole === role ? chipActive : chipIdle
                      }`}
                    >
                      {t.catalog.subFilters.roles[role]}
                    </button>
                  ))}
                </div>
              )}

              {/* Drone Parts: Prop Style (Open vs Ducted) — only if items in selection use styles */}
              {activeCategory === 'drone_parts' &&
                dronePartFilterContext.availableStyles.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737780] dark:text-[#8E939D] mr-1">
                      {t.catalog.subFilters.propStyleLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPropStyleFilter('all')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        dronePartFilterContext.effectiveStyle === 'all' ? chipActive : chipIdle
                      }`}
                    >
                      {t.catalog.subFilters.allOption}
                    </button>
                    {dronePartFilterContext.availableStyles.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() =>
                          setPropStyleFilter((curr) => (curr === st ? 'all' : st))
                        }
                        className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                          dronePartFilterContext.effectiveStyle === st ? chipActive : chipIdle
                        }`}
                      >
                        {st === 'open'
                          ? t.catalog.subFilters.styleOpen
                          : t.catalog.subFilters.styleDucted}
                      </button>
                    ))}
                  </div>
                )}

              {/* Drone Parts: Prop Size — only sizes matching current Part Type + Style */}
              {activeCategory === 'drone_parts' &&
                dronePartFilterContext.availableSizes.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737780] dark:text-[#8E939D] mr-1">
                      {t.catalog.subFilters.propSizeLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPropSizeFilter(null)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        dronePartFilterContext.effectiveSize === null ? chipActive : chipIdle
                      }`}
                    >
                      {t.catalog.subFilters.allOption}
                    </button>
                    {dronePartFilterContext.availableSizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() =>
                          setPropSizeFilter((curr) => (curr === sz ? null : sz))
                        }
                        className={`px-2 py-1 text-xs font-mono font-medium rounded-md border tabular-nums transition-colors cursor-pointer ${
                          dronePartFilterContext.effectiveSize === sz ? chipActive : chipIdle
                        }`}
                      >
                        {sz.toFixed(1)}"
                      </button>
                    ))}
                  </div>
                )}

              {/* Drone Parts: Cell Count — only when Frames/Motors in selection have cells */}
              {activeCategory === 'drone_parts' &&
                dronePartFilterContext.availableCells.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737780] dark:text-[#8E939D] mr-1">
                      {t.catalog.subFilters.cellsLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCellFilter(null)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        dronePartFilterContext.effectiveCell === null ? chipActive : chipIdle
                      }`}
                    >
                      {t.catalog.subFilters.allOption}
                    </button>
                    {dronePartFilterContext.availableCells.map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => setCellFilter((curr) => (curr === c ? null : c))}
                        className={`px-2 py-1 text-xs font-mono font-medium rounded-md border tabular-nums transition-colors cursor-pointer ${
                          dronePartFilterContext.effectiveCell === c ? chipActive : chipIdle
                        }`}
                      >
                        {c}S
                      </button>
                    ))}
                  </div>
                )}

              {/* FPV Drones: Prop Style */}
              {activeCategory === 'fpv_drones' &&
                categorySpecificContext.availableDroneStyles.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737780] dark:text-[#8E939D] mr-1">
                      {t.catalog.subFilters.propStyleLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDroneStyleFilter('all')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        categorySpecificContext.effectiveDroneStyle === 'all'
                          ? chipActive
                          : chipIdle
                      }`}
                    >
                      {t.catalog.subFilters.allOption}
                    </button>
                    {categorySpecificContext.availableDroneStyles.map((st) => (
                      <button
                        key={st}
                        type="button"
                        onClick={() =>
                          setDroneStyleFilter((curr) => (curr === st ? 'all' : st))
                        }
                        className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                          categorySpecificContext.effectiveDroneStyle === st
                            ? chipActive
                            : chipIdle
                        }`}
                      >
                        {st === 'open'
                          ? t.catalog.subFilters.styleOpen
                          : t.catalog.subFilters.styleDucted}
                      </button>
                    ))}
                  </div>
                )}

              {/* FPV Drones: Prop Size Class */}
              {activeCategory === 'fpv_drones' &&
                categorySpecificContext.availableDroneSizes.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737780] dark:text-[#8E939D] mr-1">
                      {t.catalog.subFilters.propSizeLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDroneSizeFilter(null)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        categorySpecificContext.effectiveDroneSize === null ? chipActive : chipIdle
                      }`}
                    >
                      {t.catalog.subFilters.allOption}
                    </button>
                    {categorySpecificContext.availableDroneSizes.map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() =>
                          setDroneSizeFilter((curr) => (curr === sz ? null : sz))
                        }
                        className={`px-2 py-1 text-xs font-mono font-medium rounded-md border tabular-nums transition-colors cursor-pointer ${
                          categorySpecificContext.effectiveDroneSize === sz ? chipActive : chipIdle
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                )}

              {/* Li-Ion Packs: Cell Format */}
              {activeCategory === 'liion_packs' &&
                categorySpecificContext.availablePackFormats.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737780] dark:text-[#8E939D] mr-1">
                      {t.catalog.subFilters.cellFormatLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPackFormatFilter('all')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        categorySpecificContext.effectivePackFormat === 'all'
                          ? chipActive
                          : chipIdle
                      }`}
                    >
                      {t.catalog.subFilters.allOption}
                    </button>
                    {categorySpecificContext.availablePackFormats.map((fmt) => (
                      <button
                        key={fmt}
                        type="button"
                        onClick={() =>
                          setPackFormatFilter((curr) => (curr === fmt ? 'all' : fmt))
                        }
                        className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md border tabular-nums transition-colors cursor-pointer ${
                          categorySpecificContext.effectivePackFormat === fmt
                            ? chipActive
                            : chipIdle
                        }`}
                      >
                        {fmt}
                      </button>
                    ))}
                  </div>
                )}

              {/* Li-Ion Packs: Series */}
              {activeCategory === 'liion_packs' &&
                categorySpecificContext.availablePackSeries.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737780] dark:text-[#8E939D] mr-1">
                      {t.catalog.subFilters.seriesLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setPackSeriesFilter(null)}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        categorySpecificContext.effectivePackSeries === null
                          ? chipActive
                          : chipIdle
                      }`}
                    >
                      {t.catalog.subFilters.allOption}
                    </button>
                    {categorySpecificContext.availablePackSeries.map((ser) => (
                      <button
                        key={ser}
                        type="button"
                        onClick={() =>
                          setPackSeriesFilter((curr) => (curr === ser ? null : ser))
                        }
                        className={`px-2 py-1 text-xs font-mono font-medium rounded-md border tabular-nums transition-colors cursor-pointer ${
                          categorySpecificContext.effectivePackSeries === ser
                            ? chipActive
                            : chipIdle
                        }`}
                      >
                        {ser}
                      </button>
                    ))}
                  </div>
                )}

              {/* DIY Electronics: Equipment Type */}
              {activeCategory === 'diy_electronics' &&
                categorySpecificContext.availableDiyGroups.length > 1 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737780] dark:text-[#8E939D] mr-1">
                      {t.catalog.subFilters.diyTypeLabel}
                    </span>
                    <button
                      type="button"
                      onClick={() => setDiyGroupFilter('all')}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        categorySpecificContext.effectiveDiyGroup === 'all' ? chipActive : chipIdle
                      }`}
                    >
                      {t.catalog.subFilters.allOption}
                    </button>
                    {categorySpecificContext.availableDiyGroups.map((grp) => (
                      <button
                        key={grp}
                        type="button"
                        onClick={() =>
                          setDiyGroupFilter((curr) => (curr === grp ? 'all' : grp))
                        }
                        className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                          categorySpecificContext.effectiveDiyGroup === grp ? chipActive : chipIdle
                        }`}
                      >
                        {grp === 'electronics'
                          ? t.catalog.subFilters.diyElectronics
                          : t.catalog.subFilters.diyBench}
                      </button>
                    ))}
                  </div>
                )}

              {/* Shared: Availability — only shown when both statuses exist in current selection */}
              {sharedFilterContext.availableStocks.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737780] dark:text-[#8E939D] mr-1">
                    {t.catalog.subFilters.availabilityLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => setStockFilter('all')}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      sharedFilterContext.effectiveStock === 'all' ? chipActive : chipIdle
                    }`}
                  >
                    {t.catalog.subFilters.allOption}
                  </button>
                  {sharedFilterContext.availableStocks.map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setStockFilter((curr) => (curr === st ? 'all' : st))}
                      className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                        sharedFilterContext.effectiveStock === st ? chipActive : chipIdle
                      }`}
                    >
                      {st === 'in_stock' ? t.catalog.inStock : t.catalog.builtToOrder}
                    </button>
                  ))}
                </div>
              )}

              {/* Shared: Price Tier — only shown when multiple tiers exist in current selection */}
              {sharedFilterContext.availableTiers.length > 1 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#737780] dark:text-[#8E939D] mr-1">
                    {t.catalog.subFilters.priceLabel}
                  </span>
                  <button
                    type="button"
                    onClick={() => setPriceFilter('all')}
                    className={`px-2.5 py-1 text-xs font-medium rounded-md border transition-colors cursor-pointer ${
                      sharedFilterContext.effectivePrice === 'all' ? chipActive : chipIdle
                    }`}
                  >
                    {t.catalog.subFilters.allOption}
                  </button>
                  {sharedFilterContext.availableTiers.map((tier) => (
                    <button
                      key={tier}
                      type="button"
                      onClick={() => setPriceFilter((curr) => (curr === tier ? 'all' : tier))}
                      className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md border tabular-nums transition-colors cursor-pointer ${
                        sharedFilterContext.effectivePrice === tier ? chipActive : chipIdle
                      }`}
                    >
                      {tier === 'under_50'
                        ? t.catalog.subFilters.priceUnder50
                        : tier === '50_150'
                        ? t.catalog.subFilters.price50to150
                        : t.catalog.subFilters.priceOver150}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center gap-3 ml-auto shrink-0">
              <span className="font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0] tabular-nums">
                {filteredProducts.length} {t.catalog.subFilters.itemsCount}
              </span>
              {hasActiveSubFilters && (
                <button
                  type="button"
                  onClick={clearSubFilters}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#D94E1F] hover:underline cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>{t.catalog.subFilters.clearFilters}</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* Product Grid */}
        {filteredProducts.length === 0 ? (
          <div className="py-16 text-center bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl mt-8">
            <p className="text-sm text-[#4B4E54] dark:text-[#A4A8B0]">{t.catalog.noResults}</p>
            <button
              onClick={() => {
                setActiveCategory('all');
                setSearchQuery('');
                clearSubFilters();
              }}
              className="mt-4 px-4 py-2 text-xs font-medium text-[#FFFFFF] bg-[#111214] dark:bg-[#2A2E35] rounded-lg hover:bg-[#D94E1F] dark:hover:bg-[#D94E1F] transition-colors cursor-pointer"
            >
              {t.catalog.resetFilters}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7 mt-8">
            {filteredProducts.map((product) => {
              const isAdded = justAddedId === product.id;
              return (
                <article
                  key={product.id}
                  onClick={() => onSelectProduct(product)}
                  className="group bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl overflow-hidden flex flex-col cursor-pointer transition-transform duration-200 hover:-translate-y-0.5 hover:border-[#B5B5AD] dark:hover:border-[#4B5563]"
                >
                  <div className="aspect-[4/3] w-full bg-[#ECECE8] dark:bg-[#22252A] overflow-hidden border-b border-[#D8D8D2] dark:border-[#2B2F36]">
                    <ProductMedia product={product} alt={product.name[locale]} />
                  </div>

                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-2 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                        <span>{t.catalog.categoryNames[product.category]}</span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            product.stockStatus === 'in_stock'
                              ? 'text-[#15803D] dark:text-[#4ADE80] font-medium'
                              : 'text-[#B45309] dark:text-[#FBBF24] font-medium'
                          }
                        >
                          {product.stockStatus === 'in_stock'
                            ? t.catalog.inStock
                            : t.catalog.builtToOrder}
                        </span>
                      </div>

                      <EditableText
                        as="h3"
                        productEdit={{ id: product.id, field: 'name' }}
                        value={product.name[locale]}
                        className="mt-1.5 text-base font-semibold text-[#111214] dark:text-[#F2F3F5] leading-snug"
                      />

                      <EditableText
                        as="p"
                        multiline
                        productEdit={{ id: product.id, field: 'shortSpec' }}
                        value={product.shortSpec[locale]}
                        className="mt-1.5 font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0] leading-relaxed line-clamp-2"
                      />
                    </div>

                    <div className="pt-3 border-t border-[#ECECE8] dark:border-[#24272D] flex items-center justify-between gap-3">
                      <span className="font-mono text-[15px] font-semibold text-[#111214] dark:text-[#F2F3F5] tabular-nums">
                        € {product.price.toFixed(2)}
                      </span>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onSelectProduct(product);
                          }}
                          className="px-3 py-2 text-xs font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                        >
                          {t.catalog.quickView}
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleQuickAdd(e, product)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#D94E1F] ${
                            isAdded
                              ? 'bg-[#15803D] text-[#FFFFFF]'
                              : 'bg-[#111214] dark:bg-[#2A2E35] text-[#FFFFFF] hover:bg-[#D94E1F] dark:hover:bg-[#D94E1F]'
                          }`}
                        >
                          {isAdded ? (
                            <>
                              <Check className="w-3.5 h-3.5" />
                              <span>{t.catalog.addedFeedback}</span>
                            </>
                          ) : (
                            <>
                              <Plus className="w-3.5 h-3.5" />
                              <span>{t.catalog.addToCart}</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
};
