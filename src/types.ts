export type Locale = 'en' | 'nl';

export type AppRoute =
  | '/'
  | '/shop'
  | '/drone-configurator'
  | '/li-ion-configurator'
  | '/3d-print'
  | '/tools'
  | '/admin';

export type ShopSortOption = 'featured' | 'popular' | 'newest' | 'price_asc' | 'price_desc';

export type ProductCategory = string;

export type StockStatus = string;

export interface ShopPreset {
  listingType?: 'all' | ProductListingType;
  condition?: 'all' | ProductCondition;
  sortBy?: ShopSortOption;
  category?: 'all' | ProductCategory;
  nonce?: number;
}

export type ProductCondition = 'new' | 'used' | 'opened';

export type ProductListingType = 'retail' | 'resale' | 'custom';

export type StatusTone = 'green' | 'amber' | 'red' | 'blue' | 'neutral';

export interface SubcategoryOption {
  id: string;
  label: BilingualText;
  builtIn?: boolean;
}

export interface CategoryOption {
  id: string;
  label: BilingualText;
  subcategories: SubcategoryOption[];
  builtIn?: boolean;
}

export interface AvailabilityStatusOption {
  id: string;
  label: BilingualText;
  tone: StatusTone;
  builtIn?: boolean;
}

export type DronePropStyle = 'open' | 'ducted';

export type DronePartRole = 'frame' | 'motor' | 'prop' | 'video' | 'rx' | 'gps';

export interface ConfiguratorPartMeta {
  role: DronePartRole;
  styles?: DronePropStyle[];
  propSizes?: number[];
  minPropSize?: number;
  maxPropSize?: number;
  cells?: number[];
  videoIds?: string[];
  weightG: number;
  auwAllowanceG?: number;
  baseFlightMin?: number;
  flightMultiplier?: number;
}

export interface BilingualText {
  en: string;
  nl: string;
}

export interface ProductVariant {
  id: string;
  label: BilingualText;
  priceDelta: number;
  skuSuffix: string;
}

export interface ProductSpecRow {
  label: BilingualText;
  value: BilingualText;
}

export interface Product {
  id: string;
  sku: string;
  category: ProductCategory;
  subcategory?: string;
  condition?: ProductCondition;
  listingType?: ProductListingType;
  name: BilingualText;
  shortSpec: BilingualText;
  description: BilingualText;
  price: number;
  stockStatus: StockStatus;
  leadTimeDays: number;
  image?: string;
  svgType?:
  | 'cruiser_7'
  | 'pack_4s_18650'
  | 'elrs_rx'
  | 'soldering_iron'
  | 'drone_frame'
  | 'drone_motor'
  | 'drone_prop'
  | 'video_vtx'
    | 'gps_module'
  | 'print_3d';
  variants: ProductVariant[];
  specs: ProductSpecRow[];
  configuratorMeta?: ConfiguratorPartMeta;
  isPopular?: boolean;
  isNewArrival?: boolean;
  addedAt?: number;
}

export interface CustomBuildSpecLine {
  label: string;
  value: string;
}

export interface CartItem {
  cartItemId: string;
  kind: 'catalog' | 'custom_drone' | 'custom_liion' | 'custom_3d_print';
  title: string;
  subtitle: string;
  unitPrice: number;
  quantity: number;
  image?: string;
  customSpecs?: CustomBuildSpecLine[];
  notes?: string;
}

export interface DroneConfigState {
  propStyle: DronePropStyle;
  propSize: number;
  cellCount: number;
  videoId: string;
  frameId: string;
  motorId: string;
  propId: string;
  rxId: string;
  gpsId: string;
  tuningId: string;
  notes: string;
}

export interface LiIonConfigState {
  cellFormat: '21700' | '18650';
  cellId: string;
  series: number;
  parallel: number;
  layoutCols: number;
  layoutShape: 'grid' | 'triangle';
  connectorId: string;
  wireGaugeId: string;
  bmsId: string;
  notes: string;
}

export interface DronePropSizeOption {
  size: number;
  styles: DronePropStyle[];
}

export interface DroneCellCountOption {
  cells: number;
  minPropSize: number;
  maxPropSize: number;
}

export interface DroneTuningOption {
  id: string;
  name: BilingualText;
  detail: BilingualText;
  price: number;
  leadExtraDays: number;
}

export interface LiIonConnectorOption {
  id: string;
  name: string;
  maxRecommendedAmps: number;
  price: number;
}

export interface LiIonWireGaugeOption {
  id: string;
  name: string;
  awg: number;
  maxRecommendedAmps: number;
  price: number;
}

export interface LiIonBmsOption {
  id: string;
  name: BilingualText;
  detail: BilingualText;
  price: number;
  weightG: number;
}

export interface SiteContextMetric {
  value: string;
  label: BilingualText;
}

export interface SiteContextPillar {
  index: string;
  title: BilingualText;
  body: BilingualText;
}

export interface SiteContext {
  brandName: string;
  utilityBanner: BilingualText;
  freeShippingThreshold: number;
  shippingRates: {
    nl: number;
    beDe: number;
    eu: number;
  };
  hero: {
    locationLine: BilingualText;
    headline: BilingualText;
    subtitle: BilingualText;
    trustLine: BilingualText;
  };
  metrics: SiteContextMetric[];
  workshop: {
    sectionTitle: BilingualText;
    sectionSubtitle: BilingualText;
    pillars: SiteContextPillar[];
  };
  footer: {
    workshopAddress: BilingualText;
    kvkLine: BilingualText;
    copyright: BilingualText;
  };
}


