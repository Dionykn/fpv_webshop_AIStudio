import {
  AvailabilityStatusOption,
  CategoryOption,
  Locale,
  Product,
  ProductCondition,
  ProductListingType,
  StatusTone,
} from '../types';

export const DEFAULT_CATEGORIES: CategoryOption[] = [
  {
    id: 'fpv_drones',
    label: { en: 'FPV Drones', nl: 'FPV Drones' },
    builtIn: true,
    subcategories: [
      { id: 'long_range', label: { en: 'Long-Range', nl: 'Lange Afstand' }, builtIn: true },
      { id: 'cinewhoop', label: { en: 'Cinewhoop', nl: 'Cinewhoop' }, builtIn: true },
      { id: 'freestyle', label: { en: 'Freestyle', nl: 'Freestyle' }, builtIn: true },
    ],
  },
  {
    id: 'liion_packs',
    label: { en: 'Li-Ion Packs', nl: "Li-Ion Accu's" },
    builtIn: true,
    subcategories: [
      { id: '21700_packs', label: { en: '21700 Packs', nl: '21700 Pakketten' }, builtIn: true },
      { id: '18650_packs', label: { en: '18650 Packs', nl: '18650 Pakketten' }, builtIn: true },
      { id: 'custom_cells', label: { en: 'Loose Cells', nl: 'Losse Cellen' }, builtIn: true },
    ],
  },
  {
    id: 'drone_parts',
    label: { en: 'Drone Parts', nl: 'Drone Onderdelen' },
    builtIn: true,
    subcategories: [
      { id: 'frames', label: { en: 'Frames', nl: 'Frames' }, builtIn: true },
      { id: 'motors', label: { en: 'Motors', nl: 'Motoren' }, builtIn: true },
      { id: 'propellers', label: { en: 'Propellers', nl: 'Propellers' }, builtIn: true },
      { id: 'video', label: { en: 'Video Systems', nl: 'Videosystemen' }, builtIn: true },
      { id: 'receivers', label: { en: 'Receivers', nl: 'Ontvangers' }, builtIn: true },
      { id: 'gps', label: { en: 'GPS & Navigation', nl: 'GPS & Navigatie' }, builtIn: true },
    ],
  },
  {
    id: 'diy_electronics',
    label: { en: 'DIY Electronics', nl: 'DIY Elektronica' },
    builtIn: true,
    subcategories: [
      { id: 'flight_rf', label: { en: 'Flight & RF', nl: 'Vlucht & RF' }, builtIn: true },
      { id: 'bench_tools', label: { en: 'Bench & Soldering', nl: 'Werkbank & Lassen' }, builtIn: true },
    ],
  },
  {
    id: '3d_prints',
    label: { en: '3D Prints', nl: '3D Prints' },
    builtIn: true,
    subcategories: [
      { id: 'mounts', label: { en: 'Camera & Antenna Mounts', nl: 'Camera & Antenne Steunen' }, builtIn: true },
      { id: 'protectors', label: { en: 'Arm Guards & Skids', nl: 'Armbeschermers & Skids' }, builtIn: true },
    ],
  },
];

export const DEFAULT_AVAILABILITY_STATUSES: AvailabilityStatusOption[] = [
  {
    id: 'in_stock',
    label: { en: 'In Stock', nl: 'Op voorraad' },
    tone: 'green',
    builtIn: true,
  },
  {
    id: 'built_to_order',
    label: { en: 'Built to Order', nl: 'Op bestelling' },
    tone: 'amber',
    builtIn: true,
  },
  {
    id: 'low_stock',
    label: { en: 'Low Stock', nl: 'Beperkte voorraad' },
    tone: 'amber',
    builtIn: true,
  },
  {
    id: 'pre_order',
    label: { en: 'Pre-Order', nl: 'Pre-order' },
    tone: 'blue',
    builtIn: true,
  },
  {
    id: 'out_of_stock',
    label: { en: 'Out of Stock', nl: 'Niet op voorraad' },
    tone: 'red',
    builtIn: true,
  },
];

