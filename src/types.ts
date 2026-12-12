export type Locale = 'en' | 'nl';

export type AppRoute =
  | '/'
  | '/shop'
  | '/drone-configurator'
  | '/li-ion-configurator'
  | '/3d-print'
  | '/tools'
  | '/admin';

export type ProductCategory =
  | 'fpv_drones'
  | 'liion_packs'
  | 'drone_parts'
  | 'diy_electronics'
  | '3d_prints';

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
  name: BilingualText;
  shortSpec: BilingualText;
  description: BilingualText;
  price: number;
  stockStatus: 'in_stock' | 'built_to_order';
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
configuratorMeta ?: ConfiguratorPartMeta;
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
  connectorId: string;
  bmsId: string;
  notes: string;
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

