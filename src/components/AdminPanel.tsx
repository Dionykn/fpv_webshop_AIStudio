import React, { useEffect, useMemo, useState } from 'react';
import {
  Plus,
  Pencil,
  Copy,
  Trash2,
  RotateCcw,
  Search,
  X,
  Upload,
  FolderTree,
  AlertTriangle,
  Check,
} from 'lucide-react';
import { Dictionary } from '../i18n';
import {
  AvailabilityStatusOption,
  CategoryOption,
  ConfiguratorPartMeta,
  DronePartRole,
  DronePropStyle,
  Locale,
  Product,
  ProductCategory,
  ProductSpecRow,
  ProductVariant,
  StatusTone,
  SubcategoryOption,
} from '../types';
import { droneCellCounts, dronePropSizes } from '../data/catalog';
import {
  PRODUCT_LISTING_TYPES,
  RESALE_CONDITIONS,
  formatUnifiedProductStatus,
  getCategoryLabel,
  getConditionLabelForType,
  getStatusOption,
  getStatusTextClass,
  getSubcategoryLabel,
  getUnifiedStatusBadgeClass,
  resolveProductCondition,
  resolveProductListingType,
} from '../data/taxonomy';
import { ProductMedia } from './ProductMedia';

interface AdminPanelProps {
  locale: Locale;
  t: Dictionary;
  products: Product[];
  categories: CategoryOption[];
  availabilityStatuses: AvailabilityStatusOption[];
  onSaveProduct: (product: Product, isNew: boolean) => void;
  onDeleteProduct: (productId: string) => void;
  onResetDefaults: () => void;
  onAddCategory: (labelEn: string, labelNl: string) => CategoryOption;
  onUpdateCategory: (categoryId: string, labelEn: string, labelNl: string) => void;
  onAddSubcategory: (categoryId: string, labelEn: string, labelNl: string) => SubcategoryOption | null;
  onUpdateSubcategory: (categoryId: string, subcategoryId: string, labelEn: string, labelNl: string) => void;
  onDeleteCategory: (categoryId: string) => void;
  onDeleteSubcategory: (categoryId: string, subcategoryId: string) => void;
  onResetCategories: () => void;
  onAddStatus: (labelEn: string, labelNl: string, tone: StatusTone) => AvailabilityStatusOption;
  onDeleteStatus: (statusId: string) => void;
}

const STUDIO_VISUAL_PRESETS: Array<{
  key: string;
  label: string;
  image?: string;
  svgType?: Product['svgType'];
}> = [
  {
    key: 'photo_lr5',
    label: 'Photo: 5" Long-Range FPV Drone',
    image: '/src/assets/images/product_fpv_longrange_5_1796523067391.jpg',
  },
  {
    key: 'photo_cw35',
    label: 'Photo: 3.5" Cinewhoop FPV Drone',
    image: '/src/assets/images/product_fpv_cinewhoop_35_1796523067933.jpg',
  },
  {
    key: 'photo_6s2p',
    label: 'Photo: 6S2P 21700 Li-Ion Pack',
    image: '/src/assets/images/product_liion_pack_6s2p_1796523067446.jpg',
  },
  {
    key: 'photo_fc',
    label: 'Photo: F722 + 60A ESC Stack',
    image: '/src/assets/images/product_diy_fc_stack_1796523068262.jpg',
  },
  {
    key: 'photo_welder',
    label: 'Photo: PulseWeld Spot Welder',
    image: '/src/assets/images/product_diy_spot_welder_1796523067983.jpg',
  },
  {
    key: 'photo_tg_lite',
    label: 'Photo: Toothgrinder Lite Frame',
    image: '/src/assets/images/frame_tg_lite.jpg',
  },
  {
    key: 'photo_tg',
    label: 'Photo: Toothgrinder Frame',
    image: '/src/assets/images/frame_tg.jpg',
  },
  {
    key: 'photo_tg_max',
    label: 'Photo: Toothgrinder Max Frame',
    image: '/src/assets/images/frame_tg_max.jpg',
  },
  {
    key: 'photo_twiglet',
    label: 'Photo: TWIGLET Carbon Frame',
    image: '/assets/aistudio/image_4d08d935.png',
  },
  {
    key: 'photo_freestyle_5_238',
    label: 'Photo: 5" Freestyle 238mm Carbon Frame',
    image: '/assets/aistudio/image_6038e25f.png',
  },
  {
    key: 'svg_cruiser_7',
    label: 'Schematic: 7" Twin-Arm Frame',
    svgType: 'cruiser_7',
  },
  {
    key: 'svg_pack_4s',
    label: 'Schematic: 4S1P 18650 Pack',
    svgType: 'pack_4s_18650',
  },
  {
    key: 'svg_elrs_rx',
    label: 'Schematic: Diversity ELRS RX',
    svgType: 'elrs_rx',
  },
  {
    key: 'svg_iron',
    label: 'Schematic: 100W PD Soldering Iron',
    svgType: 'soldering_iron',
  },
  {
    key: 'svg_drone_frame',
    label: 'Schematic: T700 Carbon Frame + Stack',
    svgType: 'drone_frame',
  },
  {
    key: 'svg_drone_motor',
    label: 'Schematic: Brushless Motor Set (4×)',
    svgType: 'drone_motor',
  },
  {
    key: 'svg_drone_prop',
    label: 'Schematic: Polycarbonate Prop Set',
    svgType: 'drone_prop',
  },
  {
    key: 'svg_video_vtx',
    label: 'Schematic: FPV VTX + Camera Module',
    svgType: 'video_vtx',
  },
  {
    key: 'svg_gps_module',
    label: 'Schematic: M10 GNSS + Compass',
    svgType: 'gps_module',
  },
];

type VisualMode = 'preset' | 'url' | 'upload';

interface NumericInputProps {
  value: number;
  onCommit: (next: number) => void;
  min?: number;
  max?: number;
  step?: string;
  integer?: boolean;
  fallback?: number;
  placeholder?: string;
  required?: boolean;
  className?: string;
}

const NumericInput: React.FC<NumericInputProps> = ({
  value,
  onCommit,
  min,
  max,
  step = '1',
  integer = false,
  fallback = 0,
  placeholder,
  required,
  className,
}) => {
  const [draft, setDraft] = useState<string>(() => String(value));
  const [focused, setFocused] = useState(false);

  useEffect(() => {
    if (!focused) {
      setDraft(String(value));
    }
  }, [value, focused]);

  const clampValue = (num: number) => {
    let next = integer ? Math.round(num) : num;
    if (min !== undefined && next < min) next = min;
    if (max !== undefined && next > max) next = max;
    return next;
  };

  return (
    <input
      type="number"
      min={min}
      max={max}
      step={step}
      required={required}
      placeholder={placeholder}
      value={draft}
      onFocus={() => setFocused(true)}
      onChange={(e) => {
        const raw = e.target.value;
        setDraft(raw);
        const trimmed = raw.trim();
        if (trimmed === '' || trimmed === '-' || trimmed === '.' || trimmed === '-.') {
          return;
        }
        const parsed = Number(trimmed);
        if (!Number.isNaN(parsed) && Number.isFinite(parsed)) {
          onCommit(clampValue(parsed));
        }
      }}
      onBlur={() => {
        setFocused(false);
        const trimmed = draft.trim();
        const parsed = Number(trimmed);
        const finalVal =
          trimmed === '' || Number.isNaN(parsed) || !Number.isFinite(parsed)
            ? clampValue(fallback)
            : clampValue(parsed);
        onCommit(finalVal);
        setDraft(String(finalVal));
      }}
      className={className}
    />
  );
};