export function slugifyTaxonomyId(text: string, existingIds: string[], fallbackPrefix = 'item'): string {
  const base = text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  const root = base || `${fallbackPrefix}_${Date.now()}`;
  if (!existingIds.includes(root)) return root;
  let counter = 2;
  while (existingIds.includes(`${root}_${counter}`)) {
    counter += 1;
  }
  return `${root}_${counter}`;
}

export function mergeWithBuiltInCategories(saved: unknown): CategoryOption[] {
  if (!Array.isArray(saved) || saved.length === 0) {
    return structuredClone(DEFAULT_CATEGORIES);
  }
  const byId = new Map<string, CategoryOption>();
  for (const def of DEFAULT_CATEGORIES) {
    byId.set(def.id, structuredClone(def));
  }
  for (const item of saved) {
    if (!item || typeof item !== 'object') continue;
    const cat = item as Partial<CategoryOption>;
    if (typeof cat.id !== 'string' || !cat.label?.en) continue;
    const existing = byId.get(cat.id);
    const incomingSubs = Array.isArray(cat.subcategories) ? cat.subcategories : [];
    if (existing) {
      const subMap = new Map(existing.subcategories.map((s) => [s.id, s]));
      for (const s of incomingSubs) {
        if (s && typeof s.id === 'string' && s.label?.en && !subMap.has(s.id)) {
          subMap.set(s.id, s);
        }
      }
      byId.set(cat.id, {
        ...existing,
        label: cat.label,
        subcategories: Array.from(subMap.values()),
      });
    } else {
      byId.set(cat.id, {
        id: cat.id,
        label: {
          en: cat.label.en,
          nl: cat.label.nl || cat.label.en,
        },
        subcategories: incomingSubs.filter((s) => s && typeof s.id === 'string' && s.label?.en),
        builtIn: false,
      });
    }
  }
  return Array.from(byId.values());
}

export function mergeWithBuiltInStatuses(saved: unknown): AvailabilityStatusOption[] {
  if (!Array.isArray(saved) || saved.length === 0) {
    return structuredClone(DEFAULT_AVAILABILITY_STATUSES);
  }
  const byId = new Map<string, AvailabilityStatusOption>();
  for (const def of DEFAULT_AVAILABILITY_STATUSES) {
    byId.set(def.id, structuredClone(def));
  }
  for (const item of saved) {
    if (!item || typeof item !== 'object') continue;
    const st = item as Partial<AvailabilityStatusOption>;
    if (typeof st.id !== 'string' || !st.label?.en) continue;
    const existing = byId.get(st.id);
    if (existing) {
      byId.set(st.id, {
        ...existing,
        label: st.label,
        tone: st.tone ?? existing.tone,
      });
    } else {
      byId.set(st.id, {
        id: st.id,
        label: {
          en: st.label.en,
          nl: st.label.nl || st.label.en,
        },
        tone: st.tone ?? 'neutral',
        builtIn: false,
      });
    }
  }
  return Array.from(byId.values());
}

export function getCategoryLabel(
  categories: CategoryOption[],
  categoryId: string,
  locale: Locale
): string {
  const found = categories.find((c) => c.id === categoryId);
  if (found) return found.label[locale] || found.label.en;
  return categoryId;
}

export function getSubcategoryLabel(
  categories: CategoryOption[],
  categoryId: string,
  subcategoryId: string | undefined,
  locale: Locale
): string | null {
  if (!subcategoryId) return null;
  const cat = categories.find((c) => c.id === categoryId);
  const sub = cat?.subcategories.find((s) => s.id === subcategoryId);
  if (sub) return sub.label[locale] || sub.label.en;
  return subcategoryId;
}

export function getStatusOption(
  statuses: AvailabilityStatusOption[],
  statusId: string
): AvailabilityStatusOption {
  const found = statuses.find((s) => s.id === statusId);
  if (found) return found;
  return {
    id: statusId,
    label: { en: statusId, nl: statusId },
    tone: 'neutral',
  };
}

export function getStatusTextClass(tone: StatusTone): string {
  switch (tone) {
    case 'green':
      return 'text-[#15803D] dark:text-[#4ADE80] font-medium';
    case 'amber':
      return 'text-[#B45309] dark:text-[#FBBF24] font-medium';
    case 'red':
      return 'text-[#DC2626] dark:text-[#F87171] font-medium';
    case 'blue':
      return 'text-[#1D4ED8] dark:text-[#60A5FA] font-medium';
    default:
      return 'text-[#4B4E54] dark:text-[#A4A8B0] font-medium';
  }
}