function createEmptyProduct(categories: CategoryOption[]): Product {
  const defaultCat = categories[0]?.id ?? 'fpv_drones';
  const defaultSub = categories[0]?.subcategories[0]?.id;
  return {
    id: `vw-custom-${Date.now()}`,
    sku: `VW-NEW-${Math.floor(100 + Math.random() * 900)}`,
    category: defaultCat,
    ...(defaultSub ? { subcategory: defaultSub } : {}),
    condition: 'new',
    listingType: 'retail',
    name: { en: '', nl: '' },
    shortSpec: { en: '', nl: '' },
    description: { en: '', nl: '' },
    price: 99,
    stockStatus: 'in_stock',
    leadTimeDays: 1,
    image: STUDIO_VISUAL_PRESETS[0].image,
    variants: [
      {
        id: 'std',
        label: { en: 'Standard Edition', nl: 'Standaard Uitvoering' },
        priceDelta: 0,
        skuSuffix: 'STD',
      },
    ],
    specs: [
      {
        label: { en: 'Origin', nl: 'Herkomst' },
        value: { en: 'Eindhoven Workshop', nl: 'Werkplaats Eindhoven' },
      },
    ],
    isPopular: false,
    isNewArrival: true,
    addedAt: Date.now(),
  };
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  locale,
  t,
  products,
  categories,
  availabilityStatuses,
  onSaveProduct,
  onDeleteProduct,
  onResetDefaults,
  onAddCategory,
  onUpdateCategory,
  onAddSubcategory,
  onUpdateSubcategory,
  onDeleteCategory,
  onDeleteSubcategory,
  onResetCategories,
  onAddStatus,
  onDeleteStatus,
}) => {
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCat, setFilterCat] = useState<'all' | ProductCategory>('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  // Taxonomy & Statuses Manager Panel
  const [showTaxonomyManager, setShowTaxonomyManager] = useState(false);
  const [mgrCatEn, setMgrCatEn] = useState('');
  const [mgrCatNl, setMgrCatNl] = useState('');
  const [mgrSubTargetCat, setMgrSubTargetCat] = useState<string>(() => categories[0]?.id ?? 'fpv_drones');
  const [mgrSubEn, setMgrSubEn] = useState('');
  const [mgrSubNl, setMgrSubNl] = useState('');
  const [mgrStatusEn, setMgrStatusEn] = useState('');
  const [mgrStatusNl, setMgrStatusNl] = useState('');
  const [mgrStatusTone, setMgrStatusTone] = useState<StatusTone>('green');
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [editCatEn, setEditCatEn] = useState('');
  const [editCatNl, setEditCatNl] = useState('');
  const [confirmDeleteCatId, setConfirmDeleteCatId] = useState<string | null>(null);
  const [editingSubKey, setEditingSubKey] = useState<string | null>(null);
  const [editSubEn, setEditSubEn] = useState('');
  const [editSubNl, setEditSubNl] = useState('');
  const [confirmResetCats, setConfirmResetCats] = useState(false);

  // Product Card Modal
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isNewProduct, setIsNewProduct] = useState(false);
  const [showDiscardConfirm, setShowDiscardConfirm] = useState(false);
  const [visualMode, setVisualMode] = useState<VisualMode>('preset');
  const [selectedPresetKey, setSelectedPresetKey] = useState<string>('photo_lr5');

  // Inline Quick-Add / Quick-Edit inside Product Modal
  const [inlineCreator, setInlineCreator] = useState<
    'none' | 'category' | 'edit_category' | 'subcategory' | 'edit_subcategory' | 'status'
  >('none');
  const [inlineEn, setInlineEn] = useState('');
  const [inlineNl, setInlineNl] = useState('');
  const [inlineTone, setInlineTone] = useState<StatusTone>('amber');

  const closeModalImmediate = () => {
    setShowDiscardConfirm(false);
    setEditingProduct(null);
    setInlineCreator('none');
  };

  const requestCloseModal = () => {
    if (!editingProduct) return;
    setShowDiscardConfirm(true);
  };

  useEffect(() => {
    if (!editingProduct) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        if (showDiscardConfirm) {
          setShowDiscardConfirm(false);
        } else {
          requestCloseModal();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  });

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (filterCat !== 'all' && p.category !== filterCat) return false;
      if (!q) return true;
      const catLabel = getCategoryLabel(categories, p.category, locale).toLowerCase();
      const subLabel = (getSubcategoryLabel(categories, p.category, p.subcategory, locale) ?? '').toLowerCase();
      const cond = resolveProductCondition(p);
      const lType = resolveProductListingType(p);
      const condLabel = getConditionLabelForType(lType, cond, t.catalog).toLowerCase();
      const typeLabel = t.catalog.listingTypes[lType].toLowerCase();
      return (
        p.sku.toLowerCase().includes(q) ||
        p.name.en.toLowerCase().includes(q) ||
        p.name.nl.toLowerCase().includes(q) ||
        catLabel.includes(q) ||
        subLabel.includes(q) ||
        condLabel.includes(q) ||
        typeLabel.includes(q)
      );
    });
  }, [products, filterCat, searchQuery, categories, locale, t]);

  const openCreateModal = () => {
    const fresh = createEmptyProduct(categories);
    setEditingProduct(fresh);
    setIsNewProduct(true);
    setShowDiscardConfirm(false);
    setInlineCreator('none');
    setVisualMode('preset');
    setSelectedPresetKey('photo_lr5');
  };

  const openEditModal = (product: Product) => {
    const cloned: Product = {
      ...JSON.parse(JSON.stringify(product)),
      condition: resolveProductCondition(product),
      listingType: resolveProductListingType(product),
    };
    setEditingProduct(cloned);
    setIsNewProduct(false);
    setShowDiscardConfirm(false);
    setInlineCreator('none');

    const matchedPreset = STUDIO_VISUAL_PRESETS.find(
      (pr) =>
        (pr.image && pr.image === cloned.image) ||
        (pr.svgType && pr.svgType === cloned.svgType)
    );
    if (matchedPreset) {
      setVisualMode('preset');
      setSelectedPresetKey(matchedPreset.key);
    } else if (cloned.image?.startsWith('data:')) {
      setVisualMode('upload');
    } else {
      setVisualMode('url');
    }
  };

  const openDuplicateModal = (product: Product) => {
    const cloned: Product = {
      ...JSON.parse(JSON.stringify(product)),
      id: `custom-${Date.now()}`,
      sku: `${product.sku}-COPY`,
      condition: resolveProductCondition(product),
      listingType: resolveProductListingType(product),
      isNewArrival: true,
      addedAt: Date.now(),
    };
    cloned.name = {
      en: `${product.name.en} (Copy)`,
      nl: `${product.name.nl || product.name.en} (Kopie)`,
    };
    setEditingProduct(cloned);
    setIsNewProduct(true);
    setShowDiscardConfirm(false);
    setInlineCreator('none');

    const matchedPreset = STUDIO_VISUAL_PRESETS.find(
      (pr) =>
        (pr.image && pr.image === cloned.image) ||
        (pr.svgType && pr.svgType === cloned.svgType)
    );
    if (matchedPreset) {
      setVisualMode('preset');
      setSelectedPresetKey(matchedPreset.key);
    } else if (cloned.image?.startsWith('data:')) {
      setVisualMode('upload');
    } else {
      setVisualMode('url');
    }
  };

  const handlePresetChange = (key: string) => {
    setSelectedPresetKey(key);
    const found = STUDIO_VISUAL_PRESETS.find((p) => p.key === key);
    if (!found || !editingProduct) return;
    setEditingProduct({
      ...editingProduct,
      image: found.image,
      svgType: found.svgType,
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !editingProduct) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setEditingProduct((curr) =>
          curr ? { ...curr, image: reader.result as string, svgType: undefined } : curr
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProduct) return;

    const finalListingType = resolveProductListingType(editingProduct);
    const finalCondition = resolveProductCondition({
      ...editingProduct,
      listingType: finalListingType,
    });

    const normalized: Product = {
      ...editingProduct,
      listingType: finalListingType,
      condition: finalCondition,
      name: {
        en: editingProduct.name.en.trim() || editingProduct.name.nl.trim(),
        nl: editingProduct.name.nl.trim() || editingProduct.name.en.trim(),
      },
      shortSpec: {
        en: editingProduct.shortSpec.en.trim() || editingProduct.shortSpec.nl.trim(),
        nl: editingProduct.shortSpec.nl.trim() || editingProduct.shortSpec.en.trim(),
      },
      description: {
        en: editingProduct.description.en.trim() || editingProduct.description.nl.trim(),
        nl: editingProduct.description.nl.trim() || editingProduct.description.en.trim(),
      },
      variants: editingProduct.variants.filter(
        (v) => v.label.en.trim() || v.label.nl.trim()
      ),
      specs: editingProduct.specs.filter(
        (s) => (s.label.en.trim() || s.label.nl.trim()) && (s.value.en.trim() || s.value.nl.trim())
      ),
    };

    onSaveProduct(normalized, isNewProduct);
    closeModalImmediate();
  };

  const openInlineCreator = (
    mode: 'category' | 'edit_category' | 'subcategory' | 'edit_subcategory' | 'status'
  ) => {
    if (inlineCreator === mode) {
      setInlineCreator('none');
      return;
    }
    if (mode === 'edit_category' && editingProduct) {
      const cat = categories.find((c) => c.id === editingProduct.category);
      setInlineEn(cat?.label.en ?? '');
      setInlineNl(cat?.label.nl ?? '');
    } else if (mode === 'edit_subcategory' && editingProduct?.subcategory) {
      const cat = categories.find((c) => c.id === editingProduct.category);
      const sub = cat?.subcategories.find((s) => s.id === editingProduct.subcategory);
      setInlineEn(sub?.label.en ?? '');
      setInlineNl(sub?.label.nl ?? '');
    } else {
      setInlineEn('');
      setInlineNl('');
    }
    setInlineCreator(mode);
    setInlineTone('amber');
  };

  const handleInlineCreate = () => {
    if (!editingProduct || !inlineEn.trim()) return;
    if (inlineCreator === 'category') {
      const created = onAddCategory(inlineEn, inlineNl);
      setEditingProduct({
        ...editingProduct,
        category: created.id,
        subcategory: undefined,
      });
    } else if (inlineCreator === 'edit_category') {
      onUpdateCategory(editingProduct.category, inlineEn, inlineNl);
    } else if (inlineCreator === 'subcategory') {
      const created = onAddSubcategory(editingProduct.category, inlineEn, inlineNl);
      if (created) {
        setEditingProduct({
          ...editingProduct,
          subcategory: created.id,
        });
      }
    } else if (inlineCreator === 'edit_subcategory' && editingProduct.subcategory) {
      onUpdateSubcategory(
        editingProduct.category,
        editingProduct.subcategory,
        inlineEn,
        inlineNl
      );
    } else if (inlineCreator === 'status') {
      const created = onAddStatus(inlineEn, inlineNl, inlineTone);
      setEditingProduct({
        ...editingProduct,
        stockStatus: created.id,
      });
    }
    setInlineCreator('none');
    setInlineEn('');
    setInlineNl('');
  };

  const updateVariant = (idx: number, patch: Partial<ProductVariant>) => {
    if (!editingProduct) return;
    const next = [...editingProduct.variants];
    next[idx] = { ...next[idx], ...patch };
    setEditingProduct({ ...editingProduct, variants: next });
  };

  const updateSpec = (idx: number, patch: Partial<ProductSpecRow>) => {
    if (!editingProduct) return;
    const next = [...editingProduct.specs];
    next[idx] = { ...next[idx], ...patch };
    setEditingProduct({ ...editingProduct, specs: next });
  };

  const inputClass =
    'w-full px-3 py-2 text-sm bg-[#FFFFFF] dark:bg-[#101113] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]';

  return (
    <section className="py-12 md:py-16">
      <div className="max-w-[1200px] mx-auto px-6">
        {/* Page Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <h1 className="text-3xl md:text-4xl font-bold tracking-tight text-[#111214] dark:text-[#F2F3F5] [text-wrap:balance]">
              {t.admin.pageTitle}
            </h1>
            <p className="mt-3 text-[15px] leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0]">
              {t.admin.pageSubtitle}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {confirmReset ? (
              <div className="inline-flex items-center gap-2 bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg p-1">
                <button
                  type="button"
                  onClick={() => {
                    onResetDefaults();
                    setConfirmReset(false);
                  }}
                  className="px-3 py-1.5 text-xs font-medium bg-[#DC2626] text-[#FFFFFF] rounded-md cursor-pointer"
                >
                  {t.admin.confirmReset}
                </button>
                <button
                  type="button"
                  onClick={() => setConfirmReset(false)}
                  className="px-3 py-1.5 text-xs font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer"
                >
                  {t.admin.cancel}
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium text-[#4B4E54] dark:text-[#A4A8B0] bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg hover:text-[#111214] dark:hover:text-[#F2F3F5] hover:border-[#111214] dark:hover:border-[#6B7280] transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>{t.admin.resetDefaults}</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => setShowTaxonomyManager((v) => !v)}
              className={`inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium border rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                showTaxonomyManager
                  ? 'bg-[#111214] dark:bg-[#2A2E35] text-[#FFFFFF] border-[#111214] dark:border-[#2A2E35]'
                  : 'text-[#111214] dark:text-[#F2F3F5] bg-[#FFFFFF] dark:bg-[#181A1D] border-[#D8D8D2] dark:border-[#2B2F36] hover:border-[#111214] dark:hover:border-[#6B7280]'
              }`}
            >
              <FolderTree className="w-3.5 h-3.5" />
              <span>{t.admin.manageTaxonomyButton}</span>
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-medium text-[#FFFFFF] bg-[#D94E1F] rounded-lg hover:bg-[#BF4117] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>{t.admin.addProduct}</span>
            </button>
          </div>
        </div>

        {/* Taxonomy & Availability Manager Drawer */}
        {showTaxonomyManager && (
          <div className="mb-8 p-6 bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl space-y-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h2 className="text-base font-semibold text-[#111214] dark:text-[#F2F3F5]">
                  {t.admin.taxonomyPanelTitle}
                </h2>
                <p className="mt-1 text-xs text-[#4B4E54] dark:text-[#A4A8B0]">
                  {t.admin.taxonomyPanelSubtitle}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowTaxonomyManager(false)}
                aria-label={t.modal.close}
                className="p-1 text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
              {/* Categories + Subcategories */}
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-semibold text-[#111214] dark:text-[#F2F3F5]">
                    {t.admin.categoriesListTitle}
                  </div>
                  {confirmResetCats ? (
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          onResetCategories();
                          setConfirmResetCats(false);
                          setEditingCatId(null);
                          setEditingSubKey(null);
                          setConfirmDeleteCatId(null);
                        }}
                        className="px-2.5 py-1 text-[11px] font-medium bg-[#DC2626] text-[#FFFFFF] rounded-md whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {t.admin.confirmReset}
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmResetCats(false)}
                        className="px-2 py-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer"
                      >
                        {t.admin.cancel}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmResetCats(true)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <RotateCcw className="w-3 h-3" />
                      <span>{t.admin.resetDefaults}</span>
                    </button>
                  )}
                </div>

                {/* Add Category Row */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                  <input
                    type="text"
                    value={mgrCatEn}
                    onChange={(e) => setMgrCatEn(e.target.value)}
                    placeholder={t.admin.newCategoryEnPlaceholder}
                    className={`${inputClass} sm:col-span-5 text-xs py-1.5`}
                  />
                  <input
                    type="text"
                    value={mgrCatNl}
                    onChange={(e) => setMgrCatNl(e.target.value)}
                    placeholder={t.admin.newCategoryNlPlaceholder}
                    className={`${inputClass} sm:col-span-5 text-xs py-1.5`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      if (!mgrCatEn.trim()) return;
                      const created = onAddCategory(mgrCatEn, mgrCatNl);
                      setMgrSubTargetCat(created.id);
                      setMgrCatEn('');
                      setMgrCatNl('');
                    }}
                    className="sm:col-span-2 px-3 py-1.5 text-xs font-medium text-[#FFFFFF] bg-[#D94E1F] rounded-lg hover:bg-[#BF4117] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {t.admin.createItem}
                  </button>
                </div>

                {/* Add Subcategory Row */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 pt-2 border-t border-[#ECECE8] dark:border-[#24272D]">
                  <select
                    value={
                      categories.some((c) => c.id === mgrSubTargetCat)
                        ? mgrSubTargetCat
                        : categories[0]?.id ?? ''
                    }
                    onChange={(e) => setMgrSubTargetCat(e.target.value)}
                    className={`${inputClass} sm:col-span-4 text-xs py-1.5`}
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.label[locale] || cat.label.en}
                      </option>
                    ))}
                  </select>
                  <input
                    type="text"
                    value={mgrSubEn}
                    onChange={(e) => setMgrSubEn(e.target.value)}
                    placeholder={t.admin.newSubcategoryEnPlaceholder}
                    className={`${inputClass} sm:col-span-3 text-xs py-1.5`}
                  />
                  <input
                    type="text"
                    value={mgrSubNl}
                    onChange={(e) => setMgrSubNl(e.target.value)}
                    placeholder={t.admin.newSubcategoryNlPlaceholder}
                    className={`${inputClass} sm:col-span-3 text-xs py-1.5`}
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const targetId = categories.some((c) => c.id === mgrSubTargetCat)
                        ? mgrSubTargetCat
                        : categories[0]?.id;
                      if (!targetId || !mgrSubEn.trim()) return;
                      onAddSubcategory(targetId, mgrSubEn, mgrSubNl);
                      setMgrSubEn('');
                      setMgrSubNl('');
                    }}
                    className="sm:col-span-2 px-3 py-1.5 text-xs font-medium text-[#FFFFFF] bg-[#111214] dark:bg-[#2A2E35] rounded-lg hover:bg-[#D94E1F] dark:hover:bg-[#D94E1F] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    + {t.admin.subcategoryLabel}
                  </button>
                </div>

                {/* Existing Categories List */}
                <div className="divide-y divide-[#ECECE8] dark:divide-[#24272D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg bg-[#F6F6F4] dark:bg-[#101113]">
                  {categories.map((cat) => {
                    const isEditingThisCat = editingCatId === cat.id;
                    const hasProducts = products.some((p) => p.category === cat.id);
                    const canDeleteCat = categories.length > 1;
                    return (
                    <div key={cat.id} className="p-3 space-y-2.5">
                      {isEditingThisCat ? (
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            value={editCatEn}
                            onChange={(e) => setEditCatEn(e.target.value)}
                            placeholder={t.admin.newCategoryEnPlaceholder}
                            className={`${inputClass} flex-1 min-w-[130px] text-xs py-1`}
                          />
                          <input
                            type="text"
                            value={editCatNl}
                            onChange={(e) => setEditCatNl(e.target.value)}
                            placeholder={t.admin.newCategoryNlPlaceholder}
                            className={`${inputClass} flex-1 min-w-[130px] text-xs py-1`}
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (!editCatEn.trim()) return;
                              onUpdateCategory(cat.id, editCatEn, editCatNl);
                              setEditingCatId(null);
                            }}
                            aria-label={t.admin.saveItem}
                            className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-[#D94E1F] text-[#FFFFFF] rounded-md hover:bg-[#BF4117] whitespace-nowrap shrink-0 cursor-pointer"
                          >
                            <Check className="w-3.5 h-3.5" />
                            <span>{t.admin.saveItem}</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingCatId(null)}
                            aria-label={t.admin.cancel}
                            className="p-1 text-[#737780] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <span className="text-xs font-semibold text-[#111214] dark:text-[#F2F3F5]">
                              {cat.label[locale] || cat.label.en}
                            </span>
                            {cat.label.en !== cat.label.nl && (
                              <span className="text-[11px] text-[#737780] dark:text-[#8E939D] truncate">
                                ({locale === 'en' ? cat.label.nl : cat.label.en})
                              </span>
                            )}
                            <span className="font-mono text-[11px] text-[#737780] dark:text-[#8E939D]">
                              {cat.id}
                            </span>
                          </div>

                          {confirmDeleteCatId === cat.id ? (
                            <div className="inline-flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  onDeleteCategory(cat.id);
                                  setConfirmDeleteCatId(null);
                                  if (filterCat === cat.id) setFilterCat('all');
                                }}
                                className="px-2 py-1 text-[11px] font-medium bg-[#DC2626] text-[#FFFFFF] rounded-md whitespace-nowrap cursor-pointer"
                              >
                                {t.admin.confirmDelete}
                              </button>
                              <button
                                type="button"
                                onClick={() => setConfirmDeleteCatId(null)}
                                className="px-2 py-1 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer"
                              >
                                {t.admin.cancel}
                              </button>
                            </div>
                          ) : (
                            <div className="inline-flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditingCatId(cat.id);
                                  setEditCatEn(cat.label.en);
                                  setEditCatNl(cat.label.nl);
                                  setConfirmDeleteCatId(null);
                                }}
                                aria-label={t.admin.edit}
                                className="p-1 text-[#737780] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer"
                              >
                                <Pencil className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={!canDeleteCat}
                                onClick={() => {
                                  if (!canDeleteCat) return;
                                  if (hasProducts) {
                                    setConfirmDeleteCatId(cat.id);
                                  } else {
                                    onDeleteCategory(cat.id);
                                    if (filterCat === cat.id) setFilterCat('all');
                                  }
                                }}
                                aria-label={t.admin.delete}
                                className={`p-1 transition-colors ${
                                  canDeleteCat
                                    ? 'text-[#737780] hover:text-[#DC2626] dark:hover:text-[#F87171] cursor-pointer'
                                    : 'text-[#C2C4CA] dark:text-[#3A3D45] cursor-not-allowed'
                                }`}
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      )}

                      {cat.subcategories.length > 0 && (
                        <div className="space-y-2">
                          <div className="flex flex-wrap gap-1.5">
                            {cat.subcategories.map((sub) => {
                              const subKey = `${cat.id}:${sub.id}`;
                              const isEditingSub = editingSubKey === subKey;
                              return (
                                <span
                                  key={sub.id}
                                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[11px] font-medium rounded-md border transition-colors ${
                                    isEditingSub
                                      ? 'border-[#D94E1F] bg-[#FFFDFB] dark:bg-[#241A17] text-[#111214] dark:text-[#F2F3F5]'
                                      : 'border-[#D8D8D2] dark:border-[#2B2F36] bg-[#FFFFFF] dark:bg-[#181A1D] text-[#4B4E54] dark:text-[#A4A8B0]'
                                  }`}
                                >
                                  <span>{sub.label[locale] || sub.label.en}</span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditingSubKey(subKey);
                                      setEditSubEn(sub.label.en);
                                      setEditSubNl(sub.label.nl);
                                    }}
                                    aria-label={t.admin.edit}
                                    className="text-[#737780] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer"
                                  >
                                    <Pencil className="w-2.5 h-2.5" />
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onDeleteSubcategory(cat.id, sub.id);
                                      if (editingSubKey === subKey) setEditingSubKey(null);
                                    }}
                                    aria-label={t.admin.delete}
                                    className="text-[#737780] hover:text-[#DC2626] dark:hover:text-[#F87171] cursor-pointer"
                                  >
                                    <X className="w-3 h-3" />
                                  </button>
                                </span>
                              );
                            })}
                          </div>

                          {editingSubKey?.startsWith(`${cat.id}:`) && (
                            <div className="flex flex-wrap items-center gap-2 p-2 rounded-md border border-[#D94E1F]/40 bg-[#FFFDFB] dark:bg-[#241A17]">
                              <input
                                type="text"
                                value={editSubEn}
                                onChange={(e) => setEditSubEn(e.target.value)}
                                placeholder={t.admin.newSubcategoryEnPlaceholder}
                                className={`${inputClass} flex-1 min-w-[120px] text-xs py-1`}
                              />
                              <input
                                type="text"
                                value={editSubNl}
                                onChange={(e) => setEditSubNl(e.target.value)}
                                placeholder={t.admin.newSubcategoryNlPlaceholder}
                                className={`${inputClass} flex-1 min-w-[120px] text-xs py-1`}
                              />
                              <button
                                type="button"
                                onClick={() => {
                                  const subId = editingSubKey.slice(cat.id.length + 1);
                                  if (!editSubEn.trim()) return;
                                  onUpdateSubcategory(cat.id, subId, editSubEn, editSubNl);
                                  setEditingSubKey(null);
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1 text-xs font-medium bg-[#D94E1F] text-[#FFFFFF] rounded-md hover:bg-[#BF4117] whitespace-nowrap shrink-0 cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                                <span>{t.admin.saveItem}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => setEditingSubKey(null)}
                                aria-label={t.admin.cancel}
                                className="p-1 text-[#737780] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                    );
                  })}
                </div>
              </div>

              {/* Availability Statuses */}
              <div className="lg:col-span-5 space-y-4">
                <div className="text-xs font-semibold text-[#111214] dark:text-[#F2F3F5]">
                  {t.admin.statusesListTitle}
                </div>

                <div className="space-y-2">
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={mgrStatusEn}
                      onChange={(e) => setMgrStatusEn(e.target.value)}
                      placeholder={t.admin.newStatusEnPlaceholder}
                      className={`${inputClass} text-xs py-1.5`}
                    />
                    <input
                      type="text"
                      value={mgrStatusNl}
                      onChange={(e) => setMgrStatusNl(e.target.value)}
                      placeholder={t.admin.newStatusNlPlaceholder}
                      className={`${inputClass} text-xs py-1.5`}
                    />
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={mgrStatusTone}
                      onChange={(e) => setMgrStatusTone(e.target.value as StatusTone)}
                      className={`${inputClass} text-xs py-1.5`}
                    >
                      {(['green', 'amber', 'red', 'blue', 'neutral'] as StatusTone[]).map((tone) => (
                        <option key={tone} value={tone}>
                          {t.admin.statusTones[tone]}
                        </option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => {
                        if (!mgrStatusEn.trim()) return;
                        onAddStatus(mgrStatusEn, mgrStatusNl, mgrStatusTone);
                        setMgrStatusEn('');
                        setMgrStatusNl('');
                      }}
                      className="px-4 py-1.5 text-xs font-medium text-[#FFFFFF] bg-[#D94E1F] rounded-lg hover:bg-[#BF4117] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      {t.admin.createItem}
                    </button>
                  </div>
                </div>

                <div className="divide-y divide-[#ECECE8] dark:divide-[#24272D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg bg-[#F6F6F4] dark:bg-[#101113]">
                  {availabilityStatuses.map((st) => (
                    <div key={st.id} className="px-3 py-2.5 flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <span className={`text-xs ${getStatusTextClass(st.tone)}`}>
                          {st.label[locale] || st.label.en}
                        </span>
                        <span className="font-mono text-[11px] text-[#737780] dark:text-[#8E939D]">
                          {st.id}
                        </span>
                      </div>
                      {st.builtIn ? (
                        <span className="text-[11px] text-[#737780] dark:text-[#8E939D]">
                          {t.admin.builtInTag}
                        </span>
                      ) : (
                        <button
                          type="button"
                          onClick={() => onDeleteStatus(st.id)}
                          aria-label={t.admin.delete}
                          className="p-1 text-[#737780] hover:text-[#DC2626] dark:hover:text-[#F87171] cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#D8D8D2] dark:border-[#2B2F36]">
          <div className="flex flex-wrap items-center gap-1.5 p-1 bg-[#ECECE8] dark:bg-[#1C1F24] rounded-lg w-fit">
            <button
              type="button"
              onClick={() => setFilterCat('all')}
              className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                filterCat === 'all'
                  ? 'bg-[#FFFFFF] dark:bg-[#2A2E35] text-[#111214] dark:text-[#F2F3F5] shadow-xs'
                  : 'text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5]'
              }`}
            >
              {t.catalog.filters.all}
            </button>
            {categories.map((cat) => {
              const active = filterCat === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setFilterCat(cat.id)}
                  className={`px-3.5 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-[#FFFFFF] dark:bg-[#2A2E35] text-[#111214] dark:text-[#F2F3F5] shadow-xs'
                      : 'text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5]'
                  }`}
                >
                  {cat.label[locale] || cat.label.en}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0] tabular-nums">
              {filteredProducts.length} {t.admin.totalProducts}
            </span>
            <div className="relative">
              <Search className="w-4 h-4 text-[#4B4E54] dark:text-[#A4A8B0] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={t.admin.searchPlaceholder}
                className="w-full sm:w-64 pl-9 pr-3 py-2 text-sm bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] placeholder:text-[#737780] dark:placeholder:text-[#7E838C] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
              />
            </div>
          </div>
        </div>

        {/* Inventory Table */}
        {filteredProducts.length === 0 ? (
          <div className="mt-8 p-12 text-center bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl text-sm text-[#4B4E54] dark:text-[#A4A8B0]">
            {t.admin.emptyState}
          </div>
        ) : (
          <div className="mt-6 bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#D8D8D2] dark:border-[#2B2F36] bg-[#F6F6F4] dark:bg-[#101113] text-xs font-semibold text-[#4B4E54] dark:text-[#A4A8B0]">
                    <th className="py-3.5 px-4">{t.admin.colProduct}</th>
                    <th className="py-3.5 px-4">{t.admin.colCategory}</th>
                    <th className="py-3.5 px-4">{t.admin.colOrigin}</th>
                    <th className="py-3.5 px-4">{t.admin.colStatus}</th>
                    <th className="py-3.5 px-4 text-right">{t.admin.colPrice}</th>
                    <th className="py-3.5 px-4 text-right">{t.admin.colActions}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#ECECE8] dark:divide-[#24272D] text-sm">
                  {filteredProducts.map((product) => {
                    const statusOpt = getStatusOption(availabilityStatuses, product.stockStatus);
                    const subLabel = getSubcategoryLabel(
                      categories,
                      product.category,
                      product.subcategory,
                      locale
                    );
                    const condition = resolveProductCondition(product);
                    const listingType = resolveProductListingType(product);
                    return (
                    <tr
                      key={product.id}
                      className="hover:bg-[#F6F6F4]/60 dark:hover:bg-[#22252A]/50 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3.5">
                          <div className="w-16 h-12 rounded-md overflow-hidden border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#ECECE8] dark:bg-[#22252A] shrink-0">
                            <ProductMedia product={product} alt={product.name[locale]} />
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-[#111214] dark:text-[#F2F3F5] truncate max-w-[260px]">
                              {product.name[locale]}
                            </div>
                            <div className="font-mono text-xs text-[#4B4E54] dark:text-[#A4A8B0] truncate max-w-[260px]">
                              {product.sku} · {product.shortSpec[locale]}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#4B4E54] dark:text-[#A4A8B0] whitespace-nowrap">
                        <div>{getCategoryLabel(categories, product.category, locale)}</div>
                        {subLabel && (
                          <div className="text-[11px] text-[#737780] dark:text-[#8E939D]">
                            {subLabel}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2 py-0.5 text-[11px] font-medium rounded border ${getUnifiedStatusBadgeClass(listingType, condition)}`}
                        >
                          {formatUnifiedProductStatus(listingType, condition, t.catalog)}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-xs whitespace-nowrap">
                        <span className={getStatusTextClass(statusOpt.tone)}>
                          {statusOpt.label[locale] || statusOpt.label.en}
                          {statusOpt.id === 'built_to_order' ? ` (${product.leadTimeDays}d)` : ''}
                        </span>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-sm font-semibold text-[#111214] dark:text-[#F2F3F5] text-right tabular-nums whitespace-nowrap">
                        € {product.price.toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        {confirmDeleteId === product.id ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteProduct(product.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2.5 py-1.5 text-xs font-medium bg-[#DC2626] text-[#FFFFFF] rounded-md cursor-pointer"
                            >
                              {t.admin.confirmDelete}
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2.5 py-1.5 text-xs font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer"
                            >
                              {t.admin.cancel}
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => openDuplicateModal(product)}
                              title={locale === 'nl' ? 'Dupliceren' : 'Duplicate'}
                              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium text-[#4B4E54] dark:text-[#A4A8B0] bg-[#FFFFFF] dark:bg-[#101113] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-md hover:border-[#D94E1F] hover:text-[#D94E1F] transition-colors cursor-pointer"
                            >
                              <Copy className="w-3.5 h-3.5" />
                              <span>{locale === 'nl' ? 'Dupliceer' : 'Duplicate'}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditModal(product)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#111214] dark:text-[#F2F3F5] bg-[#FFFFFF] dark:bg-[#101113] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-md hover:border-[#111214] dark:hover:border-[#6B7280] transition-colors cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              <span>{t.admin.edit}</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(product.id)}
                              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#DC2626] dark:text-[#F87171] bg-[#FFFFFF] dark:bg-[#101113] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-md hover:border-[#DC2626] dark:hover:border-[#F87171] transition-colors cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              <span>{t.admin.delete}</span>
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>

      {/* Add / Edit Product Card Modal */}
      {editingProduct && (
        <div
          className="fixed inset-0 z-50 bg-[#111214]/65 backdrop-blur-[2px] flex items-center justify-center p-4 overflow-y-auto"
          onClick={requestCloseModal}
          role="dialog"
          aria-modal="true"
          aria-labelledby="admin-editor-title"
        >
          <div
            className="bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl max-w-3xl w-full my-auto max-h-[90vh] flex flex-col overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-6 py-4 border-b border-[#D8D8D2] dark:border-[#2B2F36] flex items-center justify-between shrink-0">
              <h2
                id="admin-editor-title"
                className="text-base font-semibold text-[#111214] dark:text-[#F2F3F5]"
              >
                {isNewProduct ? t.admin.modalCreateTitle : t.admin.modalEditTitle}
              </h2>
              <button
                type="button"
                onClick={requestCloseModal}
                aria-label={t.modal.close}
                className="p-1.5 -mr-1.5 text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] rounded-md cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form
              id="admin-product-form"
              onSubmit={handleSave}
              className="flex-1 overflow-y-auto p-6 space-y-6"
            >
              {/* Core Metadata Grid */}
              <div className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                      {t.admin.skuLabel}
                    </label>
                    <input
                      required
                      type="text"
                      value={editingProduct.sku}
                      onChange={(e) =>
                        setEditingProduct({ ...editingProduct, sku: e.target.value })
                      }
                      className={`${inputClass} font-mono`}
                    />
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-medium text-[#111214] dark:text-[#F2F3F5]">
                        {t.admin.categoryLabel}
                      </label>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => openInlineCreator('edit_category')}
                          className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer whitespace-nowrap"
                        >
                          <Pencil className="w-2.5 h-2.5" />
                          <span>{t.admin.edit}</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => openInlineCreator('category')}
                          className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#D94E1F] hover:underline cursor-pointer whitespace-nowrap"
                        >
                          <Plus className="w-3 h-3" />
                          <span>{t.admin.addNewShort}</span>
                        </button>
                      </div>
                    </div>
                    <select
                      value={editingProduct.category}
                      onChange={(e) => {
                        const nextCatId = e.target.value;
                        const nextCat = categories.find((c) => c.id === nextCatId);
                        const hasCurrSub = nextCat?.subcategories.some(
                          (s) => s.id === editingProduct.subcategory
                        );
                        setEditingProduct({
                          ...editingProduct,
                          category: nextCatId,
                          subcategory: hasCurrSub
                            ? editingProduct.subcategory
                            : nextCat?.subcategories[0]?.id,
                        });
                      }}
                      className={inputClass}
                    >
                      {categories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.label[locale] || cat.label.en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-medium text-[#111214] dark:text-[#F2F3F5]">
                        {t.admin.subcategoryLabel}
                      </label>
                      <div className="flex items-center gap-2.5">
                        {editingProduct.subcategory && (
                          <button
                            type="button"
                            onClick={() => openInlineCreator('edit_subcategory')}
                            className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer whitespace-nowrap"
                          >
                            <Pencil className="w-2.5 h-2.5" />
                            <span>{t.admin.edit}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => openInlineCreator('subcategory')}
                          className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#D94E1F] hover:underline cursor-pointer whitespace-nowrap"
                        >
                          <Plus className="w-3 h-3" />
                          <span>{t.admin.addNewShort}</span>
                        </button>
                      </div>
                    </div>
                    <select
                      value={editingProduct.subcategory ?? ''}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          subcategory: e.target.value || undefined,
                        })
                      }
                      className={inputClass}
                    >
                      <option value="">{t.admin.subcategoryNone}</option>
                      {(
                        categories.find((c) => c.id === editingProduct.category)?.subcategories ??
                        []
                      ).map((sub) => (
                        <option key={sub.id} value={sub.id}>
                          {sub.label[locale] || sub.label.en}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Inline New / Edit Category, Subcategory & Status Creator */}
                {inlineCreator !== 'none' && (
                  <div className="p-3.5 rounded-lg border border-[#D94E1F]/40 bg-[#FFFDFB] dark:bg-[#241A17] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-[#111214] dark:text-[#F2F3F5]">
                        {inlineCreator === 'category'
                          ? `${t.admin.addNewShort} ${t.admin.categoryLabel}`
                          : inlineCreator === 'edit_category'
                            ? t.admin.editCategoryTitle
                            : inlineCreator === 'subcategory'
                              ? `${t.admin.addNewShort} ${t.admin.subcategoryLabel} (${getCategoryLabel(categories, editingProduct.category, locale)})`
                              : inlineCreator === 'edit_subcategory'
                                ? t.admin.editSubcategoryTitle
                                : `${t.admin.addNewShort} ${t.admin.stockLabel}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => setInlineCreator('none')}
                        className="text-xs text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-12 gap-2 items-center">
                      <input
                        type="text"
                        value={inlineEn}
                        onChange={(e) => setInlineEn(e.target.value)}
                        placeholder={
                          inlineCreator === 'category' || inlineCreator === 'edit_category'
                            ? t.admin.newCategoryEnPlaceholder
                            : inlineCreator === 'subcategory' || inlineCreator === 'edit_subcategory'
                              ? t.admin.newSubcategoryEnPlaceholder
                              : t.admin.newStatusEnPlaceholder
                        }
                        className={`${inputClass} py-1.5 text-xs ${
                          inlineCreator === 'status' ? 'sm:col-span-4' : 'sm:col-span-5'
                        }`}
                      />
                      <input
                        type="text"
                        value={inlineNl}
                        onChange={(e) => setInlineNl(e.target.value)}
                        placeholder={
                          inlineCreator === 'category' || inlineCreator === 'edit_category'
                            ? t.admin.newCategoryNlPlaceholder
                            : inlineCreator === 'subcategory' || inlineCreator === 'edit_subcategory'
                              ? t.admin.newSubcategoryNlPlaceholder
                              : t.admin.newStatusNlPlaceholder
                        }
                        className={`${inputClass} py-1.5 text-xs ${
                          inlineCreator === 'status' ? 'sm:col-span-3' : 'sm:col-span-5'
                        }`}
                      />
                      {inlineCreator === 'status' && (
                        <select
                          value={inlineTone}
                          onChange={(e) => setInlineTone(e.target.value as StatusTone)}
                          className={`${inputClass} py-1.5 text-xs sm:col-span-3`}
                        >
                          {(['green', 'amber', 'red', 'blue', 'neutral'] as StatusTone[]).map(
                            (tone) => (
                              <option key={tone} value={tone}>
                                {t.admin.statusTones[tone]}
                              </option>
                            )
                          )}
                        </select>
                      )}
                      <button
                        type="button"
                        onClick={handleInlineCreate}
                        disabled={!inlineEn.trim()}
                        className="sm:col-span-2 px-3 py-1.5 text-xs font-medium text-[#FFFFFF] bg-[#D94E1F] rounded-lg hover:bg-[#BF4117] disabled:opacity-45 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        {inlineCreator === 'edit_category' || inlineCreator === 'edit_subcategory'
                          ? t.admin.saveItem
                          : t.admin.createItem}
                      </button>
                    </div>
                  </div>
                )}

                {/* Unified Product Type & Contextual Condition */}
                {(() => {
                  const activeListingType = resolveProductListingType(editingProduct);
                  const activeCondition = resolveProductCondition(editingProduct);
                  return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <span className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1.5">
                          {t.admin.listingTypeLabel}
                        </span>
                        <div className="grid grid-cols-3 gap-1.5 p-1 bg-[#ECECE8] dark:bg-[#1C1F24] rounded-lg">
                          {PRODUCT_LISTING_TYPES.map((lt) => {
                            const active = activeListingType === lt;
                            return (
                              <button
                                key={lt}
                                type="button"
                                onClick={() => {
                                  const nextCond =
                                    lt === 'resale'
                                      ? activeCondition === 'opened' || activeCondition === 'used'
                                        ? activeCondition
                                        : 'used'
                                      : 'new';
                                  setEditingProduct({
                                    ...editingProduct,
                                    listingType: lt,
                                    condition: nextCond,
                                  });
                                }}
                                className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                                  active
                                    ? 'bg-[#FFFFFF] dark:bg-[#2A2E35] text-[#111214] dark:text-[#F2F3F5] shadow-xs ring-1 ring-[#D94E1F]'
                                    : 'text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5]'
                                }`}
                              >
                                {t.catalog.listingTypes[lt]}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <span className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1.5">
                          {activeListingType === 'resale'
                            ? t.admin.resaleConditionLabel
                            : t.admin.conditionLabel}
                        </span>
                        {activeListingType === 'resale' ? (
                          <div className="grid grid-cols-2 gap-1.5 p-1 bg-[#ECECE8] dark:bg-[#1C1F24] rounded-lg">
                            {RESALE_CONDITIONS.map((cond) => {
                              const active = activeCondition === cond;
                              return (
                                <button
                                  key={cond}
                                  type="button"
                                  onClick={() =>
                                    setEditingProduct({
                                      ...editingProduct,
                                      listingType: 'resale',
                                      condition: cond,
                                    })
                                  }
                                  className={`px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                                    active
                                      ? 'bg-[#FFFFFF] dark:bg-[#2A2E35] text-[#111214] dark:text-[#F2F3F5] shadow-xs ring-1 ring-[#D94E1F]'
                                      : 'text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5]'
                                  }`}
                                >
                                  {t.catalog.conditions[cond]}
                                </button>
                              );
                            })}
                          </div>
                        ) : (
                          <div className="px-3 py-2 text-xs text-[#4B4E54] dark:text-[#A4A8B0] bg-[#F6F6F4] dark:bg-[#121417] border border-[#ECECE8] dark:border-[#24272D] rounded-lg">
                            {activeListingType === 'retail'
                              ? t.admin.retailAlwaysNewHint
                              : t.admin.customUpcycledHint}
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })()}

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <div className="flex items-center justify-between mb-1">
                      <label className="text-xs font-medium text-[#111214] dark:text-[#F2F3F5]">
                        {t.admin.stockLabel}
                      </label>
                      <button
                        type="button"
                        onClick={() => openInlineCreator('status')}
                        className="inline-flex items-center gap-0.5 text-[11px] font-medium text-[#D94E1F] hover:underline cursor-pointer whitespace-nowrap"
                      >
                        <Plus className="w-3 h-3" />
                        <span>{t.admin.addNewShort}</span>
                      </button>
                    </div>
                    <select
                      value={editingProduct.stockStatus}
                      onChange={(e) =>
                        setEditingProduct({
                          ...editingProduct,
                          stockStatus: e.target.value,
                        })
                      }
                      className={inputClass}
                    >
                      {availabilityStatuses.map((st) => (
                        <option key={st.id} value={st.id}>
                          {st.label[locale] || st.label.en}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                      {t.admin.priceLabel}
                    </label>
                    <NumericInput
                      required
                      min={0}
                      step="0.01"
                      fallback={0}
                      value={editingProduct.price}
                      onCommit={(next) =>
                        setEditingProduct({
                          ...editingProduct,
                          price: next,
                        })
                      }
                      className={`${inputClass} px-2.5 font-mono`}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                      {t.admin.leadTimeLabel}
                    </label>
                    <NumericInput
                      required
                      integer
                      min={1}
                      fallback={1}
                      value={editingProduct.leadTimeDays}
                      onCommit={(next) =>
                        setEditingProduct({
                          ...editingProduct,
                          leadTimeDays: next,
                        })
                      }
                      className={`${inputClass} px-2.5 font-mono`}
                    />
                  </div>
                </div>

                {/* Home Page Reel Curation */}
                <div className="p-3.5 rounded-lg border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#F6F6F4] dark:bg-[#101113] space-y-2.5">
                  <div>
                    <div className="text-xs font-semibold text-[#111214] dark:text-[#F2F3F5]">
                      {t.admin.reelCurationTitle}
                    </div>
                    <p className="text-[11px] text-[#4B4E54] dark:text-[#A4A8B0]">
                      {t.admin.reelCurationHint}
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-4">
                    <label className="inline-flex items-center gap-2 text-xs text-[#111214] dark:text-[#F2F3F5] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct.isPopular)}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            isPopular: e.target.checked,
                          })
                        }
                        className="w-4 h-4 accent-[#D94E1F] rounded cursor-pointer"
                      />
                      <span>{t.admin.pinPopularLabel}</span>
                    </label>

                    <label className="inline-flex items-center gap-2 text-xs text-[#111214] dark:text-[#F2F3F5] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={Boolean(editingProduct.isNewArrival)}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            isNewArrival: e.target.checked,
                            addedAt: e.target.checked
                              ? editingProduct.addedAt ?? Date.now()
                              : editingProduct.addedAt,
                          })
                        }
                        className="w-4 h-4 accent-[#D94E1F] rounded cursor-pointer"
                      />
                      <span>{t.admin.pinNewestLabel}</span>
                    </label>
                  </div>
                </div>
              </div>

              {/* Names EN + NL */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                    {t.admin.nameEnLabel}
                  </label>
                  <input
                    required
                    type="text"
                    value={editingProduct.name.en}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        name: { ...editingProduct.name, en: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                    {t.admin.nameNlLabel}
                  </label>
                  <input
                    type="text"
                    value={editingProduct.name.nl}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        name: { ...editingProduct.name, nl: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Short Spec Line EN + NL */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                    {t.admin.shortSpecEnLabel}
                  </label>
                  <input
                    required
                    type="text"
                    value={editingProduct.shortSpec.en}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        shortSpec: { ...editingProduct.shortSpec, en: e.target.value },
                      })
                    }
                    className={`${inputClass} font-mono`}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                    {t.admin.shortSpecNlLabel}
                  </label>
                  <input
                    type="text"
                    value={editingProduct.shortSpec.nl}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        shortSpec: { ...editingProduct.shortSpec, nl: e.target.value },
                      })
                    }
                    className={`${inputClass} font-mono`}
                  />
                </div>
              </div>

              {/* Full Descriptions EN + NL */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                    {t.admin.descEnLabel}
                  </label>
                  <textarea
                    rows={3}
                    value={editingProduct.description.en}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        description: { ...editingProduct.description, en: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                    {t.admin.descNlLabel}
                  </label>
                  <textarea
                    rows={3}
                    value={editingProduct.description.nl}
                    onChange={(e) =>
                      setEditingProduct({
                        ...editingProduct,
                        description: { ...editingProduct.description, nl: e.target.value },
                      })
                    }
                    className={inputClass}
                  />
                </div>
              </div>

              {/* Visual Source Picker + Preview */}
              <div className="p-4 rounded-xl border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#F6F6F4] dark:bg-[#101113]">
                <div className="text-xs font-semibold text-[#111214] dark:text-[#F2F3F5] mb-3">
                  {t.admin.visualSourceLabel}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
                  <div className="sm:col-span-4 aspect-[4/3] rounded-lg overflow-hidden border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#ECECE8] dark:bg-[#22252A]">
                    <ProductMedia product={editingProduct} alt={editingProduct.name[locale] || 'Preview'} />
                  </div>

                  <div className="sm:col-span-8 space-y-3">
                    <div className="flex flex-wrap gap-1.5 p-1 bg-[#ECECE8] dark:bg-[#1C1F24] rounded-lg w-fit">
                      {(['preset', 'url', 'upload'] as const).map((m) => (
                        <button
                          key={m}
                          type="button"
                          onClick={() => setVisualMode(m)}
                          className={`px-3 py-1.5 text-xs font-medium rounded-md cursor-pointer ${
                            visualMode === m
                              ? 'bg-[#FFFFFF] dark:bg-[#2A2E35] text-[#111214] dark:text-[#F2F3F5] shadow-xs'
                              : 'text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5]'
                          }`}
                        >
                          {m === 'preset'
                            ? t.admin.presetPhotoOption
                            : m === 'url'
                            ? t.admin.customUrlOption
                            : t.admin.uploadFileOption}
                        </button>
                      ))}
                    </div>

                    {visualMode === 'preset' && (
                      <select
                        value={selectedPresetKey}
                        onChange={(e) => handlePresetChange(e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
                      >
                        {STUDIO_VISUAL_PRESETS.map((preset) => (
                          <option key={preset.key} value={preset.key}>
                            {preset.label}
                          </option>
                        ))}
                      </select>
                    )}

                    {visualMode === 'url' && (
                      <input
                        type="text"
                        value={editingProduct.image ?? ''}
                        onChange={(e) =>
                          setEditingProduct({
                            ...editingProduct,
                            image: e.target.value,
                            svgType: undefined,
                          })
                        }
                        placeholder={t.admin.imageUrlPlaceholder}
                        className="w-full px-3 py-2 text-xs font-mono border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] focus:outline-none focus:border-[#111214] dark:focus:border-[#8E939D]"
                      />
                    )}

                    {visualMode === 'upload' && (
                      <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg hover:border-[#111214] dark:hover:border-[#6B7280] cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{t.admin.uploadFileOption}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleFileUpload}
                          className="sr-only"
                        />
                      </label>
                    )}
                  </div>
                </div>
              </div>

              {/* Variants Editor */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#111214] dark:text-[#F2F3F5]">
                    {t.admin.variantsTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProduct({
                        ...editingProduct,
                        variants: [
                          ...editingProduct.variants,
                          {
                            id: `var-${Date.now()}`,
                            label: { en: '', nl: '' },
                            priceDelta: 0,
                            skuSuffix: 'OPT',
                          },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#D94E1F] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.admin.addVariant}</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {editingProduct.variants.map((variant, idx) => (
                    <div
                      key={variant.id}
                      className="grid grid-cols-12 gap-2 items-center bg-[#F6F6F4] dark:bg-[#101113] p-2 rounded-lg border border-[#ECECE8] dark:border-[#24272D]"
                    >
                      <input
                        type="text"
                        placeholder="Label (EN)"
                        value={variant.label.en}
                        onChange={(e) =>
                          updateVariant(idx, {
                            label: { ...variant.label, en: e.target.value },
                          })
                        }
                        className="col-span-4 px-2.5 py-1.5 text-xs bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded"
                      />
                      <input
                        type="text"
                        placeholder="Label (NL)"
                        value={variant.label.nl}
                        onChange={(e) =>
                          updateVariant(idx, {
                            label: { ...variant.label, nl: e.target.value },
                          })
                        }
                        className="col-span-4 px-2.5 py-1.5 text-xs bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded"
                      />
                      <NumericInput
                        step="0.01"
                        fallback={0}
                        placeholder="+€"
                        value={variant.priceDelta}
                        onCommit={(next) => updateVariant(idx, { priceDelta: next })}
                        className="col-span-2 px-2 py-1.5 text-xs font-mono bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded"
                      />
                      <input
                        type="text"
                        placeholder="SKU"
                        value={variant.skuSuffix}
                        onChange={(e) => updateVariant(idx, { skuSuffix: e.target.value })}
                        className="col-span-1 px-2 py-1.5 text-xs font-mono bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            variants: editingProduct.variants.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label={t.admin.delete}
                        className="col-span-1 flex justify-center text-[#737780] dark:text-[#8E939D] hover:text-[#DC2626] dark:hover:text-[#F87171] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Technical Specs Editor */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-[#111214] dark:text-[#F2F3F5]">
                    {t.admin.specsTitle}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setEditingProduct({
                        ...editingProduct,
                        specs: [
                          ...editingProduct.specs,
                          { label: { en: '', nl: '' }, value: { en: '', nl: '' } },
                        ],
                      })
                    }
                    className="inline-flex items-center gap-1 text-xs font-medium text-[#D94E1F] hover:underline cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>{t.admin.addSpec}</span>
                  </button>
                </div>
                <div className="space-y-2">
                  {editingProduct.specs.map((spec, idx) => (
                    <div
                      key={idx}
                      className="grid grid-cols-12 gap-2 items-center bg-[#F6F6F4] dark:bg-[#101113] p-2 rounded-lg border border-[#ECECE8] dark:border-[#24272D]"
                    >
                      <input
                        type="text"
                        placeholder="Spec (EN)"
                        value={spec.label.en}
                        onChange={(e) =>
                          updateSpec(idx, { label: { ...spec.label, en: e.target.value } })
                        }
                        className="col-span-3 px-2.5 py-1.5 text-xs bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded"
                      />
                      <input
                        type="text"
                        placeholder="Value (EN)"
                        value={spec.value.en}
                        onChange={(e) =>
                          updateSpec(idx, { value: { ...spec.value, en: e.target.value } })
                        }
                        className="col-span-3 px-2.5 py-1.5 text-xs font-mono bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded"
                      />
                      <input
                        type="text"
                        placeholder="Spec (NL)"
                        value={spec.label.nl}
                        onChange={(e) =>
                          updateSpec(idx, { label: { ...spec.label, nl: e.target.value } })
                        }
                        className="col-span-2 px-2.5 py-1.5 text-xs bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded"
                      />
                      <input
                        type="text"
                        placeholder="Value (NL)"
                        value={spec.value.nl}
                        onChange={(e) =>
                          updateSpec(idx, { value: { ...spec.value, nl: e.target.value } })
                        }
                        className="col-span-3 px-2.5 py-1.5 text-xs font-mono bg-[#FFFFFF] dark:bg-[#181A1D] text-[#111214] dark:text-[#F2F3F5] border border-[#D8D8D2] dark:border-[#2B2F36] rounded"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setEditingProduct({
                            ...editingProduct,
                            specs: editingProduct.specs.filter((_, i) => i !== idx),
                          })
                        }
                        aria-label={t.admin.delete}
                        className="col-span-1 flex justify-center text-[#737780] dark:text-[#8E939D] hover:text-[#DC2626] dark:hover:text-[#F87171] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

              {/* Configurator Compatibility Metadata */}
              <div className="p-4 rounded-xl border border-[#D8D8D2] dark:border-[#2B2F36] bg-[#F6F6F4] dark:bg-[#101113] space-y-4">
                <div>
                  <div className="text-xs font-semibold text-[#111214] dark:text-[#F2F3F5]">
                    {t.admin.configuratorSectionTitle}
                  </div>
                  <p className="mt-0.5 text-[11px] text-[#4B4E54] dark:text-[#A4A8B0]">
                    {t.admin.configuratorSectionHint}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                      {t.admin.configuratorRole}
                    </label>
                    <select
                      value={editingProduct.configuratorMeta?.role ?? ''}
                      onChange={(e) => {
                        const val = e.target.value as '' | DronePartRole;
                        if (!val) {
                          setEditingProduct({ ...editingProduct, configuratorMeta: undefined });
                          return;
                        }
                        const curr = editingProduct.configuratorMeta;
                        const nextMeta: ConfiguratorPartMeta = {
                          role: val,
                          weightG: curr?.weightG ?? 20,
                          styles:
                            val === 'frame' || val === 'prop'
                              ? curr?.styles?.length
                                ? curr.styles
                                : ['open', 'ducted']
                              : undefined,
                          propSizes:
                            val === 'frame' || val === 'motor'
                              ? curr?.propSizes?.length
                                ? curr.propSizes
                                : [5.0]
                              : undefined,
                          cells:
                            val === 'frame' || val === 'motor'
                              ? curr?.cells?.length
                                ? curr.cells
                                : [4, 6]
                              : undefined,
                          minPropSize:
                            val === 'video' || val === 'prop' ? curr?.minPropSize ?? 1.2 : undefined,
                          maxPropSize: val === 'prop' ? curr?.maxPropSize ?? 5.0 : undefined,
                          auwAllowanceG:
                            val === 'frame' ? curr?.auwAllowanceG ?? 180 : undefined,
                          baseFlightMin:
                            val === 'frame' ? curr?.baseFlightMin ?? 10 : undefined,
                          flightMultiplier:
                            val === 'motor' || val === 'prop'
                              ? curr?.flightMultiplier ?? 1.0
                              : undefined,
                          videoIds: val === 'frame' ? curr?.videoIds : undefined,
                        };
                        setEditingProduct({ ...editingProduct, configuratorMeta: nextMeta });
                      }}
                      className={inputClass}
                    >
                      <option value="">{t.admin.roleNone}</option>
                      <option value="frame">{t.admin.roleFrame}</option>
                      <option value="motor">{t.admin.roleMotor}</option>
                      <option value="prop">{t.admin.roleProp}</option>
                      <option value="video">{t.admin.roleVideo}</option>
                      <option value="rx">{t.admin.roleRx}</option>
                      <option value="gps">{t.admin.roleGps}</option>
                    </select>
                  </div>

                  {editingProduct.configuratorMeta && (
                    <div>
                      <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                        {t.admin.weightGrams}
                      </label>
                      <NumericInput
                        integer
                        min={0}
                        fallback={0}
                        value={editingProduct.configuratorMeta.weightG}
                        onCommit={(next) =>
                          setEditingProduct({
                            ...editingProduct,
                            configuratorMeta: {
                              ...editingProduct.configuratorMeta!,
                              weightG: next,
                            },
                          })
                        }
                        className={`${inputClass} font-mono`}
                      />
                    </div>
                  )}
                </div>

                {editingProduct.configuratorMeta &&
                  (editingProduct.configuratorMeta.role === 'frame' ||
                    editingProduct.configuratorMeta.role === 'prop') && (
                    <div>
                      <span className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1.5">
                        {t.admin.propStylesLabel}
                      </span>
                      <div className="flex flex-wrap gap-2">
                        {(['open', 'ducted'] as DronePropStyle[]).map((style) => {
                          const active =
                            editingProduct.configuratorMeta?.styles?.includes(style) ?? false;
                          return (
                            <button
                              key={style}
                              type="button"
                              onClick={() => {
                                const current = editingProduct.configuratorMeta?.styles ?? [];
                                const next = active
                                  ? current.filter((s) => s !== style)
                                  : [...current, style];
                                if (next.length === 0) return;
                                setEditingProduct({
                                  ...editingProduct,
                                  configuratorMeta: {
                                    ...editingProduct.configuratorMeta!,
                                    styles: next,
                                  },
                                });
                              }}
                              className={`px-3 py-1.5 text-xs font-medium rounded-md border cursor-pointer transition-colors ${
                                active
                                  ? 'bg-[#111214] dark:bg-[#D94E1F] text-[#FFFFFF] border-[#111214] dark:border-[#D94E1F]'
                                  : 'bg-[#FFFFFF] dark:bg-[#181A1D] text-[#4B4E54] dark:text-[#A4A8B0] border-[#D8D8D2] dark:border-[#2B2F36]'
                              }`}
                            >
                              {style === 'open'
                                ? t.configurator.drone.openProp
                                : t.configurator.drone.ductedProp}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                {editingProduct.configuratorMeta &&
                  (editingProduct.configuratorMeta.role === 'frame' ||
                    editingProduct.configuratorMeta.role === 'motor') && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <span className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1.5">
                          {t.admin.propSizesLabel}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {dronePropSizes.map((size) => {
                            const active =
                              editingProduct.configuratorMeta?.propSizes?.includes(size) ?? false;
                            return (
                              <button
                                key={size}
                                type="button"
                                onClick={() => {
                                  const current = editingProduct.configuratorMeta?.propSizes ?? [];
                                  const next = active
                                    ? current.filter((s) => s !== size)
                                    : [...current, size];
                                  if (next.length === 0) return;
                                  setEditingProduct({
                                    ...editingProduct,
                                    configuratorMeta: {
                                      ...editingProduct.configuratorMeta!,
                                      propSizes: next.sort((a, b) => a - b),
                                    },
                                  });
                                }}
                                className={`px-2 py-1 text-xs font-mono rounded border cursor-pointer ${
                                  active
                                    ? 'bg-[#111214] dark:bg-[#D94E1F] text-[#FFFFFF] border-[#111214] dark:border-[#D94E1F]'
                                    : 'bg-[#FFFFFF] dark:bg-[#181A1D] text-[#4B4E54] dark:text-[#A4A8B0] border-[#D8D8D2] dark:border-[#2B2F36]'
                                }`}
                              >
                                {size.toFixed(1)}"
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <span className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1.5">
                          {t.admin.cellsLabel}
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {droneCellCounts.map((cell) => {
                            const active =
                              editingProduct.configuratorMeta?.cells?.includes(cell) ?? false;
                            return (
                              <button
                                key={cell}
                                type="button"
                                onClick={() => {
                                  const current = editingProduct.configuratorMeta?.cells ?? [];
                                  const next = active
                                    ? current.filter((c) => c !== cell)
                                    : [...current, cell];
                                  if (next.length === 0) return;
                                  setEditingProduct({
                                    ...editingProduct,
                                    configuratorMeta: {
                                      ...editingProduct.configuratorMeta!,
                                      cells: next.sort((a, b) => a - b),
                                    },
                                  });
                                }}
                                className={`px-2.5 py-1 text-xs font-mono rounded border cursor-pointer ${
                                  active
                                    ? 'bg-[#111214] dark:bg-[#D94E1F] text-[#FFFFFF] border-[#111214] dark:border-[#D94E1F]'
                                    : 'bg-[#FFFFFF] dark:bg-[#181A1D] text-[#4B4E54] dark:text-[#A4A8B0] border-[#D8D8D2] dark:border-[#2B2F36]'
                                }`}
                              >
                                {cell}S
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>
                  )}

                {editingProduct.configuratorMeta &&
                  editingProduct.configuratorMeta.role === 'video' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                          {t.admin.minPropSizeLabel}
                        </label>
                        <select
                          value={editingProduct.configuratorMeta.minPropSize ?? 1.2}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              configuratorMeta: {
                                ...editingProduct.configuratorMeta!,
                                minPropSize: Number(e.target.value),
                              },
                            })
                          }
                          className={`${inputClass} font-mono`}
                        >
                          {dronePropSizes.map((s) => (
                            <option key={s} value={s}>
                              {s.toFixed(1)}"
                            </option>
                          ))}
                        </select>
                      </div>
                    </div>
                  )}

                {editingProduct.configuratorMeta &&
                  editingProduct.configuratorMeta.role === 'prop' && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                          {t.admin.minPropSizeLabel}
                        </label>
                        <select
                          value={editingProduct.configuratorMeta.minPropSize ?? 1.2}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              configuratorMeta: {
                                ...editingProduct.configuratorMeta!,
                                minPropSize: Number(e.target.value),
                              },
                            })
                          }
                          className={`${inputClass} font-mono`}
                        >
                          {dronePropSizes.map((s) => (
                            <option key={s} value={s}>
                              {s.toFixed(1)}"
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                          {t.admin.maxPropSizeLabel}
                        </label>
                        <select
                          value={editingProduct.configuratorMeta.maxPropSize ?? 5.0}
                          onChange={(e) =>
                            setEditingProduct({
                              ...editingProduct,
                              configuratorMeta: {
                                ...editingProduct.configuratorMeta!,
                                maxPropSize: Number(e.target.value),
                              },
                            })
                          }
                          className={`${inputClass} font-mono`}
                        >
                          {dronePropSizes.map((s) => (
                            <option key={s} value={s}>
                              {s.toFixed(1)}"
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                          {t.admin.flightMultiplierLabel}
                        </label>
                        <NumericInput
                          step="0.01"
                          min={0.5}
                          max={2}
                          fallback={1.0}
                          value={editingProduct.configuratorMeta.flightMultiplier ?? 1.0}
                          onCommit={(next) =>
                            setEditingProduct({
                              ...editingProduct,
                              configuratorMeta: {
                                ...editingProduct.configuratorMeta!,
                                flightMultiplier: next,
                              },
                            })
                          }
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                    </div>
                  )}

                {editingProduct.configuratorMeta &&
                  editingProduct.configuratorMeta.role === 'frame' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                          {t.admin.auwAllowanceLabel}
                        </label>
                        <NumericInput
                          integer
                          min={0}
                          fallback={150}
                          value={editingProduct.configuratorMeta.auwAllowanceG ?? 150}
                          onCommit={(next) =>
                            setEditingProduct({
                              ...editingProduct,
                              configuratorMeta: {
                                ...editingProduct.configuratorMeta!,
                                auwAllowanceG: next,
                              },
                            })
                          }
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                          {t.admin.baseFlightMinLabel}
                        </label>
                        <NumericInput
                          integer
                          min={1}
                          fallback={8}
                          value={editingProduct.configuratorMeta.baseFlightMin ?? 8}
                          onCommit={(next) =>
                            setEditingProduct({
                              ...editingProduct,
                              configuratorMeta: {
                                ...editingProduct.configuratorMeta!,
                                baseFlightMin: next,
                              },
                            })
                          }
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                    </div>
                  )}

                {editingProduct.configuratorMeta &&
                  editingProduct.configuratorMeta.role === 'motor' && (
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-xs font-medium text-[#111214] dark:text-[#F2F3F5] mb-1">
                          {t.admin.flightMultiplierLabel}
                        </label>
                        <NumericInput
                          step="0.01"
                          min={0.5}
                          max={2}
                          fallback={1.0}
                          value={editingProduct.configuratorMeta.flightMultiplier ?? 1.0}
                          onCommit={(next) =>
                            setEditingProduct({
                              ...editingProduct,
                              configuratorMeta: {
                                ...editingProduct.configuratorMeta!,
                                flightMultiplier: next,
                              },
                            })
                          }
                          className={`${inputClass} font-mono`}
                        />
                      </div>
                    </div>
                  )}
              </div>
            </form>

            <div className="px-6 py-4 border-t border-[#D8D8D2] dark:border-[#2B2F36] bg-[#F6F6F4] dark:bg-[#101113] flex items-center justify-end gap-3 shrink-0">
              <button
                type="button"
                onClick={requestCloseModal}
                className="px-4 py-2 text-xs font-medium text-[#4B4E54] dark:text-[#A4A8B0] hover:text-[#111214] dark:hover:text-[#F2F3F5] cursor-pointer"
              >
                {t.admin.cancel}
              </button>
              <button
                type="submit"
                form="admin-product-form"
                className="px-5 py-2.5 bg-[#D94E1F] text-[#FFFFFF] text-xs font-medium rounded-lg hover:bg-[#BF4117] transition-colors cursor-pointer"
              >
                {t.admin.saveProduct}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Discard Confirmation Dialog */}
      {showDiscardConfirm && (
        <div
          className="fixed inset-0 z-[60] bg-[#111214]/70 backdrop-blur-[2px] flex items-center justify-center p-4"
          onClick={() => setShowDiscardConfirm(false)}
          role="alertdialog"
          aria-modal="true"
          aria-labelledby="discard-confirm-title"
          aria-describedby="discard-confirm-body"
        >
          <div
            className="bg-[#FFFFFF] dark:bg-[#181A1D] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-xl max-w-md w-full p-6 shadow-2xl space-y-4"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-[#FEF2F2] dark:bg-[#2B1618] text-[#DC2626] dark:text-[#F87171] shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h3
                  id="discard-confirm-title"
                  className="text-base font-semibold text-[#111214] dark:text-[#F2F3F5]"
                >
                  {t.admin.discardTitle}
                </h3>
                <p
                  id="discard-confirm-body"
                  className="mt-1.5 text-xs leading-relaxed text-[#4B4E54] dark:text-[#A4A8B0]"
                >
                  {t.admin.discardBody}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setShowDiscardConfirm(false)}
                className="px-4 py-2 text-xs font-medium text-[#111214] dark:text-[#F2F3F5] bg-[#FFFFFF] dark:bg-[#101113] border border-[#D8D8D2] dark:border-[#2B2F36] rounded-lg hover:border-[#111214] dark:hover:border-[#6B7280] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.admin.keepEditing}
              </button>
              <button
                type="button"
                onClick={closeModalImmediate}
                className="px-4 py-2 text-xs font-medium text-[#FFFFFF] bg-[#DC2626] rounded-lg hover:bg-[#B91C1C] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {t.admin.discardConfirm}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