export const PRODUCT_CONDITIONS: readonly ProductCondition[] = ['new', 'opened', 'used'];

export const RESALE_CONDITIONS: readonly ProductCondition[] = ['opened', 'used'];

export const PRODUCT_LISTING_TYPES: readonly ProductListingType[] = ['retail', 'resale', 'custom'];

export function resolveProductListingType(product: Product): ProductListingType {
  if (
    product.listingType === 'retail' ||
    product.listingType === 'resale' ||
    product.listingType === 'custom'
  ) {
    return product.listingType;
  }
  if (product.condition === 'opened' || product.condition === 'used') {
    return 'resale';
  }
  if (
    (product.condition as string) === 'mixed' ||
    product.category === 'fpv_drones' ||
    product.category === 'liion_packs' ||
    product.stockStatus === 'built_to_order'
  ) {
    return 'custom';
  }
  return 'retail';
}

export function resolveProductCondition(product: Product): ProductCondition {
  const listingType = resolveProductListingType(product);
  if (listingType === 'resale') {
    return product.condition === 'opened' ? 'opened' : 'used';
  }
  return 'new';
}

export function getConditionBadgeClass(condition: ProductCondition): string {
  switch (condition) {
    case 'new':
      return 'bg-[#F0FDF4] dark:bg-[#122419] text-[#15803D] dark:text-[#4ADE80] border-[#BBF7D0] dark:border-[#166534]';
    case 'opened':
      return 'bg-[#FFFBEB] dark:bg-[#261E11] text-[#B45309] dark:text-[#FBBF24] border-[#FDE68A] dark:border-[#92400E]';
    case 'used':
      return 'bg-[#F3F4F6] dark:bg-[#24272D] text-[#374151] dark:text-[#D1D5DB] border-[#D1D5DB] dark:border-[#3A3D45]';
  }
}

export function getListingTypeBadgeClass(listingType: ProductListingType): string {
  switch (listingType) {
    case 'retail':
      return 'bg-[#EFF6FF] dark:bg-[#172133] text-[#1D4ED8] dark:text-[#93C5FD] border-[#BFDBFE] dark:border-[#1E3A8A]';
    case 'resale':
      return 'bg-[#F5F3FF] dark:bg-[#201930] text-[#6D28D9] dark:text-[#C4B5FD] border-[#DDD6FE] dark:border-[#4C1D95]';
    case 'custom':
      return 'bg-[#FFF5F0] dark:bg-[#2A1914] text-[#C2410C] dark:text-[#FDBA74] border-[#FDBA74] dark:border-[#9A3412]';
  }
}

export function getUnifiedStatusBadgeClass(
  listingType: ProductListingType,
  _condition?: ProductCondition
): string {
  return getListingTypeBadgeClass(listingType);
}

export function getConditionLabelForType(
  listingType: ProductListingType,
  condition: ProductCondition,
  catalogCopy: {
    listingTypes: { retail: string; resale: string; custom: string };
    conditions: { new: string; opened: string; used: string };
  }
): string {
  if (listingType === 'resale') {
    return condition === 'opened' ? catalogCopy.conditions.opened : catalogCopy.conditions.used;
  }
  if (listingType === 'custom') {
    return catalogCopy.listingTypes.custom;
  }
  return catalogCopy.conditions.new;
}

export function formatUnifiedProductStatus(
  listingType: ProductListingType,
  condition: ProductCondition,
  catalogCopy: {
    listingTypes: { retail: string; resale: string; custom: string };
    conditions: { new: string; opened: string; used: string };
  }
): string {
  const typeLabel = catalogCopy.listingTypes[listingType];
  if (listingType === 'retail') {
    return `${typeLabel} · ${catalogCopy.conditions.new}`;
  }
  if (listingType === 'resale') {
    const condLabel =
      condition === 'opened' ? catalogCopy.conditions.opened : catalogCopy.conditions.used;
    return `${typeLabel} · ${condLabel}`;
  }
  return typeLabel;
}



